import { NextResponse } from "next/server"
import { z } from "zod"

import { recordAuditLog } from "@/lib/auth/audit"
import { requireApiAdmin } from "@/lib/auth/rbac"
import { withTransaction } from "@/lib/db/pool"
import { invalidateLeaderboardCache } from "@/lib/db/queries/leaderboard"
import { getClientIp } from "@/lib/security/rate-limit"

const adjustSchema = z.object({
  participantId: z.string().uuid(),
  pointsDelta: z.number().int().min(-5000).max(5000).refine((n) => n !== 0),
  reason: z.string().trim().min(5, "Reason is required").max(300),
})

export async function POST(request: Request) {
  const auth = await requireApiAdmin(request)
  if (!auth.ok) return auth.response

  const body = await request.json().catch(() => null)
  const parsed = adjustSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Participant, non-zero points delta, and reason are required." },
      { status: 400 }
    )
  }

  const { participantId, pointsDelta, reason } = parsed.data

  const result = await withTransaction(async (client) => {
    const prevRes = await client.query<{ score: number }>(
      `
      SELECT COALESCE(SUM(points_delta), 0)::INT AS score
      FROM score_ledger
      WHERE participant_id = $1
      `,
      [participantId]
    )
    const previousScore = prevRes.rows[0]?.score ?? 0
    const newScore = previousScore + pointsDelta

    await client.query(
      `
      INSERT INTO score_ledger (participant_id, points_delta, reason, awarded_by)
      VALUES ($1, $2, $3, $4)
      `,
      [participantId, pointsDelta, reason, auth.data.user.id]
    )

    await recordAuditLog(
      {
        actorUserId: auth.data.user.id,
        action: "leaderboard.score_adjusted",
        targetType: "participant",
        targetId: participantId,
        metadata: { previousScore, newScore, pointsDelta, reason },
        ipAddress: getClientIp(request),
      },
      client
    )

    return { previousScore, newScore }
  })

  invalidateLeaderboardCache()
  return NextResponse.json({ ok: true, ...result })
}
