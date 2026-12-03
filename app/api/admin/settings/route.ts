import { NextResponse } from "next/server"
import { z } from "zod"

import { recordAuditLog } from "@/lib/auth/audit"
import { requireApiAdmin } from "@/lib/auth/rbac"
import { withTransaction } from "@/lib/db/pool"
import { getClientIp } from "@/lib/security/rate-limit"
import { sanitizeExternalUrl } from "@/lib/security/url"

const settingsSchema = z.object({
  programmeState: z.enum([
    "registration_open",
    "active",
    "competition_day",
    "completed",
    "concluded",
  ]),
  currentWeek: z.number().int().min(1).max(4),
  miniCtfDurationHours: z.number().int().min(1).max(168),
  miniCtfStatus: z.enum(["upcoming", "live", "ended"]),
  ctfdBaseUrl: z.string().trim().max(500).optional().nullable(),
  ctfdApiToken: z.string().trim().max(500).optional().nullable(),
})

export async function PATCH(request: Request) {
  const auth = await requireApiAdmin(request)
  if (!auth.ok) return auth.response

  const body = await request.json().catch(() => null)
  const parsed = settingsSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid settings payload." },
      { status: 400 }
    )
  }

  const d = parsed.data
  const safeCtfdUrl = d.ctfdBaseUrl ? sanitizeExternalUrl(d.ctfdBaseUrl) : null
  if (d.ctfdBaseUrl && !safeCtfdUrl) {
    return NextResponse.json(
      { error: "CTFd base URL must be a valid http or https URL." },
      { status: 400 }
    )
  }

  await withTransaction(async (client) => {
    await client.query(
      `
      INSERT INTO event_settings (key, value, updated_by, updated_at)
      VALUES ('programme_status', $1::jsonb, $2, NOW())
      ON CONFLICT (key) DO UPDATE SET
        value = EXCLUDED.value,
        updated_by = EXCLUDED.updated_by,
        updated_at = NOW()
      `,
      [
        JSON.stringify({
          state: d.programmeState,
          currentWeek: d.currentWeek,
          timezone: "Asia/Kolkata",
        }),
        auth.data.user.id,
      ]
    )

    await client.query(
      `
      INSERT INTO event_settings (key, value, updated_by, updated_at)
      VALUES ('mini_ctf', $1::jsonb, $2, NOW())
      ON CONFLICT (key) DO UPDATE SET
        value = event_settings.value || EXCLUDED.value,
        updated_by = EXCLUDED.updated_by,
        updated_at = NOW()
      `,
      [
        JSON.stringify({
          durationHours: d.miniCtfDurationHours,
          status: d.miniCtfStatus,
          ctfdUrl: safeCtfdUrl,
        }),
        auth.data.user.id,
      ]
    )

    if (safeCtfdUrl !== null || (d.ctfdApiToken && d.ctfdApiToken.length > 0)) {
      const existing = await client.query<{
        config: { baseUrl?: string; apiToken?: string }
      }>("SELECT config FROM external_integrations WHERE key = 'ctfd'")
      const prev = existing.rows[0]?.config ?? {}
      const nextConfig = {
        baseUrl: safeCtfdUrl ?? prev.baseUrl ?? null,
        apiToken:
          d.ctfdApiToken && d.ctfdApiToken.length > 0
            ? d.ctfdApiToken
            : prev.apiToken ?? null,
      }
      await client.query(
        `
        INSERT INTO external_integrations (key, config, updated_by, updated_at)
        VALUES ('ctfd', $1::jsonb, $2, NOW())
        ON CONFLICT (key) DO UPDATE SET
          config = EXCLUDED.config,
          updated_by = EXCLUDED.updated_by,
          updated_at = NOW()
        `,
        [JSON.stringify(nextConfig), auth.data.user.id]
      )
    }

    await recordAuditLog(
      {
        actorUserId: auth.data.user.id,
        action: "settings.updated",
        targetType: "event_settings",
        metadata: {
          programmeState: d.programmeState,
          currentWeek: d.currentWeek,
          miniCtfStatus: d.miniCtfStatus,
        },
        ipAddress: getClientIp(request),
      },
      client
    )
  })

  return NextResponse.json({ ok: true })
}
