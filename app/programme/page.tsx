import type { Metadata } from "next"
import Link from "next/link"
import { CheckCircle2, Clock, UserCheck } from "lucide-react"

import { PublicFooter } from "@/components/layout/public-footer"
import { PublicHeader } from "@/components/layout/public-header"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { getPublicProgrammeWeeks } from "@/lib/db/queries/public"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Programme",
  description:
    "Four-week cybersecurity learning roadmap covering foundations, OSINT, web security, and bug bounty fundamentals.",
}

const STATUS_LABELS: Record<string, string> = {
  upcoming: "Upcoming",
  available: "Available",
  in_progress: "In progress",
  completed: "Completed",
  locked: "Locked",
}

export default async function ProgrammePage() {
  const weeks = await getPublicProgrammeWeeks()

  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-6">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="flex flex-col gap-2">
            <Badge variant="secondary" className="w-fit">
              Four-week learning roadmap
            </Badge>
            <h1 className="text-3xl font-medium tracking-tight text-foreground">
              Boot2Root programme curriculum
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Each week builds on the previous module with a live interactive
              session, guided sandbox activity, and weekly practical challenges.
            </p>
          </div>
          <Link
            href="/register"
            className={buttonVariants({ variant: "default" })}
          >
            Register to participate
          </Link>
        </div>

        <div className="flex flex-col gap-6">
          {weeks.map((week) => (
            <Card key={week.weekNumber}>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">
                      Week {week.weekNumber} · {week.theme}
                    </Badge>
                    <Badge variant="outline">
                      {STATUS_LABELS[week.status] ?? week.status}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Clock className="size-3.5" />
                      {Math.round((week.durationMinutes / 60) * 10) / 10} hours
                    </span>
                    <span className="flex items-center gap-1">
                      <UserCheck className="size-3.5" />
                      {week.speakerProfile}
                    </span>
                  </div>
                </div>
                <CardTitle className="pt-2 text-xl">{week.title}</CardTitle>
                <CardDescription className="text-sm leading-relaxed">
                  {week.description}
                </CardDescription>
              </CardHeader>

              <CardContent className="flex flex-col gap-6">
                <div className="grid gap-6 md:grid-cols-2">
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
                    <h2 className="text-sm font-medium text-foreground">
                      Core topics
                    </h2>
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
                </div>

                <div className="rounded-lg border bg-muted/50 p-4 text-sm">
                  <span className="font-medium text-foreground">
                    Practical activity:
                  </span>{" "}
                  <span className="text-muted-foreground">
                    {week.practicalActivity}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </main>

      <PublicFooter />
    </div>
  )
}
