import { NextResponse } from "next/server"
import { z } from "zod"

import { recordAuditLog } from "@/lib/auth/audit"
import { verifyCsrf } from "@/lib/auth/csrf"
import { getSessionCookieName } from "@/lib/auth/session"
import { isDatabaseConfigured, withTransaction } from "@/lib/db/pool"
import { getAdminAuth, isFirebaseAdminConfigured } from "@/lib/firebase/admin"
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit"

const sessionRequestSchema = z.object({
  idToken: z.string().min(20).max(10000),
})

const FIVE_DAYS_MS = 5 * 24 * 60 * 60 * 1000

function getBootstrapAdminEmails(): Set<string> {
  const raw = process.env.BOOTSTRAP_ADMIN_EMAILS ?? ""
  return new Set(
    raw
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean)
  )
}

export async function POST(request: Request) {
  if (!verifyCsrf(request)) {
    return NextResponse.json(
      { error: "Invalid CSRF validation." },
      { status: 403 }
    )
  }

  const ip = getClientIp(request)
  const maxReqs = Number.parseInt(process.env.RATE_LIMIT_AUTH_MAX ?? "15", 10)
  const windowMs = Number.parseInt(
    process.env.RATE_LIMIT_AUTH_WINDOW_MS ?? "900000",
    10
  )
  const rate = checkRateLimit(`auth:session:${ip}`, maxReqs, windowMs)
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many sign-in attempts. Please wait and try again." },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      }
    )
  }

  if (!isDatabaseConfigured() || !isFirebaseAdminConfigured()) {
    return NextResponse.json(
      { error: "Authentication service is not configured yet." },
      { status: 503 }
    )
  }

  const body = await request.json().catch(() => null)
  const parsed = sessionRequestSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid authentication token payload." },
      { status: 400 }
    )
  }

  try {
    const adminAuth = getAdminAuth()
    const decoded = await adminAuth.verifyIdToken(parsed.data.idToken, true)

    if (!decoded.email) {
      return NextResponse.json(
        { error: "A verified Google email address is required." },
        { status: 400 }
      )
    }

    const emailNormalized = decoded.email.trim().toLowerCase()
    const adminEmails = getBootstrapAdminEmails()
    const shouldPromoteAdmin =
      Boolean(decoded.email_verified) && adminEmails.has(emailNormalized)

    const result = await withTransaction(async (client) => {
      const userRes = await client.query<{ id: string; is_active: boolean }>(
        `
        INSERT INTO users (firebase_uid, email, display_name, avatar_url)
        VALUES ($1, $2, $3, $4)
        ON CONFLICT (firebase_uid) DO UPDATE SET
          email = EXCLUDED.email,
          display_name = COALESCE(EXCLUDED.display_name, users.display_name),
          avatar_url = COALESCE(EXCLUDED.avatar_url, users.avatar_url),
          updated_at = NOW()
        RETURNING id, is_active
        `,
        [
          decoded.uid,
          emailNormalized,
          decoded.name ?? null,
          decoded.picture ?? null,
        ]
      )

      const user = userRes.rows[0]!
      if (!user.is_active) {
        return { suspended: true as const, userId: user.id, registered: false }
      }

      // Ensure baseline participant role
      await client.query(
        `
        INSERT INTO user_roles (user_id, role_id)
        SELECT $1, r.id FROM roles r WHERE r.name = 'participant'
        ON CONFLICT (user_id, role_id) DO NOTHING
        `,
        [user.id]
      )

      if (shouldPromoteAdmin) {
        await client.query(
          `
          INSERT INTO user_roles (user_id, role_id)
          SELECT $1, r.id FROM roles r WHERE r.name = 'admin'
          ON CONFLICT (user_id, role_id) DO NOTHING
          `,
          [user.id]
        )
        await recordAuditLog(
          {
            actorUserId: user.id,
            action: "auth.admin_bootstrap_promoted",
            targetType: "user",
            targetId: user.id,
            ipAddress: ip,
          },
          client
        )
      }

      const participantRes = await client.query<{ id: string }>(
        "SELECT id FROM participants WHERE user_id = $1",
        [user.id]
      )

      await recordAuditLog(
        {
          actorUserId: user.id,
          action: "auth.session_created",
          targetType: "user",
          targetId: user.id,
          ipAddress: ip,
        },
        client
      )

      return {
        suspended: false as const,
        userId: user.id,
        registered: participantRes.rows.length > 0,
      }
    })

    if (result.suspended) {
      return NextResponse.json(
        { error: "Your account has been suspended. Contact an organizer." },
        { status: 403 }
      )
    }

    const sessionCookie = await adminAuth.createSessionCookie(
      parsed.data.idToken,
      { expiresIn: FIVE_DAYS_MS }
    )

    const response = NextResponse.json({
      authenticated: true,
      registered: result.registered,
    })

    response.cookies.set(getSessionCookieName(), sessionCookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: Math.floor(FIVE_DAYS_MS / 1000),
    })

    return response
  } catch (error) {
    console.error("[auth/session] Verification failed:", error)
    return NextResponse.json(
      { error: "Unable to verify Google sign-in session." },
      { status: 401 }
    )
  }
}
