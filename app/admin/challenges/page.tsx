import type { Metadata } from "next"

import { ChallengesManager } from "@/components/admin/challenges-manager"
import { requireOrganizer } from "@/lib/auth/rbac"
import { query } from "@/lib/db/pool"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Challenges | Admin",
}

export default async function AdminChallengesPage() {
  await requireOrganizer()

  const res = await query<{
    id: string
    week_number: number
    title: string
    category: string
    difficulty: string
    points: number
    is_enabled: boolean
    solves_count: string
  }>(
    `
    SELECT
      c.id, c.week_number, c.title, c.category, c.difficulty, c.points, c.is_enabled,
      (
        SELECT COUNT(*) FROM score_ledger sl
        WHERE sl.challenge_id = c.id AND sl.points_delta > 0
      )::TEXT AS solves_count
    FROM challenges c
    ORDER BY c.week_number ASC, c.created_at DESC
    `
  )

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-medium tracking-tight text-foreground">
          Challenge management
        </h1>
        <p className="text-sm text-muted-foreground">
          Create weekly challenges, configure hints, and enable or disable
          submissions.
        </p>
      </div>

      <ChallengesManager
        challenges={res.rows.map((r) => ({
          id: r.id,
          weekNumber: r.week_number,
          title: r.title,
          category: r.category,
          difficulty: r.difficulty,
          points: r.points,
          isEnabled: r.is_enabled,
          solvesCount: Number.parseInt(r.solves_count, 10),
        }))}
      />
    </div>
  )
}
