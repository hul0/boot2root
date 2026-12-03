import { NextResponse } from "next/server"
import { z } from "zod"

import { requireApiParticipant } from "@/lib/auth/rbac"
import { query } from "@/lib/db/pool"

const uuidSchema = z.string().uuid()

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiParticipant(request)
  if (!auth.ok) return auth.response

  const { id } = await context.params
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json(
      { error: "Invalid announcement ID." },
      { status: 400 }
    )
  }

  await query(
    `
    INSERT INTO announcement_reads (user_id, announcement_id)
    VALUES ($1, $2)
    ON CONFLICT (user_id, announcement_id) DO NOTHING
    `,
    [auth.data.ctx.user.id, id]
  )

  return NextResponse.json({ ok: true })
}
