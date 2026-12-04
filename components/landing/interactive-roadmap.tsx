"use client"

import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

import {
  Week2InvestigateSvg,
  Week3TestSvg,
  Week4CompeteSvg,
} from "@/components/landing/google-illustrations"
import { ThemedSpotlightCard } from "@/components/landing/themed-spotlight-card"
import type { ProgrammeWeekData } from "@/lib/content/brochure"
import { cn } from "@/lib/utils"

const WEEK_COLORS: Record<number, { spotlight: string; pill: string }> = {
  1: {
    spotlight: "#4285f4",
    pill: "bg-[#e8f0fe] text-[#1a73e8] dark:bg-[#1e3a5f] dark:text-[#8ab4f8]",
  },
  2: {
    spotlight: "#34a853",
    pill: "bg-[#e6f4ea] text-[#1e8e3e] dark:bg-[#193b26] dark:text-[#81c995]",
  },
  3: {
    spotlight: "#fbbc05",
    pill: "bg-[#fef7e0] text-[#b06000] dark:bg-[#3e3112] dark:text-[#fdd663]",
  },
  4: {
    spotlight: "#ea4335",
    pill: "bg-[#fce8e6] text-[#d93025] dark:bg-[#421f1c] dark:text-[#f28b82]",
  },
}

const SHORT_WEEK_SUMMARIES: Record<number, string> = {
  1: "Security domains, threat landscapes, Linux basics, and ethics.",
  2: "Passive OSINT, DNS/WHOIS analysis, and scoped active recon.",
  3: "HTTP mechanics, OWASP Top 10, SQLi, XSS, and Burp Suite.",
  4: "Bug bounty workflows, responsible disclosure, and Mini CTF.",
}

function WeekVisual({ weekNumber }: { weekNumber: number }) {
  if (weekNumber === 1) {
    return (
      <div className="relative aspect-video w-full overflow-hidden rounded-xl border bg-muted">
        <Image
          src="/images/week-1-understand.jpg"
          alt="Week 1: Introduction to Cybersecurity"
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, 320px"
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
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {weeks.map((week) => {
        const colors = WEEK_COLORS[week.weekNumber] ?? WEEK_COLORS[1]
        return (
          <Link
            key={week.weekNumber}
            href={`/programme#week-${week.weekNumber}`}
            className="group rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ThemedSpotlightCard
              spotlightColor={colors.spotlight}
              className="reveal-card flex h-full flex-col gap-4 p-4 transition-transform duration-200 group-hover:-translate-y-0.5"
            >
              <WeekVisual weekNumber={week.weekNumber} />
              <div className="flex flex-1 flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span
                    className={cn(
                      "w-fit rounded-full px-2.5 py-0.5 text-xs font-medium",
                      colors.pill
                    )}
                  >
                    Week {week.weekNumber} · {week.theme}
                  </span>
                  <ArrowUpRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
                <h3 className="text-base font-medium text-foreground">
                  {week.title}
                </h3>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {SHORT_WEEK_SUMMARIES[week.weekNumber] ?? week.description}
                </p>
              </div>
            </ThemedSpotlightCard>
          </Link>
        )
      })}
    </div>
  )
}
