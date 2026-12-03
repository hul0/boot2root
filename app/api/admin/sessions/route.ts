import { NextResponse } from "next/server"
import { z } from "zod"

import { recordAuditLog } from "@/lib/auth/audit"
import { requireApiOrganizer } from "@/lib/auth/rbac"
import { queryOne } from "@/lib/db/pool"
import { getClientIp } from "@/lib/security/rate-limit"
import { sanitizeExternalUrl } from "@/lib/security/url"

const sessionSchema = z.object({
  weekNumber: z.number().int().min(1).max(4),
  title: z.string().trim().min(2).max(200),
  description: z.string().trim().max(2000).default(""),
  speakerName: z.string().trim().max(160).optional().nullable(),
  speakerRole: z.string().trim().max(160).optional().nullable(),
  speakerOrg: z.string().trim().max(160).optional().nullable(),
  startsAt: z.string().datetime().optional().nullable(),
  endsAt: z.string().datetime().optional().nullable(),
  platform: z.string().trim().min(1).max(80).default("Google Meet"),
  meetingUrl: z.string().trim().max(500).optional().nullable(),
  accessPolicy: z
    .enum([
      "always_authenticated",
      "registered_before_start",
      "manual_open",
      "closed",
    ])
    .default("registered_before_start"),
  status: z
    .enum(["upcoming", "available", "ended", "postponed"])
    .default("upcoming"),
  instructions: z.string().trim().max(2000).optional().nullable(),
})

export async function POST(request: Request) {
  const auth = await requireApiOrganizer(request)
  if (!auth.ok) return auth.response

  const body = await request.json().catch(() => null)
  const parsed = sessionSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid session details.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    )
  }

  const d = parsed.data
  const safeUrl = d.meetingUrl ? sanitizeExternalUrl(d.meetingUrl) : null
  if (d.meetingUrl && !safeUrl) {
    return NextResponse.json(
      { error: "Meeting URL must be a valid http or https URL." },
      { status: 400 }
    )
  }

  const created = await queryOne<{ id: string }>(
    `
    INSERT INTO sessions (
      week_number, title, description, speaker_name, speaker_role, speaker_org,
      starts_at, ends_at, platform, meeting_url, access_policy, status, instructions
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
    RETURNING id
    `,
    [
      d.weekNumber,
      d.title,
      d.description,
      d.speakerName ?? null,
      d.speakerRole ?? null,
      d.speakerOrg ?? null,
      d.startsAt ?? null,
      d.endsAt ?? null,
      d.platform,
      safeUrl,
      d.accessPolicy,
      d.status,
      d.instructions ?? null,
    ]
  )

  await recordAuditLog({
    actorUserId: auth.data.user.id,
    action: "session.created",
    targetType: "session",
    targetId: created?.id ?? null,
    metadata: { title: d.title, weekNumber: d.weekNumber },
    ipAddress: getClientIp(request),
  })

  return NextResponse.json({ id: created?.id }, { status: 201 })
}
