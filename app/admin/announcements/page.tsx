import type { Metadata } from "next"

import { AnnouncementsManager } from "@/components/admin/announcements-manager"
import { requireOrganizer } from "@/lib/auth/rbac"
import { query } from "@/lib/db/pool"
import { formatDateTimeIST } from "@/lib/time"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Announcements | Admin",
}

export default async function AdminAnnouncementsPage() {
  await requireOrganizer()

  const res = await query<{
    id: string
    title: string
    category: string
    is_important: boolean
    status: string
    published_at: Date | null
  }>(
    `
    SELECT id, title, category, is_important, status, published_at
    FROM announcements
    ORDER BY created_at DESC
    `
  )

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-medium tracking-tight text-foreground">
          Announcement management
        </h1>
        <p className="text-sm text-muted-foreground">
          Publish session reminders, schedule updates, and important notices.
        </p>
      </div>

      <AnnouncementsManager
        announcements={res.rows.map((r) => ({
          id: r.id,
          title: r.title,
          category: r.category,
          isImportant: r.is_important,
          status: r.status,
          publishedAtFormatted: formatDateTimeIST(r.published_at),
        }))}
      />
    </div>
  )
}
