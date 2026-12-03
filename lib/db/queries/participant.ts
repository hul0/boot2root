import { query, queryOne } from "@/lib/db/pool"
import type { ProgrammeWeekData } from "@/lib/content/brochure"

export interface ParticipantSessionRow {
  id: string
  weekNumber: number
  title: string
  description: string
  speakerName: string | null
  speakerRole: string | null
  speakerOrg: string | null
  startsAt: string | null
  endsAt: string | null
  platform: string
  accessPolicy:
    | "always_authenticated"
    | "registered_before_start"
    | "manual_open"
    | "closed"
  status: "upcoming" | "available" | "ended" | "postponed"
  instructions: string | null
  canJoin: boolean
}

export interface LearningResourceRow {
  id: string
  weekNumber: number
  title: string
  description: string
  resourceType: "pdf" | "link" | "video" | "instructions" | "download"
  externalUrl: string
  accessPolicy: "public" | "authenticated"
}

export interface WeekChallengeSummary {
  id: string
  title: string
  category: string
  difficulty: "Beginner" | "Intermediate" | "Advanced"
  points: number
  solved: boolean
}

export interface DashboardOverviewData {
  programmeState: string
  currentWeek: number
  weeksCompleted: number
  totalWeeks: number
  activeChallengesCount: number
  completedChallengesCount: number
  totalScore: number
  currentRank: number | null
  topParticipants: Array<{
    rank: number
    fullName: string
    college: string
    score: number
  }>
  upcomingSession: ParticipantSessionRow | null
  recentAnnouncements: Array<{
    id: string
    title: string
    category: string
    isImportant: boolean
    publishedAt: string | null
    isRead: boolean
  }>
}

export function computeSessionJoinable(row: {
  status: string
  access_policy: string
  starts_at: Date | null
  ends_at: Date | null
}): boolean {
  if (row.access_policy === "closed" || row.status === "ended" || row.status === "postponed") {
    return false
  }
  if (row.access_policy === "always_authenticated" || row.access_policy === "manual_open") {
    return row.status === "available" || row.status === "upcoming"
  }
  // registered_before_start: open 15 minutes before starts_at until ends_at (or if status is explicitly available)
  if (row.status === "available") return true
  if (!row.starts_at) return false
  const now = Date.now()
  const openAt = row.starts_at.getTime() - 15 * 60 * 1000
  const closeAt = row.ends_at
    ? row.ends_at.getTime()
    : row.starts_at.getTime() + 4 * 60 * 60 * 1000
  return now >= openAt && now <= closeAt
}

export async function getParticipantSessions(): Promise<ParticipantSessionRow[]> {
  const res = await query<{
    id: string
    week_number: number
    title: string
    description: string
    speaker_name: string | null
    speaker_role: string | null
    speaker_org: string | null
    starts_at: Date | null
    ends_at: Date | null
    platform: string
    access_policy: ParticipantSessionRow["accessPolicy"]
    status: ParticipantSessionRow["status"]
    instructions: string | null
  }>(
    `
    SELECT
      id, week_number, title, description, speaker_name, speaker_role, speaker_org,
      starts_at, ends_at, platform, access_policy, status, instructions
    FROM sessions
    ORDER BY week_number ASC, starts_at ASC NULLS LAST
    `
  )

  return res.rows.map((row) => ({
    id: row.id,
    weekNumber: row.week_number,
    title: row.title,
    description: row.description,
    speakerName: row.speaker_name,
    speakerRole: row.speaker_role,
    speakerOrg: row.speaker_org,
    startsAt: row.starts_at ? row.starts_at.toISOString() : null,
    endsAt: row.ends_at ? row.ends_at.toISOString() : null,
    platform: row.platform,
    accessPolicy: row.access_policy,
    status: row.status,
    instructions: row.instructions,
    canJoin: computeSessionJoinable(row),
  }))
}

export async function getProgrammeWeekDetail(
  weekNumber: number,
  participantId: string
): Promise<{
  week: ProgrammeWeekData | null
  sessions: ParticipantSessionRow[]
  resources: LearningResourceRow[]
  challenges: WeekChallengeSummary[]
}> {
  const weekRow = await queryOne<{
    week_number: number
    theme: string
    title: string
    description: string
    speaker_profile: string
    learning_objectives: string[]
    topics: string[]
    practical_activity: string
    status: ProgrammeWeekData["status"]
    duration_minutes: number
  }>(
    `
    SELECT
      week_number, theme, title, description, speaker_profile,
      learning_objectives, topics, practical_activity, status, duration_minutes
    FROM programme_weeks
    WHERE week_number = $1
    `,
    [weekNumber]
  )

  if (!weekRow) {
    return { week: null, sessions: [], resources: [], challenges: [] }
  }

  const [sessionsRes, resourcesRes, challengesRes] = await Promise.all([
    query<{
      id: string
      week_number: number
      title: string
      description: string
      speaker_name: string | null
      speaker_role: string | null
      speaker_org: string | null
      starts_at: Date | null
      ends_at: Date | null
      platform: string
      access_policy: ParticipantSessionRow["accessPolicy"]
      status: ParticipantSessionRow["status"]
      instructions: string | null
    }>(
      `
      SELECT
        id, week_number, title, description, speaker_name, speaker_role, speaker_org,
        starts_at, ends_at, platform, access_policy, status, instructions
      FROM sessions
      WHERE week_number = $1
      ORDER BY starts_at ASC NULLS LAST
      `,
      [weekNumber]
    ),
    query<{
      id: string
      week_number: number
      title: string
      description: string
      resource_type: LearningResourceRow["resourceType"]
      external_url: string
      access_policy: LearningResourceRow["accessPolicy"]
    }>(
      `
      SELECT id, week_number, title, description, resource_type, external_url, access_policy
      FROM learning_resources
      WHERE week_number = $1
      ORDER BY sort_order ASC, created_at ASC
      `,
      [weekNumber]
    ),
    query<{
      id: string
      title: string
      category: string
      difficulty: WeekChallengeSummary["difficulty"]
      points: number
      solved: boolean
    }>(
      `
      SELECT
        c.id, c.title, c.category, c.difficulty, c.points,
        EXISTS (
          SELECT 1 FROM score_ledger sl
          WHERE sl.participant_id = $2
            AND sl.challenge_id = c.id
            AND sl.points_delta > 0
        ) AS solved
      FROM challenges c
      WHERE c.week_number = $1 AND c.is_enabled = TRUE
      ORDER BY c.points ASC, c.created_at ASC
      `,
      [weekNumber, participantId]
    ),
  ])

  return {
    week: {
      weekNumber: weekRow.week_number,
      theme: weekRow.theme,
      title: weekRow.title,
      description: weekRow.description,
      speakerProfile: weekRow.speaker_profile,
      learningObjectives: Array.isArray(weekRow.learning_objectives)
        ? weekRow.learning_objectives
        : [],
      topics: Array.isArray(weekRow.topics) ? weekRow.topics : [],
      practicalActivity: weekRow.practical_activity,
      status: weekRow.status,
      durationMinutes: weekRow.duration_minutes,
    },
    sessions: sessionsRes.rows.map((row) => ({
      id: row.id,
      weekNumber: row.week_number,
      title: row.title,
      description: row.description,
      speakerName: row.speaker_name,
      speakerRole: row.speaker_role,
      speakerOrg: row.speaker_org,
      startsAt: row.starts_at ? row.starts_at.toISOString() : null,
      endsAt: row.ends_at ? row.ends_at.toISOString() : null,
      platform: row.platform,
      accessPolicy: row.access_policy,
      status: row.status,
      instructions: row.instructions,
      canJoin: computeSessionJoinable(row),
    })),
    resources: resourcesRes.rows.map((r) => ({
      id: r.id,
      weekNumber: r.week_number,
      title: r.title,
      description: r.description,
      resourceType: r.resource_type,
      externalUrl: r.external_url,
      accessPolicy: r.access_policy,
    })),
    challenges: challengesRes.rows,
  }
}

export async function getDashboardOverview(
  participantId: string,
  userId: string
): Promise<DashboardOverviewData> {
  const [
    settingRes,
    weeksRes,
    challengesCountRes,
    scoreRes,
    topRes,
    sessions,
    announcementsRes,
  ] = await Promise.all([
    queryOne<{ value: { state?: string; currentWeek?: number } }>(
      "SELECT value FROM event_settings WHERE key = 'programme_status'"
    ),
    query<{ status: string }>("SELECT status FROM programme_weeks"),
    queryOne<{ active_count: string; completed_count: string }>(
      `
      SELECT
        COUNT(*) FILTER (
          WHERE c.is_enabled = TRUE
            AND (c.available_from IS NULL OR c.available_from <= NOW())
            AND (c.deadline_at IS NULL OR c.deadline_at >= NOW())
        ) AS active_count,
        COUNT(*) FILTER (
          WHERE EXISTS (
            SELECT 1 FROM score_ledger sl
            WHERE sl.participant_id = $1
              AND sl.challenge_id = c.id
              AND sl.points_delta > 0
          )
        ) AS completed_count
      FROM challenges c
      `,
      [participantId]
    ),
    queryOne<{ total_score: string; rank: string | null }>(
      `
      WITH totals AS (
        SELECT
          p.id AS participant_id,
          COALESCE(SUM(sl.points_delta), 0)::INT AS score,
          MAX(sl.created_at) FILTER (WHERE sl.points_delta > 0) AS last_award_at,
          p.full_name
        FROM participants p
        JOIN users u ON u.id = p.user_id AND u.is_active = TRUE
        LEFT JOIN score_ledger sl ON sl.participant_id = p.id
        GROUP BY p.id, p.full_name
      ),
      ranked AS (
        SELECT
          participant_id,
          score,
          ROW_NUMBER() OVER (
            ORDER BY score DESC, last_award_at ASC NULLS LAST, full_name ASC
          ) AS rank
        FROM totals
      )
      SELECT score::TEXT AS total_score, rank::TEXT AS rank
      FROM ranked
      WHERE participant_id = $1
      `,
      [participantId]
    ),
    query<{
      rank: string
      full_name: string
      college: string
      score: number
    }>(
      `
      WITH totals AS (
        SELECT
          p.id AS participant_id,
          p.full_name,
          p.college,
          COALESCE(SUM(sl.points_delta), 0)::INT AS score,
          MAX(sl.created_at) FILTER (WHERE sl.points_delta > 0) AS last_award_at
        FROM participants p
        JOIN users u ON u.id = p.user_id AND u.is_active = TRUE
        LEFT JOIN score_ledger sl ON sl.participant_id = p.id
        GROUP BY p.id, p.full_name, p.college
      )
      SELECT
        ROW_NUMBER() OVER (
          ORDER BY score DESC, last_award_at ASC NULLS LAST, full_name ASC
        )::TEXT AS rank,
        full_name,
        college,
        score
      FROM totals
      ORDER BY score DESC, last_award_at ASC NULLS LAST, full_name ASC
      LIMIT 3
      `
    ),
    getParticipantSessions(),
    query<{
      id: string
      title: string
      category: string
      is_important: boolean
      published_at: Date | null
      is_read: boolean
    }>(
      `
      SELECT
        a.id, a.title, a.category, a.is_important, a.published_at,
        EXISTS (
          SELECT 1 FROM announcement_reads ar
          WHERE ar.announcement_id = a.id AND ar.user_id = $1
        ) AS is_read
      FROM announcements a
      WHERE a.status = 'published'
      ORDER BY a.is_important DESC, a.published_at DESC NULLS LAST
      LIMIT 4
      `,
      [userId]
    ),
  ])

  const weeksCompleted = weeksRes.rows.filter(
    (w) => w.status === "completed"
  ).length

  const upcomingSession =
    sessions.find((s) => s.status === "available" || s.status === "upcoming") ??
    sessions[0] ??
    null

  return {
    programmeState: settingRes?.value.state ?? "registration_open",
    currentWeek: settingRes?.value.currentWeek ?? 1,
    weeksCompleted,
    totalWeeks: weeksRes.rows.length || 4,
    activeChallengesCount: Number.parseInt(
      challengesCountRes?.active_count ?? "0",
      10
    ),
    completedChallengesCount: Number.parseInt(
      challengesCountRes?.completed_count ?? "0",
      10
    ),
    totalScore: Number.parseInt(scoreRes?.total_score ?? "0", 10),
    currentRank: scoreRes?.rank ? Number.parseInt(scoreRes.rank, 10) : null,
    topParticipants: topRes.rows.map((r) => ({
      rank: Number.parseInt(r.rank, 10),
      fullName: r.full_name,
      college: r.college,
      score: r.score,
    })),
    upcomingSession,
    recentAnnouncements: announcementsRes.rows.map((a) => ({
      id: a.id,
      title: a.title,
      category: a.category,
      isImportant: a.is_important,
      publishedAt: a.published_at ? a.published_at.toISOString() : null,
      isRead: a.is_read,
    })),
  }
}
