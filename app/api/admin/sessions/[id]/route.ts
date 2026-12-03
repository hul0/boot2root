import { NextResponse } from "next/server"
import { z } from "zod"

import { recordAuditLog } from "@/lib/auth/audit"
import { requireApiOrganizer } from "@/lib/auth/rbac"
import { query } from "@/lib/db/pool"
import { getClientIp } from "@/lib/security/rate-limit"
import { sanitizeExternalUrl } from "@/lib/security/url"

const patchSchema = z.object({
  status: z.enum(["upcoming", "available", "ended", "postponed"]).optional(),
  accessPolicy: z
    .enum([
      "always_authenticated",
      "registered_before_start",
      "manual_open",
      "closed",
    ])
    .optional(),
  meetingUrl: z.string().trim().max(500).optional().nullable(),
})

const uuidSchema = z.string().uuid()

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiOrganizer(request)
  if (!auth.ok) return auth.response

  const { id } = await context.params
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid session ID." }, { status: 400 })
  }

  const body = await request.json().catch(() => null)
  const parsed = patchSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload." }, { status: 400 })
  }

  const d = parsed.data
  let safeUrl: string | null | undefined = undefined
  if (d.meetingUrl !== undefined) {
    safeUrl = d.meetingUrl ? sanitizeExternalUrl(d.meetingUrl) : null
    if (d.meetingUrl && !safeUrl) {
      return NextResponse.json(
        { error: "Meeting URL must be a valid http or https URL." },
        { status: 400 }
      )
    }
  }

  await query(
    `
    UPDATE sessions
    SET
      status = COALESCE($1, status),
      access_policy = COALESCE($2, access_policy),
      meeting_url = CASE WHEN $3::BOOLEAN THEN $4 ELSE meeting_url END,
      updated_at = NOW()
    WHERE id = $5
    `,
    [
      d.status ?? null,
      d.accessPolicy ?? null,
      d.meetingUrl !== undefined,
      safeUrl ?? null,
      id,
    ]
  )

  await recordAuditLog({
    actorUserId: auth.data.user.id,
    action: "session.updated",
    targetType: "session",
    targetId: id,
    metadata: { status: d.status, accessPolicy: d.accessPolicy },
    ipAddress: getClientIp(request),
  })

  return NextResponse.json({ ok: true })
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiOrganizer(request)
  if (!auth.ok) return auth.response

  const { id } = await context.params
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid session ID." }, { status: 400 })
  }

  await query("DELETE FROM sessions WHERE id = $1", [id])
  await recordAuditLog({
    actorUserId: auth.data.user.id,
    action: "session.deleted",
    targetType: "session",
    targetId: id,
    ipAddress: getClientIp(request),
  })

  return NextResponse.json({ ok: true })
}
