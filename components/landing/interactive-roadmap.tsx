"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, CheckCircle2, Clock } from "lucide-react"

import {
  Week2InvestigateSvg,
  Week3TestSvg,
  Week4CompeteSvg,
} from "@/components/landing/google-illustrations"
import { ThemedSpotlightCard } from "@/components/landing/themed-spotlight-card"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import type { ProgrammeWeekData } from "@/lib/content/brochure"
import { cn } from "@/lib/utils"

const WEEK_COLORS: Record<
  number,
  { spotlight: string; pill: string; accent: string }
> = {
  1: {
    spotlight: "#4285f4",
    pill: "bg-[#e8f0fe] text-[#1a73e8] dark:bg-[#1e3a5f] dark:text-[#8ab4f8]",
    accent: "text-[#1a73e8] dark:text-[#8ab4f8]",
  },
  2: {
    spotlight: "#34a853",
    pill: "bg-[#e6f4ea] text-[#1e8e3e] dark:bg-[#193b26] dark:text-[#81c995]",
    accent: "text-[#1e8e3e] dark:text-[#81c995]",
  },
  3: {
    spotlight: "#fbbc05",
    pill: "bg-[#fef7e0] text-[#b06000] dark:bg-[#3e3112] dark:text-[#fdd663]",
    accent: "text-[#b06000] dark:text-[#fdd663]",
  },
  4: {
    spotlight: "#ea4335",
    pill: "bg-[#fce8e6] text-[#d93025] dark:bg-[#421f1c] dark:text-[#f28b82]",
    accent: "text-[#d93025] dark:text-[#f28b82]",
  },
}

function WeekVisual({ weekNumber }: { weekNumber: number }) {
  if (weekNumber === 1) {
    return (
      <div className="relative aspect-video w-full overflow-hidden rounded-xl border bg-muted">
        <Image
          src="/images/week-1-understand.jpg"
          alt="Week 1: Introduction to Cybersecurity illustration"
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, 420px"
        />
      </div>
    )
  }
  if (weekNumber === 2) {
    return (
      <div className="aspect-video w-full overflow-hidden rounded-xl border">
        <Week2InvestigateSvg />
      </div>
    )
  }
  if (weekNumber === 3) {
    return (
      <div className="aspect-video w-full overflow-hidden rounded-xl border">
        <Week3TestSvg />
      </div>
    )
  }
  return (
    <div className="aspect-video w-full overflow-hidden rounded-xl border">
      <Week4CompeteSvg />
    </div>
  )
}

export function InteractiveRoadmap({
  weeks,
}: {
  weeks: ProgrammeWeekData[]
}) {
  const [selectedWeek, setSelectedWeek] = React.useState(1)
  const activeWeek =
    weeks.find((w) => w.weekNumber === selectedWeek) ?? weeks[0]

  return (
    <div className="flex flex-col gap-6">
      {/* 4-Week Overview Cards with SpotlightCard + Visuals */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {weeks.map((week) => {
          const colors = WEEK_COLORS[week.weekNumber] ?? WEEK_COLORS[1]
          const isSelected = week.weekNumber === selectedWeek
          return (
            <button
              key={week.weekNumber}
              type="button"
              onClick={() => setSelectedWeek(week.weekNumber)}
              className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-2xl"
            >
              <ThemedSpotlightCard
                spotlightColor={colors.spotlight}
                className={cn(
                  "reveal-card flex h-full flex-col gap-4 p-4 transition-colors",
                  isSelected && "ring-2 ring-primary"
                )}
              >
                <WeekVisual weekNumber={week.weekNumber} />
                <div className="flex flex-col gap-1.5">
                  <span
                    className={cn(
                      "w-fit rounded-full px-2.5 py-0.5 text-xs font-medium",
                      colors.pill
                    )}
                  >
                    Week {week.weekNumber} · {week.theme}
                  </span>
                  <h3 className="text-base font-medium text-foreground">
                    {week.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {week.description}
                  </p>
                </div>
              </ThemedSpotlightCard>
            </button>
          )
        })}
      </div>

      {/* Selected Week Deep-Dive Panel */}
      {activeWeek ? (
        <div className="reveal-card rounded-2xl border bg-background p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b pb-5 sm:flex-row sm:items-center">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <Badge variant="secondary">
                  Week {activeWeek.weekNumber} · {activeWeek.theme}
                </Badge>
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="size-3.5" />
                  {Math.round((activeWeek.durationMinutes / 60) * 10) / 10} hours
                </span>
              </div>
              <h3 className="text-xl font-medium text-foreground">
                {activeWeek.title}
              </h3>
            </div>
            <Link
              href="/programme"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              Full syllabus
              <ArrowRight data-icon="inline-end" />
            </Link>
          </div>

          <div className="grid gap-6 pt-5 md:grid-cols-2">
            <div className="flex flex-col gap-2.5">
              <h4 className="text-sm font-medium text-foreground">
                Learning objectives
              </h4>
              <ul className="flex flex-col gap-2">
                {activeWeek.learningObjectives.slice(0, 4).map((obj) => (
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

            <div className="flex flex-col justify-between gap-4">
              <div className="flex flex-col gap-2">
                <h4 className="text-sm font-medium text-foreground">
                  Practical hands-on activity
                </h4>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {activeWeek.practicalActivity}
                </p>
              </div>
              <div className="rounded-xl border bg-card px-4 py-3 text-xs text-muted-foreground">
                <span className="font-medium text-foreground">
                  Speaker profile:
                </span>{" "}
                {activeWeek.speakerProfile}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
