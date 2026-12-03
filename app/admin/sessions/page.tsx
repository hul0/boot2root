import type { Metadata } from "next"

import { SessionsManager } from "@/components/admin/sessions-manager"
import { requireOrganizer } from "@/lib/auth/rbac"
import { query } from "@/lib/db/pool"
import { formatDateTimeIST } from "@/lib/time"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Sessions | Admin",
}

export default async function AdminSessionsPage() {
  await requireOrganizer()

  const res = await query<{
    id: string
    week_number: number
    title: string
    speaker_name: string | null
    starts_at: Date | null
    platform: string
    status: string
    access_policy: string
    has_meeting_url: boolean
  }>(
    `
    SELECT
      id, week_number, title, speaker_name, starts_at, platform,
      status, access_policy, (meeting_url IS NOT NULL) AS has_meeting_url
    FROM sessions
    ORDER BY week_number ASC, starts_at ASC NULLS LAST
    `
  )

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-medium tracking-tight text-foreground">
          Session management
        </h1>
        <p className="text-sm text-muted-foreground">
          Configure weekly webinars, speakers, and private meeting links.
        </p>
      </div>

      <SessionsManager
        sessions={res.rows.map((r) => ({
          id: r.id,
          weekNumber: r.week_number,
          title: r.title,
          speakerName: r.speaker_name,
          startsAtFormatted: formatDateTimeIST(r.starts_at),
          platform: r.platform,
          status: r.status,
          accessPolicy: r.access_policy,
          hasMeetingUrl: r.has_meeting_url,
        }))}
      />
    </div>
  )
}
