import type { Metadata } from "next"
import Link from "next/link"
import { Calendar, Clock, Globe, Lock, Video } from "lucide-react"

import { PublicFooter } from "@/components/layout/public-footer"
import { PublicHeader } from "@/components/layout/public-header"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { getPublicSessions } from "@/lib/db/queries/public"
import { formatSessionDate, formatSessionTime } from "@/lib/time"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Schedule",
  description:
    "Live session schedule, topics, speakers, and webinar access information for Boot2Root.",
}

const SESSION_STATUS_LABELS: Record<string, string> = {
  upcoming: "Upcoming",
  available: "Available",
  ended: "Ended",
  postponed: "Postponed",
}

function formatDuration(startsAt: string | null, endsAt: string | null): string {
  if (!startsAt || !endsAt) return "Duration to be announced"
  const start = new Date(startsAt).getTime()
  const end = new Date(endsAt).getTime()
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) {
    return "Duration to be announced"
  }
  const minutes = Math.round((end - start) / 60000)
  return `${minutes} minutes`
}

export default async function SchedulePage() {
  const sessions = await getPublicSessions()

  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-6">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="flex flex-col gap-2">
            <Badge variant="secondary" className="w-fit">
              Asia/Kolkata (IST)
            </Badge>
            <h1 className="text-3xl font-medium tracking-tight text-foreground">
              Session schedule
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Weekly online interactive sessions and guided hands-on labs. All
              dates and times are shown in India Standard Time.
            </p>
          </div>
          <Link
            href="/dashboard/sessions"
            className={buttonVariants({ variant: "default" })}
          >
            Open participant sessions
          </Link>
        </div>

        <Alert className="mb-8">
          <Lock />
          <AlertTitle>Webinar access policy</AlertTitle>
          <AlertDescription>
            Private webinar meeting links are only visible to registered
            participants inside the authenticated participant portal when each
            session opens.
          </AlertDescription>
        </Alert>

        {sessions.length > 0 ? (
          <div className="flex flex-col gap-4">
            {sessions.map((session) => (
              <Card key={session.id}>
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">
                        Week {session.weekNumber}
                      </Badge>
                      <Badge variant="outline">
                        {SESSION_STATUS_LABELS[session.status] ?? session.status}
                      </Badge>
                    </div>
                    <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Video className="size-3.5" />
                      {session.platform}
                    </span>
                  </div>
                  <CardTitle className="pt-1 text-xl">{session.title}</CardTitle>
                  {session.description ? (
                    <CardDescription>{session.description}</CardDescription>
                  ) : null}
                </CardHeader>

                <CardContent className="flex flex-wrap gap-6 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Calendar className="size-4 text-primary" />
                    <span>{formatSessionDate(session.startsAt)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="size-4 text-primary" />
                    <span>
                      {formatSessionTime(session.startsAt)} ·{" "}
                      {formatDuration(session.startsAt, session.endsAt)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Globe className="size-4 text-primary" />
                    <span>
                      {session.speakerName
                        ? [
                            session.speakerName,
                            session.speakerRole,
                            session.speakerOrg,
                          ]
                            .filter(Boolean)
                            .join(" · ")
                        : "Speaker to be announced"}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>No sessions published yet</CardTitle>
              <CardDescription>
                Confirmed session dates, speakers, and times will appear here as
                soon as they are published by the GDGoC NSEC organizers.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link
                href="/register"
                className={buttonVariants({ variant: "outline" })}
              >
                Register to receive session updates
              </Link>
            </CardContent>
          </Card>
        )}
      </main>

      <PublicFooter />
    </div>
  )
}
