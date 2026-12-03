import { query, queryOne } from "@/lib/db/pool"

export interface ChallengeListItem {
  id: string
  weekNumber: number
  title: string
  shortDescription: string
  category: string
  difficulty: "Beginner" | "Intermediate" | "Advanced"
  points: number
  availableFrom: string | null
  deadlineAt: string | null
  solved: boolean
  attemptsUsed: number
  maxAttempts: number | null
}

export interface ChallengeDetail extends ChallengeListItem {
  instructions: string
  learningObjectives: string[]
  externalUrl: string | null
  hints: Array<{
    id: string
    title: string
    content: string
  }>
}

export async function getChallengesForParticipant(
  participantId: string
): Promise<ChallengeListItem[]> {
  const res = await query<{
    id: string
    week_number: number
    title: string
    short_description: string
    category: string
    difficulty: ChallengeListItem["difficulty"]
    points: number
    available_from: Date | null
    deadline_at: Date | null
    max_attempts: number | null
    solved: boolean
    attempts_used: string
  }>(
    `
    SELECT
      c.id, c.week_number, c.title, c.short_description, c.category,
      c.difficulty, c.points, c.available_from, c.deadline_at, c.max_attempts,
      EXISTS (
        SELECT 1 FROM score_ledger sl
        WHERE sl.participant_id = $1
          AND sl.challenge_id = c.id
          AND sl.points_delta > 0
      ) AS solved,
      (
        SELECT COUNT(*) FROM challenge_submissions cs
        WHERE cs.participant_id = $1 AND cs.challenge_id = c.id
      )::TEXT AS attempts_used
    FROM challenges c
    WHERE c.is_enabled = TRUE
    ORDER BY c.week_number ASC, c.points ASC, c.created_at ASC
    `,
    [participantId]
  )

  return res.rows.map((r) => ({
    id: r.id,
    weekNumber: r.week_number,
    title: r.title,
    shortDescription: r.short_description,
    category: r.category,
    difficulty: r.difficulty,
    points: r.points,
    availableFrom: r.available_from ? r.available_from.toISOString() : null,
    deadlineAt: r.deadline_at ? r.deadline_at.toISOString() : null,
    maxAttempts: r.max_attempts,
    solved: r.solved,
    attemptsUsed: Number.parseInt(r.attempts_used, 10),
  }))
}

export async function getChallengeDetailForParticipant(
  challengeId: string,
  participantId: string
): Promise<ChallengeDetail | null> {
  const row = await queryOne<{
    id: string
    week_number: number
    title: string
    short_description: string
    instructions: string
    learning_objectives: string[]
    category: string
    difficulty: ChallengeDetail["difficulty"]
    points: number
    external_url: string | null
    available_from: Date | null
    deadline_at: Date | null
    max_attempts: number | null
    solved: boolean
    attempts_used: string
  }>(
    `
    SELECT
      c.id, c.week_number, c.title, c.short_description, c.instructions,
      c.learning_objectives, c.category, c.difficulty, c.points, c.external_url,
      c.available_from, c.deadline_at, c.max_attempts,
      EXISTS (
        SELECT 1 FROM score_ledger sl
        WHERE sl.participant_id = $2
          AND sl.challenge_id = c.id
          AND sl.points_delta > 0
      ) AS solved,
      (
        SELECT COUNT(*) FROM challenge_submissions cs
        WHERE cs.participant_id = $2 AND cs.challenge_id = c.id
      )::TEXT AS attempts_used
    FROM challenges c
    WHERE c.id = $1 AND c.is_enabled = TRUE
    `,
    [challengeId, participantId]
  )

  if (!row) return null

  const hintsRes = await query<{
    id: string
    title: string
    content: string
  }>(
    `
    SELECT id, title, content
    FROM challenge_hints
    WHERE challenge_id = $1
    ORDER BY sort_order ASC
    `,
    [challengeId]
  )

  return {
    id: row.id,
    weekNumber: row.week_number,
    title: row.title,
    shortDescription: row.short_description,
    instructions: row.instructions,
    learningObjectives: Array.isArray(row.learning_objectives)
      ? row.learning_objectives
      : [],
    category: row.category,
    difficulty: row.difficulty,
    points: row.points,
    externalUrl: row.external_url,
    availableFrom: row.available_from ? row.available_from.toISOString() : null,
    deadlineAt: row.deadline_at ? row.deadline_at.toISOString() : null,
    maxAttempts: row.max_attempts,
    solved: row.solved,
    attemptsUsed: Number.parseInt(row.attempts_used, 10),
    hints: hintsRes.rows,
  }
}
