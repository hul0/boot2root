import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ExternalLink,
  FileText,
  Flag,
} from "lucide-react"

import { JoinSessionButton } from "@/components/dashboard/join-session-button"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { requireParticipant } from "@/lib/auth/rbac"
import { getProgrammeWeekDetail } from "@/lib/db/queries/participant"
import { formatSessionDate, formatSessionTime } from "@/lib/time"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Week details",
}

export default async function LearningWeekDetailPage({
  params,
}: {
  params: Promise<{ week: string }>
}) {
  const { participant } = await requireParticipant()
  const { week: weekParam } = await params
  const weekNumber = Number.parseInt(weekParam, 10)
  if (!Number.isFinite(weekNumber) || weekNumber < 1 || weekNumber > 4) {
    notFound()
  }

  const detail = await getProgrammeWeekDetail(weekNumber, participant.id)
  if (!detail.week) {
    notFound()
  }

  const { week, sessions, resources, challenges } = detail

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href="/dashboard/learning"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          Back to learning programme
        </Link>
      </div>

      {/* Header Card */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">
              Week {week.weekNumber} · {week.theme}
            </Badge>
            <Badge variant="outline">{week.status}</Badge>
          </div>
          <CardTitle className="pt-1 text-2xl">{week.title}</CardTitle>
          <CardDescription className="text-sm leading-relaxed">
            {week.description}
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6 md:grid-cols-2">
          <div className="flex flex-col gap-2.5">
            <h2 className="text-sm font-medium text-foreground">
              Learning objectives
            </h2>
            <ul className="flex flex-col gap-2">
              {week.learningObjectives.map((obj) => (
                <li
                  key={obj}
                  className="flex items-start gap-2 text-sm text-muted-foreground"
                >
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#34a853]" />
                  <span>{obj}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-2.5">
            <h2 className="text-sm font-medium text-foreground">Core topics</h2>
            <ul className="flex flex-col gap-2">
              {week.topics.map((topic) => (
                <li
                  key={topic}
                  className="flex items-start gap-2 text-sm text-muted-foreground"
                >
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
                  <span>{topic}</span>
                </li>
              ))}
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* Session & Webinar Access */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Calendar className="size-4 text-primary" />
            Live session & webinar access
          </CardTitle>
          <CardDescription>
            Speaker profile: {week.speakerProfile}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {sessions.length > 0 ? (
            <div className="flex flex-col gap-4">
              {sessions.map((session) => (
                <div
                  key={session.id}
                  className="flex flex-col justify-between gap-4 rounded-lg border p-4 sm:flex-row sm:items-center"
                >
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-foreground">
                        {session.title}
                      </span>
                      <Badge variant="outline">{session.status}</Badge>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {formatSessionDate(session.startsAt)} ·{" "}
                      {formatSessionTime(session.startsAt)} · {session.platform}
                    </span>
                    {session.speakerName ? (
                      <span className="text-xs text-muted-foreground">
                        Speaker: {session.speakerName}
                      </span>
                    ) : null}
                  </div>
                  <JoinSessionButton
                    sessionId={session.id}
                    canJoin={session.canJoin}
                  />
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Session date and webinar link for Week {week.weekNumber} will be
              published here by organizers.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Practical Activity & Resources */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <FileText className="size-4 text-primary" />
              Learning resources
            </CardTitle>
          </CardHeader>
          <CardContent>
            {resources.length > 0 ? (
              <div className="flex flex-col gap-3">
                {resources.map((res) => (
                  <a
                    key={res.id}
                    href={res.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-3 rounded-lg border p-3.5 transition-colors hover:bg-muted/50"
                  >
                    <div className="flex flex-col gap-0.5">
                      <span className="text-sm font-medium text-foreground">
                        {res.title}
                      </span>
                      {res.description ? (
                        <span className="text-xs text-muted-foreground">
                          {res.description}
                        </span>
                      ) : null}
                    </div>
                    <ExternalLink className="size-4 shrink-0 text-muted-foreground" />
                  </a>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                No external learning resources have been added for this week
                yet.
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Flag className="size-4 text-primary" />
              Practical activity & challenges
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <p className="text-sm leading-relaxed text-muted-foreground">
              {week.practicalActivity}
            </p>
            {challenges.length > 0 ? (
              <div className="flex flex-col gap-2">
                {challenges.map((ch) => (
                  <Link
                    key={ch.id}
                    href={`/dashboard/challenges/${ch.id}`}
                    className="flex items-center justify-between rounded-lg border p-3 text-sm transition-colors hover:bg-muted/50"
                  >
                    <span className="font-medium text-foreground">
                      {ch.title}
                    </span>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">{ch.points} pts</Badge>
                      {ch.solved ? (
                        <Badge variant="outline">Solved</Badge>
                      ) : null}
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <Link
                href="/dashboard/challenges"
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                Browse all challenges
              </Link>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
