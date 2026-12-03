import { Pool } from "pg"
import { OFFICIAL_PROGRAMME_INFO, OFFICIAL_WEEKS } from "../lib/content/brochure"

async function seedDatabase() {
  const databaseUrl = process.env.DATABASE_URL
  if (!databaseUrl) {
    console.error("ERROR: DATABASE_URL environment variable is required.")
    process.exit(1)
  }

  const pool = new Pool({
    connectionString: databaseUrl,
    ssl: process.env.PG_SSL === "true" ? { rejectUnauthorized: false } : undefined,
  })

  const client = await pool.connect()
  try {
    await client.query("BEGIN")

    // Seed RBAC roles
    for (const roleName of ["participant", "organizer", "admin"]) {
      await client.query(
        "INSERT INTO roles (name) VALUES ($1) ON CONFLICT (name) DO NOTHING",
        [roleName]
      )
    }

    // Seed official 4-week curriculum
    for (const week of OFFICIAL_WEEKS) {
      await client.query(
        `
        INSERT INTO programme_weeks (
          week_number, theme, title, description, speaker_profile,
          learning_objectives, topics, practical_activity, status, duration_minutes
        )
        VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7::jsonb, $8, $9, $10)
        ON CONFLICT (week_number) DO UPDATE SET
          theme = EXCLUDED.theme,
          title = EXCLUDED.title,
          description = EXCLUDED.description,
          speaker_profile = EXCLUDED.speaker_profile,
          learning_objectives = EXCLUDED.learning_objectives,
          topics = EXCLUDED.topics,
          practical_activity = EXCLUDED.practical_activity,
          duration_minutes = EXCLUDED.duration_minutes,
          updated_at = NOW()
        `,
        [
          week.weekNumber,
          week.theme,
          week.title,
          week.description,
          week.speakerProfile,
          JSON.stringify(week.learningObjectives),
          JSON.stringify(week.topics),
          week.practicalActivity,
          week.status,
          week.durationMinutes,
        ]
      )
    }

    // Seed default event settings (only if not already configured by an admin)
    const defaultSettings: Array<{ key: string; value: unknown }> = [
      {
        key: "programme_status",
        value: {
          state: "registration_open",
          currentWeek: 1,
          timezone: OFFICIAL_PROGRAMME_INFO.timezone,
        },
      },
      {
        key: "mini_ctf",
        value: {
          title: "Boot2Root Individual Mini CTF",
          durationHours: OFFICIAL_PROGRAMME_INFO.miniCtfDurationHours,
          format: "Individual Jeopardy-style CTF",
          categories: ["Reconnaissance", "Web Security", "Digital Forensics"],
          startsAt: null,
          endsAt: null,
          status: "upcoming",
          ctfdUrl: null,
        },
      },
      {
        key: "leaderboard_policy",
        value: {
          tieBreaker: "earliest_last_score",
          description:
            "Participants with equal total points are ranked by who achieved their current score earliest.",
        },
      },
    ]

    for (const setting of defaultSettings) {
      await client.query(
        `
        INSERT INTO event_settings (key, value)
        VALUES ($1, $2::jsonb)
        ON CONFLICT (key) DO NOTHING
        `,
        [setting.key, JSON.stringify(setting.value)]
      )
    }

    await client.query("COMMIT")
    console.log("Database seeded successfully.")
  } catch (err) {
    await client.query("ROLLBACK")
    console.error("Seed failed:", err)
    process.exit(1)
  } finally {
    client.release()
    await pool.end()
  }
}

seedDatabase().catch((err) => {
  console.error("Seed runner error:", err)
  process.exit(1)
})
