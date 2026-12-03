import { NextResponse } from "next/server"

import { recordAuditLog } from "@/lib/auth/audit"
import { verifyCsrf } from "@/lib/auth/csrf"
import { getSessionContext, getSessionCookieName } from "@/lib/auth/session"
import { getAdminAuth, isFirebaseAdminConfigured } from "@/lib/firebase/admin"
import { getClientIp } from "@/lib/security/rate-limit"

export async function POST(request: Request) {
  if (!verifyCsrf(request)) {
    return NextResponse.json(
      { error: "Invalid CSRF validation." },
      { status: 403 }
    )
  }

  const ctx = await getSessionContext()
  if (ctx) {
    try {
      if (isFirebaseAdminConfigured()) {
        await getAdminAuth().revokeRefreshTokens(ctx.user.firebaseUid)
      }
      await recordAuditLog({
        actorUserId: ctx.user.id,
        action: "auth.logout",
        targetType: "user",
        targetId: ctx.user.id,
        ipAddress: getClientIp(request),
      })
    } catch (err) {
      console.error("[auth/logout] Error revoking tokens:", err)
    }
  }

  const response = NextResponse.json({ ok: true })
  response.cookies.set(getSessionCookieName(), "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  })
  return response
}
