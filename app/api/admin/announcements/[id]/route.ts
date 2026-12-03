import { NextResponse } from "next/server"
import { z } from "zod"

import { recordAuditLog } from "@/lib/auth/audit"
import { requireApiOrganizer } from "@/lib/auth/rbac"
import { query } from "@/lib/db/pool"
import { getClientIp } from "@/lib/security/rate-limit"

const patchSchema = z.object({
  status: z.enum(["draft", "published", "archived"]),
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
    return NextResponse.json(
      { error: "Invalid announcement ID." },
      { status: 400 }
    )
  }

  const body = await request.json().catch(() => null)
  const parsed = patchSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid status." }, { status: 400 })
  }

  await query(
    `
    UPDATE announcements
    SET
      status = $1,
      published_at = CASE WHEN $1 = 'published' AND published_at IS NULL THEN NOW() ELSE published_at END,
      updated_at = NOW()
    WHERE id = $2
    `,
    [parsed.data.status, id]
  )

  await recordAuditLog({
    actorUserId: auth.data.user.id,
    action: "announcement.status_updated",
    targetType: "announcement",
    targetId: id,
    metadata: { status: parsed.data.status },
    ipAddress: getClientIp(request),
  })

  return NextResponse.json({ ok: true })
}
