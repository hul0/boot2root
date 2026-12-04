import type { Metadata } from "next"
import Link from "next/link"
import { CheckCircle2, Clock, Layers, UserCheck } from "lucide-react"

import { PublicFooter } from "@/components/layout/public-footer"
import { PublicHeader } from "@/components/layout/public-header"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { SESSION_BREAKDOWN } from "@/lib/content/brochure"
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

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 sm:px-6">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="flex flex-col gap-2">
            <Badge variant="secondary" className="w-fit">
              Four-week roadmap
            </Badge>
            <h1 className="text-3xl font-medium tracking-tight text-foreground">
              Programme curriculum
            </h1>
            <p className="max-w-xl text-sm text-muted-foreground sm:text-base">
              Weekly online sessions paired with guided sandbox activities and
              practical challenges.
            </p>
          </div>
          <Link
            href="/register"
            className={buttonVariants({ variant: "default" })}
          >
            Register for free
          </Link>
        </div>

        <div className="flex flex-col gap-5">
          {weeks.map((week) => (
            <Card
              key={week.weekNumber}
              id={`week-${week.weekNumber}`}
              className="scroll-mt-24"
            >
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
                <CardDescription>{week.description}</CardDescription>
              </CardHeader>

              <CardContent className="flex flex-col gap-4">
                <div className="rounded-lg border bg-muted/40 p-3.5 text-sm">
                  <span className="font-medium text-foreground">
                    Practical activity:
                  </span>{" "}
                  <span className="text-muted-foreground">
                    {week.practicalActivity}
                  </span>
                </div>

                <Accordion className="rounded-lg border px-4">
                  <AccordionItem value="objectives">
                    <AccordionTrigger className="text-sm font-medium">
                      Learning objectives ({week.learningObjectives.length})
                    </AccordionTrigger>
                    <AccordionContent>
                      <ul className="flex flex-col gap-2 pt-1">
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
                    </AccordionContent>
                  </AccordionItem>

                  <AccordionItem value="topics">
                    <AccordionTrigger className="text-sm font-medium">
                      Core topics ({week.topics.length})
                    </AccordionTrigger>
                    <AccordionContent>
                      <ul className="flex flex-col gap-2 pt-1">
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
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Standard 2-Hour Session Format (Collapsible) */}
        <div className="mt-8">
          <Accordion className="rounded-xl border bg-card px-6">
            <AccordionItem value="session-breakdown">
              <AccordionTrigger className="text-base font-medium">
                <span className="flex items-center gap-2">
                  <Layers className="size-4 text-primary" />
                  Standard 2-hour session breakdown
                </span>
              </AccordionTrigger>
              <AccordionContent>
                <div className="flex flex-col gap-2.5 pt-2">
                  {SESSION_BREAKDOWN.map((seg) => (
                    <div
                      key={seg.segment}
                      className="flex items-start justify-between gap-4 border-b pb-2.5 last:border-b-0 last:pb-0"
                    >
                      <div className="flex flex-col gap-0.5">
                        <span className="text-sm font-medium text-foreground">
                          {seg.segment}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {seg.description}
                        </span>
                      </div>
                      <Badge variant="secondary" className="shrink-0">
                        {seg.duration}
                      </Badge>
                    </div>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </main>

      <PublicFooter />
    </div>
  )
}
