import { NextResponse } from "next/server"
import { z } from "zod"

import { recordAuditLog } from "@/lib/auth/audit"
import { requireApiOrganizer } from "@/lib/auth/rbac"
import { queryOne } from "@/lib/db/pool"
import { getClientIp } from "@/lib/security/rate-limit"

const schema = z.object({
  title: z.string().trim().min(2).max(200),
  body: z.string().trim().min(2).max(5000),
  category: z.enum([
    "General",
    "Important",
    "Schedule",
    "Learning",
    "Competition",
  ]),
  isImportant: z.boolean().default(false),
  publishNow: z.boolean().default(true),
})

export async function POST(request: Request) {
  const auth = await requireApiOrganizer(request)
  if (!auth.ok) return auth.response

  const body = await request.json().catch(() => null)
  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid announcement payload." },
      { status: 400 }
    )
  }

  const d = parsed.data
  const status = d.publishNow ? "published" : "draft"

  const created = await queryOne<{ id: string }>(
    `
    INSERT INTO announcements (
      title, body, category, is_important, status, published_at, created_by
    )
    VALUES ($1, $2, $3, $4, $5, CASE WHEN $5 = 'published' THEN NOW() ELSE NULL END, $6)
    RETURNING id
    `,
    [d.title, d.body, d.category, d.isImportant, status, auth.data.user.id]
  )

  await recordAuditLog({
    actorUserId: auth.data.user.id,
    action: "announcement.created",
    targetType: "announcement",
    targetId: created?.id ?? null,
    metadata: { title: d.title, status },
    ipAddress: getClientIp(request),
  })

  return NextResponse.json({ id: created?.id }, { status: 201 })
}
