import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, Clock, UserCheck } from "lucide-react"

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
import { getPublicProgrammeWeeks } from "@/lib/db/queries/public"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Learning programme",
}

const STATUS_LABELS: Record<string, string> = {
  upcoming: "Upcoming",
  available: "Available",
  in_progress: "In progress",
  completed: "Completed",
  locked: "Locked",
}

export default async function LearningProgrammePage() {
  await requireParticipant()
  const weeks = await getPublicProgrammeWeeks()

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-medium tracking-tight text-foreground">
          Learning programme
        </h1>
        <p className="text-sm text-muted-foreground">
          Follow the four-week Boot2Root roadmap. Open any week to view
          objectives, resources, session links, and weekly challenges.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {weeks.map((week) => (
          <Card key={week.weekNumber} className="flex flex-col">
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <Badge variant="secondary">
                  Week {week.weekNumber} · {week.theme}
                </Badge>
                <Badge variant="outline">
                  {STATUS_LABELS[week.status] ?? week.status}
                </Badge>
              </div>
              <CardTitle className="pt-1 text-xl">{week.title}</CardTitle>
              <CardDescription>{week.description}</CardDescription>
            </CardHeader>

            <CardContent className="mt-auto flex flex-col gap-4">
              <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Clock className="size-3.5" />
                  {Math.round((week.durationMinutes / 60) * 10) / 10} hours
                </span>
                <span className="flex items-center gap-1.5">
                  <UserCheck className="size-3.5" />
                  {week.speakerProfile}
                </span>
              </div>

              <Link
                href={`/dashboard/learning/${week.weekNumber}`}
                className={buttonVariants({ variant: "default", size: "sm" })}
              >
                Open Week {week.weekNumber}
                <ArrowRight data-icon="inline-end" />
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
