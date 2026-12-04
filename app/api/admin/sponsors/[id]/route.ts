import { NextResponse } from "next/server"
import { z } from "zod"

import { recordAuditLog } from "@/lib/auth/audit"
import { requireApiOrganizer } from "@/lib/auth/rbac"
import { query } from "@/lib/db/pool"
import { getClientIp } from "@/lib/security/rate-limit"
import { sanitizeExternalUrl } from "@/lib/security/url"

const patchSchema = z.object({
  status: z.enum(["pending", "approved", "rejected"]).optional(),
  websiteUrl: z.string().trim().max(400).optional().nullable(),
  displayOrder: z.number().int().min(-1000).max(1000).optional(),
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
    return NextResponse.json({ error: "Invalid sponsor ID." }, { status: 400 })
  }

  const body = await request.json().catch(() => null)
  const parsed = patchSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid sponsor update payload." },
      { status: 400 }
    )
  }

  const d = parsed.data
  let safeUrl: string | null | undefined = undefined
  if (d.websiteUrl !== undefined) {
    safeUrl = d.websiteUrl ? sanitizeExternalUrl(d.websiteUrl) : null
    if (d.websiteUrl && !safeUrl) {
      return NextResponse.json(
        { error: "Website URL must start with http:// or https://." },
        { status: 400 }
      )
    }
  }

  await query(
    `
    UPDATE sponsors
    SET
      status = COALESCE($1, status),
      website_url = CASE WHEN $2::BOOLEAN THEN $3 ELSE website_url END,
      display_order = COALESCE($4, display_order),
      reviewed_by = $5,
      reviewed_at = NOW(),
      updated_at = NOW()
    WHERE id = $6
    `,
    [
      d.status ?? null,
      d.websiteUrl !== undefined,
      safeUrl ?? null,
      d.displayOrder ?? null,
      auth.data.user.id,
      id,
    ]
  )

  await recordAuditLog({
    actorUserId: auth.data.user.id,
    action: "sponsor.updated",
    targetType: "sponsor",
    targetId: id,
    metadata: { status: d.status, displayOrder: d.displayOrder },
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
    return NextResponse.json({ error: "Invalid sponsor ID." }, { status: 400 })
  }

  await query("DELETE FROM sponsors WHERE id = $1", [id])

  await recordAuditLog({
    actorUserId: auth.data.user.id,
    action: "sponsor.deleted",
    targetType: "sponsor",
    targetId: id,
    ipAddress: getClientIp(request),
  })

  return NextResponse.json({ ok: true })
}
