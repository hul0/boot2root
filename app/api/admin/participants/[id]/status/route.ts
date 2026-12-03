import { NextResponse } from "next/server"
import { z } from "zod"

import { recordAuditLog } from "@/lib/auth/audit"
import { requireApiOrganizer } from "@/lib/auth/rbac"
import { withTransaction } from "@/lib/db/pool"
import { invalidateLeaderboardCache } from "@/lib/db/queries/leaderboard"
import { getClientIp } from "@/lib/security/rate-limit"

const schema = z.object({
  isActive: z.boolean(),
  reason: z.string().trim().min(3).max(300),
})

const uuidSchema = z.string().uuid()

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiOrganizer(request)
  if (!auth.ok) return auth.response

  const { id: userId } = await context.params
  if (!uuidSchema.safeParse(userId).success) {
    return NextResponse.json({ error: "Invalid user ID." }, { status: 400 })
  }

  if (userId === auth.data.user.id) {
    return NextResponse.json(
      { error: "You cannot suspend your own account." },
      { status: 400 }
    )
  }

  const body = await request.json().catch(() => null)
  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: "A valid status and reason are required." },
      { status: 400 }
    )
  }

  await withTransaction(async (client) => {
    await client.query(
      "UPDATE users SET is_active = $1, updated_at = NOW() WHERE id = $2",
      [parsed.data.isActive, userId]
    )
    await recordAuditLog(
      {
        actorUserId: auth.data.user.id,
        action: parsed.data.isActive
          ? "participant.reactivated"
          : "participant.suspended",
        targetType: "user",
        targetId: userId,
        metadata: { reason: parsed.data.reason },
        ipAddress: getClientIp(request),
      },
      client
    )
  })

  invalidateLeaderboardCache()
  return NextResponse.json({ ok: true })
}
