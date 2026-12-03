import { NextResponse } from "next/server"
import { z } from "zod"

import { recordAuditLog } from "@/lib/auth/audit"
import { requireApiOrganizer } from "@/lib/auth/rbac"
import { query } from "@/lib/db/pool"
import { getClientIp } from "@/lib/security/rate-limit"

const patchSchema = z.object({
  isEnabled: z.boolean().optional(),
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
    return NextResponse.json({ error: "Invalid challenge ID." }, { status: 400 })
  }

  const body = await request.json().catch(() => null)
  const parsed = patchSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 })
  }

  if (parsed.data.isEnabled !== undefined) {
    await query(
      "UPDATE challenges SET is_enabled = $1, updated_at = NOW() WHERE id = $2",
      [parsed.data.isEnabled, id]
    )
    await recordAuditLog({
      actorUserId: auth.data.user.id,
      action: parsed.data.isEnabled
        ? "challenge.enabled"
        : "challenge.disabled",
      targetType: "challenge",
      targetId: id,
      ipAddress: getClientIp(request),
    })
  }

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
    return NextResponse.json({ error: "Invalid challenge ID." }, { status: 400 })
  }

  await query("DELETE FROM challenges WHERE id = $1", [id])
  await recordAuditLog({
    actorUserId: auth.data.user.id,
    action: "challenge.deleted",
    targetType: "challenge",
    targetId: id,
    ipAddress: getClientIp(request),
  })

  return NextResponse.json({ ok: true })
}
