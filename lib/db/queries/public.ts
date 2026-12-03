import { OFFICIAL_WEEKS, type ProgrammeWeekData } from "@/lib/content/brochure"
import { isDatabaseConfigured, query } from "@/lib/db/pool"

export interface PublicSessionItem {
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
  status: "upcoming" | "available" | "ended" | "postponed"
}

export interface MiniCtfPublicInfo {
  title: string
  durationHours: number
  format: string
  categories: string[]
  startsAt: string | null
  endsAt: string | null
  status: string
}

export async function getPublicProgrammeWeeks(): Promise<ProgrammeWeekData[]> {
  if (!isDatabaseConfigured()) {
    return OFFICIAL_WEEKS
  }

  try {
    const res = await query<{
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
      ORDER BY week_number ASC
      `
    )

    if (res.rows.length === 0) {
      return OFFICIAL_WEEKS
    }

    return res.rows.map((row) => ({
      weekNumber: row.week_number,
      theme: row.theme,
      title: row.title,
      description: row.description,
      speakerProfile: row.speaker_profile,
      learningObjectives: Array.isArray(row.learning_objectives)
        ? row.learning_objectives
        : [],
      topics: Array.isArray(row.topics) ? row.topics : [],
      practicalActivity: row.practical_activity,
      status: row.status,
      durationMinutes: row.duration_minutes,
    }))
  } catch {
    return OFFICIAL_WEEKS
  }
}

export async function getPublicSessions(): Promise<PublicSessionItem[]> {
  if (!isDatabaseConfigured()) {
    return []
  }

  try {
    // Explicitly omit meeting_url from public queries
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
      status: PublicSessionItem["status"]
    }>(
      `
      SELECT
        id, week_number, title, description,
        speaker_name, speaker_role, speaker_org,
        starts_at, ends_at, platform, status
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
      status: row.status,
    }))
  } catch {
    return []
  }
}

export async function getPublicMiniCtfInfo(): Promise<MiniCtfPublicInfo> {
  const fallback: MiniCtfPublicInfo = {
    title: "Boot2Root Individual Mini CTF",
    durationHours: 24,
    format: "Individual Jeopardy-style CTF",
    categories: ["Reconnaissance", "Web Security", "Digital Forensics"],
    startsAt: null,
    endsAt: null,
    status: "upcoming",
  }

  if (!isDatabaseConfigured()) {
    return fallback
  }

  try {
    const res = await query<{ value: Partial<MiniCtfPublicInfo> }>(
      "SELECT value FROM event_settings WHERE key = $1",
      ["mini_ctf"]
    )
    const val = res.rows[0]?.value
    if (!val) return fallback

    return {
      title: val.title ?? fallback.title,
      durationHours: val.durationHours ?? fallback.durationHours,
      format: val.format ?? fallback.format,
      categories: Array.isArray(val.categories) ? val.categories : fallback.categories,
      startsAt: val.startsAt ?? null,
      endsAt: val.endsAt ?? null,
      status: val.status ?? fallback.status,
    }
  } catch {
    return fallback
  }
}
