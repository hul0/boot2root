import { NextResponse } from "next/server"
import { z } from "zod"

import { recordAuditLog } from "@/lib/auth/audit"
import { requireApiOrganizer } from "@/lib/auth/rbac"
import { query } from "@/lib/db/pool"
import { getClientIp } from "@/lib/security/rate-limit"

const ALLOWED_MIMES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/svg+xml",
])

const MAX_ICON_BYTES = 512 * 1024 // 512 KB
const uuidSchema = z.string().uuid()

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiOrganizer(request)
  if (!auth.ok) return auth.response

  const { id } = await context.params
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid sponsor ID." }, { status: 400 })
  }

  const formData = await request.formData().catch(() => null)
  const file = formData?.get("icon")
  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "Please select an image file." },
      { status: 400 }
    )
  }

  if (!ALLOWED_MIMES.has(file.type)) {
    return NextResponse.json(
      { error: "Only PNG, JPEG, WebP, or SVG icons are allowed." },
      { status: 400 }
    )
  }

  if (file.size === 0 || file.size > MAX_ICON_BYTES) {
    return NextResponse.json(
      { error: "Icon file must be under 512 KB." },
      { status: 400 }
    )
  }

  const buffer = Buffer.from(await file.arrayBuffer())

  await query(
    `
    UPDATE sponsors
    SET icon_mime = $1, icon_data = $2, updated_at = NOW()
    WHERE id = $3
    `,
    [file.type, buffer, id]
  )

  await recordAuditLog({
    actorUserId: auth.data.user.id,
    action: "sponsor.icon_uploaded",
    targetType: "sponsor",
    targetId: id,
    metadata: { mime: file.type, bytes: file.size },
    ipAddress: getClientIp(request),
  })

  return NextResponse.json({ ok: true })
}
