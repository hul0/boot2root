"use client"

import Link from "next/link"
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Compass,
  Flag,
  GraduationCap,
  ShieldCheck,
  Sparkles,
} from "lucide-react"

import CountUp from "@/components/CountUp"
import { GoogleAccentBar } from "@/components/landing/google-accent-bar"
import { ThemedSpotlightCard } from "@/components/landing/themed-spotlight-card"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"

const LEARNER_HIGHLIGHTS = [
  "Open to all undergraduate colleges and disciplines",
  "Basic computer literacy is the only prerequisite",
  "Isolated sandbox labs with ethical guidelines",
  "Guided weekly challenges and live scoreboard",
] as const

export function StatsBento({ miniCtfHours }: { miniCtfHours: number }) {
  return (
    <div className="grid gap-4 lg:grid-cols-12">
      {/* Featured Asymmetric Bento Card */}
      <ThemedSpotlightCard
        spotlightColor="#4285f4"
        className="reveal-card relative flex flex-col justify-between gap-6 overflow-hidden p-0 transition-transform duration-200 hover:-translate-y-0.5 lg:col-span-6"
      >
        <GoogleAccentBar className="rounded-none" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-6 h-36 w-36 opacity-35"
          style={{
            backgroundImage:
              "radial-gradient(var(--border) 1.5px, transparent 1.5px)",
            backgroundSize: "14px 14px",
          }}
        />

        <div className="flex flex-col gap-5 px-6 pb-6 pt-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className="gap-1.5">
              <Sparkles className="size-3.5 text-[#4285f4]" />
              Beginner-friendly pathway
            </Badge>
            <Badge variant="outline" className="gap-1.5">
              <GraduationCap className="size-3.5 text-[#34a853]" />
              Undergraduates
            </Badge>
          </div>

          <div className="flex flex-col gap-2">
            <h3 className="text-xl font-medium tracking-tight text-foreground sm:text-2xl">
              Built for first-time learners
            </h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Every module starts from plain-English fundamentals before moving
              into guided reconnaissance, web application testing, and friendly
              competition.
            </p>
          </div>

          <ul className="grid gap-2.5 sm:grid-cols-2">
            {LEARNER_HIGHLIGHTS.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2 rounded-xl border bg-background/80 p-3 text-xs leading-relaxed text-foreground"
              >
                <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-[#34a853]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/register"
              className={buttonVariants({ variant: "default", size: "sm" })}
            >
              Join for free
              <ArrowRight data-icon="inline-end" />
            </Link>
            <Link
              href="/about"
              className={buttonVariants({ variant: "ghost", size: "sm" })}
            >
              Read programme objectives
            </Link>
          </div>
        </div>
      </ThemedSpotlightCard>

      {/* 4 Metric Spotlight Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6">
        <ThemedSpotlightCard
          spotlightColor="#4285f4"
          className="reveal-card flex flex-col justify-between gap-3 overflow-hidden p-0 transition-transform duration-200 hover:-translate-y-0.5"
        >
          <div className="h-1 w-full bg-[#4285f4]" aria-hidden="true" />
          <div className="flex flex-col gap-3 px-5 pb-5 pt-2">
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
              One live interactive online session each week, from fundamentals
              to applied security.
            </p>
          </div>
        </ThemedSpotlightCard>

        <ThemedSpotlightCard
          spotlightColor="#34a853"
          className="reveal-card flex flex-col justify-between gap-3 overflow-hidden p-0 transition-transform duration-200 hover:-translate-y-0.5"
        >
          <div className="h-1 w-full bg-[#34a853]" aria-hidden="true" />
          <div className="flex flex-col gap-3 px-5 pb-5 pt-2">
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
              Structured mix of core concepts, live tool demos, and guided
              sandbox labs.
            </p>
          </div>
        </ThemedSpotlightCard>

        <ThemedSpotlightCard
          spotlightColor="#fbbc05"
          className="reveal-card flex flex-col justify-between gap-3 overflow-hidden p-0 transition-transform duration-200 hover:-translate-y-0.5"
        >
          <div className="h-1 w-full bg-[#fbbc05]" aria-hidden="true" />
          <div className="flex flex-col gap-3 px-5 pb-5 pt-2">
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
              Individual Jeopardy-style CTF on CTFd across recon, web security,
              and forensics.
            </p>
          </div>
        </ThemedSpotlightCard>

        <ThemedSpotlightCard
          spotlightColor="#ea4335"
          className="reveal-card flex flex-col justify-between gap-3 overflow-hidden p-0 transition-transform duration-200 hover:-translate-y-0.5"
        >
          <div className="h-1 w-full bg-[#ea4335]" aria-hidden="true" />
          <div className="flex flex-col gap-3 px-5 pb-5 pt-2">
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
              Zero registration cost for all enrolled students. No prior
              cybersecurity experience needed.
            </p>
          </div>
        </ThemedSpotlightCard>
      </div>
    </div>
  )
}
