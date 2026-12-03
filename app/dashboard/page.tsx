import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, Bell, Calendar, Flag, Trophy } from "lucide-react"

import { JoinSessionButton } from "@/components/dashboard/join-session-button"
import { OnboardingChecklist } from "@/components/dashboard/onboarding-checklist"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { requireParticipant } from "@/lib/auth/rbac"
import { getDashboardOverview } from "@/lib/db/queries/participant"
import { formatDateTimeIST, formatSessionDate, formatSessionTime } from "@/lib/time"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Dashboard",
}

const PROGRAMME_STATE_COPY: Record<
  string,
  { label: string; guidance: string }
> = {
  registration_open: {
    label: "Programme starting soon",
    guidance:
      "Review Week 1 objectives and check the session schedule so you are ready for the kickoff.",
  },
  active: {
    label: "Programme active",
    guidance:
      "Join this week's live session, review the learning resources, and complete the practical challenges.",
  },
  competition_day: {
    label: "Mini CTF day",
    guidance:
      "The individual Mini CTF is live. Review competition instructions and check your rank on the leaderboard.",
  },
  completed: {
    label: "Programme completed",
    guidance:
      "All four weeks are complete. Revisit any learning resource or review final leaderboard standings.",
  },
  concluded: {
    label: "Programme concluded",
    guidance:
      "Thank you for participating in Boot2Root. Keep exploring the recommended self-study materials.",
  },
}

export default async function DashboardOverviewPage() {
  const { ctx, participant } = await requireParticipant()
  const overview = await getDashboardOverview(participant.id, ctx.user.id)

  const stateInfo =
    PROGRAMME_STATE_COPY[overview.programmeState] ??
    PROGRAMME_STATE_COPY.registration_open
  const progressPercent = Math.round(
    (overview.weeksCompleted / overview.totalWeeks) * 100
  )

  return (
    <div className="flex flex-col gap-6">
      {/* Welcome Banner */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge variant="secondary">{stateInfo.label}</Badge>
            <span className="text-xs text-muted-foreground">
              Current week: Week {overview.currentWeek} of {overview.totalWeeks}
            </span>
          </div>
          <CardTitle className="pt-1 text-2xl">
            Welcome back, {participant.fullName}
          </CardTitle>
          <CardDescription className="text-sm leading-relaxed">
            {stateInfo.guidance}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>
              Programme progress: {overview.weeksCompleted} of{" "}
              {overview.totalWeeks} weeks completed
            </span>
            <span>{progressPercent}%</span>
          </div>
          <Progress value={progressPercent} />
        </CardContent>
      </Card>

      {/* Beginner Onboarding Checklist */}
      <OnboardingChecklist
        initialChecklist={participant.onboardingChecklist}
        initialCompleted={participant.onboardingCompleted}
      />

      {/* Main Grid: Upcoming Session + Challenges & Leaderboard */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Upcoming Session */}
        <Card className="flex flex-col">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Calendar className="size-4 text-primary" />
                Upcoming session
              </CardTitle>
              <Link
                href="/dashboard/sessions"
                className="text-xs font-medium text-primary hover:underline"
              >
                All sessions
              </Link>
            </div>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col justify-between gap-4">
            {overview.upcomingSession ? (
              <>
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">
                      Week {overview.upcomingSession.weekNumber}
                    </Badge>
                    <Badge variant="outline">
                      {overview.upcomingSession.status}
                    </Badge>
                  </div>
                  <h3 className="text-base font-medium text-foreground">
                    {overview.upcomingSession.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {formatSessionDate(overview.upcomingSession.startsAt)} ·{" "}
                    {formatSessionTime(overview.upcomingSession.startsAt)} ·{" "}
                    {overview.upcomingSession.platform}
                  </p>
                  {overview.upcomingSession.speakerName ? (
                    <p className="text-xs text-muted-foreground">
                      Speaker: {overview.upcomingSession.speakerName}
                    </p>
                  ) : null}
                </div>
                <JoinSessionButton
                  sessionId={overview.upcomingSession.id}
                  canJoin={overview.upcomingSession.canJoin}
                />
              </>
            ) : (
              <p className="text-sm text-muted-foreground">
                No sessions have been scheduled yet. Check back soon or watch
                announcements for confirmed dates.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Challenges & Score Summary */}
        <Card className="flex flex-col">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Flag className="size-4 text-primary" />
                Challenges & ranking
              </CardTitle>
              <Link
                href="/dashboard/challenges"
                className="text-xs font-medium text-primary hover:underline"
              >
                Open challenges
              </Link>
            </div>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col justify-between gap-4">
            <div className="grid grid-cols-2 gap-4 rounded-lg border bg-muted/30 p-4">
              <div className="flex flex-col gap-1">
                <span className="text-xs text-muted-foreground">
                  Challenges solved
                </span>
                <span className="text-xl font-medium text-foreground">
                  {overview.completedChallengesCount}
                  <span className="text-sm font-normal text-muted-foreground">
                    {" "}
                    / {overview.activeChallengesCount} active
                  </span>
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-xs text-muted-foreground">
                  Your score & rank
                </span>
                <span className="text-xl font-medium text-foreground">
                  {overview.totalScore} pts
                  <span className="text-sm font-normal text-muted-foreground">
                    {overview.currentRank ? ` · #${overview.currentRank}` : ""}
                  </span>
                </span>
              </div>
            </div>

            {overview.topParticipants.length > 0 ? (
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs font-medium text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <Trophy className="size-3.5 text-[#fbbc05]" />
                    Top participants
                  </span>
                  <Link
                    href="/dashboard/leaderboard"
                    className="text-primary hover:underline"
                  >
                    Full leaderboard
                  </Link>
                </div>
                <div className="flex flex-col gap-1.5">
                  {overview.topParticipants.map((p) => (
                    <div
                      key={p.rank}
                      className="flex items-center justify-between rounded-md border px-3 py-1.5 text-xs"
                    >
                      <span className="truncate font-medium text-foreground">
                        #{p.rank} {p.fullName}
                      </span>
                      <span className="shrink-0 text-muted-foreground">
                        {p.score} pts
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>

      {/* Announcements */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Bell className="size-4 text-primary" />
              Latest announcements
            </CardTitle>
            <Link
              href="/dashboard/announcements"
              className={buttonVariants({ variant: "ghost", size: "sm" })}
            >
              View all
              <ArrowRight data-icon="inline-end" />
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          {overview.recentAnnouncements.length > 0 ? (
            <div className="flex flex-col gap-3">
              {overview.recentAnnouncements.map((item) => (
                <Link
                  key={item.id}
                  href="/dashboard/announcements"
                  className="flex flex-col justify-between gap-2 rounded-lg border p-3.5 transition-colors hover:bg-muted/50 sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-2.5">
                    {!item.isRead ? (
                      <span
                        className="size-2 shrink-0 rounded-full bg-primary"
                        aria-label="Unread"
                      />
                    ) : null}
                    <span className="text-sm font-medium text-foreground">
                      {item.title}
                    </span>
                    <Badge variant={item.isImportant ? "destructive" : "secondary"}>
                      {item.category}
                    </Badge>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {formatDateTimeIST(item.publishedAt)}
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              No announcements have been published yet.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
