import { query } from "@/lib/db/pool"

export interface LeaderboardEntry {
  rank: number
  participantId: string
  fullName: string
  college: string
  totalScore: number
  challengesCompleted: number
}

interface CacheBucket {
  data: LeaderboardEntry[]
  expiresAt: number
}

declare global {
  var __boot2rootLeaderboardCache: Map<string, CacheBucket> | undefined
}

function getCache(): Map<string, CacheBucket> {
  if (!globalThis.__boot2rootLeaderboardCache) {
    globalThis.__boot2rootLeaderboardCache = new Map()
  }
  return globalThis.__boot2rootLeaderboardCache
}

export function invalidateLeaderboardCache(): void {
  getCache().clear()
}

const CACHE_TTL_MS = 15_000

export async function getLeaderboard(
  weekNumber?: number
): Promise<LeaderboardEntry[]> {
  const cacheKey = weekNumber ? `week:${weekNumber}` : "overall"
  const cache = getCache()
  const cached = cache.get(cacheKey)
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data
  }

  const res = weekNumber
    ? await query<{
        rank: string
        participant_id: string
        full_name: string
        college: string
        total_score: number
        challenges_completed: string
      }>(
        `
        WITH totals AS (
          SELECT
            p.id AS participant_id,
            p.full_name,
            p.college,
            COALESCE(SUM(sl.points_delta), 0)::INT AS total_score,
            COUNT(DISTINCT sl.challenge_id) FILTER (WHERE sl.points_delta > 0)::INT AS challenges_completed,
            MAX(sl.created_at) FILTER (WHERE sl.points_delta > 0) AS last_award_at
          FROM participants p
          JOIN users u ON u.id = p.user_id AND u.is_active = TRUE
          LEFT JOIN score_ledger sl ON sl.participant_id = p.id
          LEFT JOIN challenges c ON c.id = sl.challenge_id
          WHERE sl.id IS NULL OR c.week_number = $1
          GROUP BY p.id, p.full_name, p.college
        )
        SELECT
          ROW_NUMBER() OVER (
            ORDER BY total_score DESC, last_award_at ASC NULLS LAST, full_name ASC
          )::TEXT AS rank,
          participant_id,
          full_name,
          college,
          total_score,
          challenges_completed::TEXT AS challenges_completed
        FROM totals
        ORDER BY total_score DESC, last_award_at ASC NULLS LAST, full_name ASC
        LIMIT 100
        `,
        [weekNumber]
      )
    : await query<{
        rank: string
        participant_id: string
        full_name: string
        college: string
        total_score: number
        challenges_completed: string
      }>(
        `
        WITH totals AS (
          SELECT
            p.id AS participant_id,
            p.full_name,
            p.college,
            COALESCE(SUM(sl.points_delta), 0)::INT AS total_score,
            COUNT(DISTINCT sl.challenge_id) FILTER (WHERE sl.points_delta > 0)::INT AS challenges_completed,
            MAX(sl.created_at) FILTER (WHERE sl.points_delta > 0) AS last_award_at
          FROM participants p
          JOIN users u ON u.id = p.user_id AND u.is_active = TRUE
          LEFT JOIN score_ledger sl ON sl.participant_id = p.id
          GROUP BY p.id, p.full_name, p.college
        )
        SELECT
          ROW_NUMBER() OVER (
            ORDER BY total_score DESC, last_award_at ASC NULLS LAST, full_name ASC
          )::TEXT AS rank,
          participant_id,
          full_name,
          college,
          total_score,
          challenges_completed::TEXT AS challenges_completed
        FROM totals
        ORDER BY total_score DESC, last_award_at ASC NULLS LAST, full_name ASC
        LIMIT 100
        `
      )

  const entries: LeaderboardEntry[] = res.rows.map((r) => ({
    rank: Number.parseInt(r.rank, 10),
    participantId: r.participant_id,
    fullName: r.full_name,
    college: r.college,
    totalScore: r.total_score,
    challengesCompleted: Number.parseInt(r.challenges_completed, 10),
  }))

  cache.set(cacheKey, {
    data: entries,
    expiresAt: Date.now() + CACHE_TTL_MS,
  })

  return entries
}
