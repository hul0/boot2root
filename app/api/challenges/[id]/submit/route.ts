import { NextResponse } from "next/server"
import { z } from "zod"

import { recordAuditLog } from "@/lib/auth/audit"
import { requireApiParticipant } from "@/lib/auth/rbac"
import { withTransaction } from "@/lib/db/pool"
import { invalidateLeaderboardCache } from "@/lib/db/queries/leaderboard"
import { verifyFlag } from "@/lib/security/flags"
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit"

const submitSchema = z.object({
  flag: z.string().trim().min(1, "Please enter a flag.").max(256),
})

const uuidSchema = z.string().uuid()

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiParticipant(request)
  if (!auth.ok) return auth.response

  const { id: challengeId } = await context.params
  if (!uuidSchema.safeParse(challengeId).success) {
    return NextResponse.json(
      { error: "Invalid challenge ID." },
      { status: 400 }
    )
  }

  const ip = getClientIp(request)
  const maxReqs = Number.parseInt(process.env.RATE_LIMIT_FLAG_MAX ?? "10", 10)
  const windowMs = Number.parseInt(
    process.env.RATE_LIMIT_FLAG_WINDOW_MS ?? "60000",
    10
  )
  const rate = checkRateLimit(
    `flag:${auth.data.participant.id}:${challengeId}`,
    maxReqs,
    windowMs
  )
  if (!rate.allowed) {
    return NextResponse.json(
      {
        status: "rate_limited",
        message: "Too many submissions. Please wait a moment before trying again.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      }
    )
  }

  const body = await request.json().catch(() => null)
  const parsed = submitSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { status: "invalid", message: "Please enter a valid flag string." },
      { status: 400 }
    )
  }

  const { participant, ctx } = auth.data

  try {
    const outcome = await withTransaction(async (client) => {
      const challengeRes = await client.query<{
        id: string
        title: string
        points: number
        flag_hmac: string
        is_enabled: boolean
        available_from: Date | null
        deadline_at: Date | null
        max_attempts: number | null
      }>(
        `
        SELECT id, title, points, flag_hmac, is_enabled, available_from, deadline_at, max_attempts
        FROM challenges
        WHERE id = $1
        `,
        [challengeId]
      )

      const challenge = challengeRes.rows[0]
      if (!challenge || !challenge.is_enabled) {
        return {
          httpStatus: 404,
          status: "unavailable",
          message: "This challenge is not currently available.",
        }
      }

      const now = Date.now()
      if (challenge.available_from && challenge.available_from.getTime() > now) {
        return {
          httpStatus: 403,
          status: "not_yet_available",
          message: "Challenge not yet available.",
        }
      }

      if (challenge.deadline_at && challenge.deadline_at.getTime() < now) {
        return {
          httpStatus: 403,
          status: "expired",
          message: "Challenge expired. Submissions are closed.",
        }
      }

      const solvedRes = await client.query<{ id: string }>(
        `
        SELECT id FROM score_ledger
        WHERE participant_id = $1 AND challenge_id = $2 AND points_delta > 0
        LIMIT 1
        `,
        [participant.id, challenge.id]
      )
      if (solvedRes.rows.length > 0) {
        return {
          httpStatus: 200,
          status: "already_completed",
          message: "Challenge already completed. Points were already awarded.",
        }
      }

      if (challenge.max_attempts !== null) {
        const countRes = await client.query<{ cnt: string }>(
          `
          SELECT COUNT(*)::TEXT AS cnt
          FROM challenge_submissions
          WHERE participant_id = $1 AND challenge_id = $2
          `,
          [participant.id, challenge.id]
        )
        const attempts = Number.parseInt(countRes.rows[0]?.cnt ?? "0", 10)
        if (attempts >= challenge.max_attempts) {
          return {
            httpStatus: 429,
            status: "limit_reached",
            message: "Submission limit reached for this challenge.",
          }
        }
      }

      const isCorrect = verifyFlag(parsed.data.flag, challenge.flag_hmac)

      await client.query(
        `
        INSERT INTO challenge_submissions (challenge_id, participant_id, is_correct)
        VALUES ($1, $2, $3)
        `,
        [challenge.id, participant.id, isCorrect]
      )

      if (!isCorrect) {
        return {
          httpStatus: 200,
          status: "incorrect",
          message: "Incorrect flag. Review the hints and try again.",
        }
      }

      const ledgerRes = await client.query<{ id: string }>(
        `
        INSERT INTO score_ledger (participant_id, challenge_id, points_delta, reason)
        VALUES ($1, $2, $3, $4)
        ON CONFLICT (participant_id, challenge_id)
          WHERE challenge_id IS NOT NULL AND points_delta > 0
        DO NOTHING
        RETURNING id
        `,
        [
          participant.id,
          challenge.id,
          challenge.points,
          `Challenge solved: ${challenge.title}`,
        ]
      )

      if (ledgerRes.rows.length === 0) {
        return {
          httpStatus: 200,
          status: "already_completed",
          message: "Challenge already completed.",
        }
      }

      await recordAuditLog(
        {
          actorUserId: ctx.user.id,
          action: "challenge.solved",
          targetType: "challenge",
          targetId: challenge.id,
          metadata: { points: challenge.points },
          ipAddress: ip,
        },
        client
      )

      return {
        httpStatus: 200,
        status: "correct",
        pointsAwarded: challenge.points,
        message: `Correct flag! You earned ${challenge.points} points.`,
      }
    })

    if (outcome.status === "correct") {
      invalidateLeaderboardCache()
    }

    return NextResponse.json(outcome, { status: outcome.httpStatus })
  } catch (error) {
    console.error("[challenges/submit] Error:", error)
    return NextResponse.json(
      { status: "error", message: "Unable to verify flag right now." },
      { status: 500 }
    )
  }
}
