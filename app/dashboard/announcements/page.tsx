import type { Metadata } from "next"
import { Bell } from "lucide-react"

import { MarkReadButton } from "@/components/announcements/mark-read-button"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { requireParticipant } from "@/lib/auth/rbac"
import { query } from "@/lib/db/pool"
import { formatDateTimeIST } from "@/lib/time"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Announcements",
}

export default async function AnnouncementsPage() {
  const { ctx } = await requireParticipant()

  const res = await query<{
    id: string
    title: string
    body: string
    category: string
    is_important: boolean
    published_at: Date | null
    is_read: boolean
  }>(
    `
    SELECT
      a.id, a.title, a.body, a.category, a.is_important, a.published_at,
      EXISTS (
        SELECT 1 FROM announcement_reads ar
        WHERE ar.announcement_id = a.id AND ar.user_id = $1
      ) AS is_read
    FROM announcements a
    WHERE a.status = 'published'
    ORDER BY a.is_important DESC, a.published_at DESC NULLS LAST
    `,
    [ctx.user.id]
  )

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-medium tracking-tight text-foreground">
          Announcements
        </h1>
        <p className="text-sm text-muted-foreground">
          Official updates, session reminders, challenge releases, and
          competition notices from GDGoC NSEC.
        </p>
      </div>

      {res.rows.length > 0 ? (
        <div className="flex flex-col gap-4">
          {res.rows.map((item) => (
            <Card
              key={item.id}
              className={item.is_important ? "border-primary/40" : undefined}
            >
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={item.is_important ? "destructive" : "secondary"}
                    >
                      {item.category}
                    </Badge>
                    {item.is_important ? (
                      <Badge variant="outline">Important notice</Badge>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground">
                      {formatDateTimeIST(item.published_at)}
                    </span>
                    <MarkReadButton
                      announcementId={item.id}
                      isRead={item.is_read}
                    />
                  </div>
                </div>
                <CardTitle className="pt-1 text-lg">{item.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="whitespace-pre-line text-sm leading-relaxed text-foreground/90">
                  {item.body}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Empty className="border bg-card">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Bell />
            </EmptyMedia>
            <EmptyTitle>No announcements yet</EmptyTitle>
            <EmptyDescription>
              Important event updates and session reminders will appear here.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
    </div>
  )
}
