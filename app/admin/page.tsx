import type { Metadata } from "next"
import Link from "next/link"
import { Bell, Calendar, Flag, Users } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { requireOrganizer } from "@/lib/auth/rbac"
import { query, queryOne } from "@/lib/db/pool"
import { formatDateTimeIST } from "@/lib/time"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Admin overview",
}

export default async function AdminOverviewPage() {
  await requireOrganizer()

  const [
    participantsCount,
    challengesCount,
    submissionsCount,
    sessionsCount,
    programmeStatus,
    miniCtfSetting,
    recentRegistrations,
    recentAnnouncements,
  ] = await Promise.all([
    queryOne<{ cnt: string }>("SELECT COUNT(*)::TEXT AS cnt FROM participants"),
    queryOne<{ cnt: string }>(
      "SELECT COUNT(*)::TEXT AS cnt FROM challenges WHERE is_enabled = TRUE"
    ),
    queryOne<{ cnt: string }>(
      "SELECT COUNT(*)::TEXT AS cnt FROM challenge_submissions"
    ),
    queryOne<{ cnt: string }>(
      "SELECT COUNT(*)::TEXT AS cnt FROM sessions WHERE status IN ('upcoming', 'available')"
    ),
    queryOne<{ value: { state?: string; currentWeek?: number } }>(
      "SELECT value FROM event_settings WHERE key = 'programme_status'"
    ),
    queryOne<{ value: { status?: string; durationHours?: number } }>(
      "SELECT value FROM event_settings WHERE key = 'mini_ctf'"
    ),
    query<{
      id: string
      full_name: string
      college: string
      created_at: Date
    }>(
      `
      SELECT id, full_name, college, created_at
      FROM participants
      ORDER BY created_at DESC
      LIMIT 5
      `
    ),
    query<{
      id: string
      title: string
      category: string
      status: string
      published_at: Date | null
    }>(
      `
      SELECT id, title, category, status, published_at
      FROM announcements
      ORDER BY created_at DESC
      LIMIT 5
      `
    ),
  ])

  const stats = [
    {
      label: "Registered participants",
      value: participantsCount?.cnt ?? "0",
      icon: Users,
      href: "/admin/participants",
    },
    {
      label: "Active challenges",
      value: challengesCount?.cnt ?? "0",
      icon: Flag,
      href: "/admin/challenges",
    },
    {
      label: "Total submissions",
      value: submissionsCount?.cnt ?? "0",
      icon: Flag,
      href: "/admin/submissions",
    },
    {
      label: "Upcoming sessions",
      value: sessionsCount?.cnt ?? "0",
      icon: Calendar,
      href: "/admin/sessions",
    },
  ]

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-medium tracking-tight text-foreground">
            Organizer overview
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage Boot2Root participants, sessions, challenges, and
            announcements.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary">
            Week {programmeStatus?.value.currentWeek ?? 1} ·{" "}
            {programmeStatus?.value.state ?? "registration_open"}
          </Badge>
          <Badge variant="outline">
            Mini CTF: {miniCtfSetting?.value.status ?? "upcoming"} (
            {miniCtfSetting?.value.durationHours ?? 24}h)
          </Badge>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => {
          const Icon = s.icon
          return (
            <Link key={s.label} href={s.href}>
              <Card className="transition-colors hover:bg-muted/30">
                <CardHeader className="pb-2">
                  <CardDescription className="flex items-center justify-between">
                    <span>{s.label}</span>
                    <Icon className="size-4 text-primary" />
                  </CardDescription>
                  <CardTitle className="text-3xl">{s.value}</CardTitle>
                </CardHeader>
              </Card>
            </Link>
          )
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Recent registrations</CardTitle>
          </CardHeader>
          <CardContent>
            {recentRegistrations.rows.length > 0 ? (
              <div className="flex flex-col gap-2.5">
                {recentRegistrations.rows.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between rounded-lg border px-3 py-2 text-sm"
                  >
                    <div className="flex flex-col">
                      <span className="font-medium text-foreground">
                        {p.full_name}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {p.college}
                      </span>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {formatDateTimeIST(p.created_at)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                No participants registered yet.
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Bell className="size-4 text-primary" />
              Recent announcements
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recentAnnouncements.rows.length > 0 ? (
              <div className="flex flex-col gap-2.5">
                {recentAnnouncements.rows.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-center justify-between rounded-lg border px-3 py-2 text-sm"
                  >
                    <span className="truncate font-medium text-foreground">
                      {a.title}
                    </span>
                    <Badge variant="outline">{a.status}</Badge>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                No announcements created yet.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
