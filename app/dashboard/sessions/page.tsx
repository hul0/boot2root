import type { Metadata } from "next"
import { Calendar, Clock, Globe, Video } from "lucide-react"

import { JoinSessionButton } from "@/components/dashboard/join-session-button"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { requireParticipant } from "@/lib/auth/rbac"
import { getParticipantSessions } from "@/lib/db/queries/participant"
import { formatSessionDate, formatSessionTime } from "@/lib/time"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Sessions",
}

export default async function DashboardSessionsPage() {
  await requireParticipant()
  const sessions = await getParticipantSessions()

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-medium tracking-tight text-foreground">
          Sessions & webinars
        </h1>
        <p className="text-sm text-muted-foreground">
          All session dates and times are displayed in India Standard Time
          (Asia/Kolkata). Join buttons unlock automatically when a session is
          open.
        </p>
      </div>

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
                    <Badge variant="outline">{session.status}</Badge>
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
              <CardContent className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div className="flex flex-col gap-2 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Calendar className="size-4 text-primary" />
                    <span>{formatSessionDate(session.startsAt)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="size-4 text-primary" />
                    <span>{formatSessionTime(session.startsAt)}</span>
                  </div>
                  {session.speakerName ? (
                    <div className="flex items-center gap-2">
                      <Globe className="size-4 text-primary" />
                      <span>
                        {[
                          session.speakerName,
                          session.speakerRole,
                          session.speakerOrg,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                    </div>
                  ) : null}
                  {session.instructions ? (
                    <p className="pt-1 text-xs text-muted-foreground">
                      {session.instructions}
                    </p>
                  ) : null}
                </div>

                <JoinSessionButton
                  sessionId={session.id}
                  canJoin={session.canJoin}
                />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">No sessions scheduled yet</CardTitle>
            <CardDescription>
              Organizers will publish weekly session dates and webinar access
              links here prior to each module.
            </CardDescription>
          </CardHeader>
        </Card>
      )}
    </div>
  )
}
