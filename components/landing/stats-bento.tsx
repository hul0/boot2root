"use client"

import { Calendar, Compass, Flag, ShieldCheck } from "lucide-react"

import CountUp from "@/components/CountUp"
import { ThemedSpotlightCard } from "@/components/landing/themed-spotlight-card"

export function StatsBento({
  miniCtfHours,
}: {
  miniCtfHours: number
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <ThemedSpotlightCard
        spotlightColor="#4285f4"
        className="reveal-card flex flex-col gap-3"
      >
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-muted-foreground">
            Programme duration
          </span>
          <span className="flex size-9 items-center justify-center rounded-xl bg-[#e8f0fe] text-[#1a73e8] dark:bg-[#1e3a5f] dark:text-[#8ab4f8]">
            <Calendar className="size-4" />
          </span>
        </div>
        <div className="flex items-baseline gap-1.5">
          <CountUp
            to={4}
            duration={1.1}
            className="text-3xl font-medium tracking-tight text-foreground"
          />
          <span className="text-sm font-medium text-muted-foreground">
            weeks
          </span>
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground">
          One live interactive online session each week, from fundamentals to
          applied security.
        </p>
      </ThemedSpotlightCard>

      <ThemedSpotlightCard
        spotlightColor="#34a853"
        className="reveal-card flex flex-col gap-3"
      >
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-muted-foreground">
            Weekly session
          </span>
          <span className="flex size-9 items-center justify-center rounded-xl bg-[#e6f4ea] text-[#1e8e3e] dark:bg-[#193b26] dark:text-[#81c995]">
            <Compass className="size-4" />
          </span>
        </div>
        <div className="flex items-baseline gap-1.5">
          <CountUp
            to={120}
            duration={1.3}
            className="text-3xl font-medium tracking-tight text-foreground"
          />
          <span className="text-sm font-medium text-muted-foreground">
            minutes
          </span>
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Structured mix of core concepts, live tool demos, and guided sandbox
          labs.
        </p>
      </ThemedSpotlightCard>

      <ThemedSpotlightCard
        spotlightColor="#fbbc05"
        className="reveal-card flex flex-col gap-3"
      >
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-muted-foreground">
            Capstone Mini CTF
          </span>
          <span className="flex size-9 items-center justify-center rounded-xl bg-[#fef7e0] text-[#b06000] dark:bg-[#3e3112] dark:text-[#fdd663]">
            <Flag className="size-4" />
          </span>
        </div>
        <div className="flex items-baseline gap-1.5">
          <CountUp
            to={miniCtfHours}
            duration={1.2}
            className="text-3xl font-medium tracking-tight text-foreground"
          />
          <span className="text-sm font-medium text-muted-foreground">
            hours online
          </span>
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Individual Jeopardy-style CTF on CTFd across recon, web security, and
          forensics.
        </p>
      </ThemedSpotlightCard>

      <ThemedSpotlightCard
        spotlightColor="#ea4335"
        className="reveal-card flex flex-col gap-3"
      >
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-muted-foreground">
            Registration fee
          </span>
          <span className="flex size-9 items-center justify-center rounded-xl bg-[#fce8e6] text-[#d93025] dark:bg-[#421f1c] dark:text-[#f28b82]">
            <ShieldCheck className="size-4" />
          </span>
        </div>
        <div className="flex items-baseline gap-1.5">
          <span className="text-3xl font-medium tracking-tight text-foreground">
            Free
          </span>
        </div>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Open to undergraduate students from all colleges and disciplines. No
          prior experience needed.
        </p>
      </ThemedSpotlightCard>
    </div>
  )
}
