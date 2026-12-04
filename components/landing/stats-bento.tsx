"use client"

import Link from "next/link"
import {
  ArrowRight,
  Calendar,
  Compass,
  Flag,
  ShieldCheck,
  Sparkles,
} from "lucide-react"

import CountUp from "@/components/CountUp"
import { GoogleAccentBar } from "@/components/landing/google-accent-bar"
import { ThemedSpotlightCard } from "@/components/landing/themed-spotlight-card"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"

const QUICK_TAGS = [
  "All undergraduates",
  "No prior experience",
  "Safe sandbox labs",
  "Free entry",
] as const

export function StatsBento({ miniCtfHours }: { miniCtfHours: number }) {
  return (
    <div className="grid gap-4 lg:grid-cols-12">
      {/* Featured Asymmetric Bento Card */}
      <ThemedSpotlightCard
        spotlightColor="#4285f4"
        className="reveal-card relative flex flex-col justify-between gap-5 overflow-hidden p-0 transition-transform duration-200 hover:-translate-y-0.5 lg:col-span-5"
      >
        <GoogleAccentBar className="rounded-none" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 top-6 h-32 w-32 opacity-30"
          style={{
            backgroundImage:
              "radial-gradient(var(--border) 1.5px, transparent 1.5px)",
            backgroundSize: "14px 14px",
          }}
        />

        <div className="flex flex-col gap-4 px-6 pb-6 pt-2">
          <Badge variant="secondary" className="w-fit gap-1.5">
            <Sparkles className="size-3.5 text-[#4285f4]" />
            Beginner-friendly
          </Badge>

          <div className="flex flex-col gap-1.5">
            <h3 className="text-xl font-medium tracking-tight text-foreground sm:text-2xl">
              Built for first-time learners
            </h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Start with core concepts and progress to guided labs and a live
              Mini CTF.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {QUICK_TAGS.map((tag) => (
              <Badge key={tag} variant="outline" className="font-normal">
                {tag}
              </Badge>
            ))}
          </div>

          <div className="pt-1">
            <Link
              href="/register"
              className={buttonVariants({ variant: "default", size: "sm" })}
            >
              Join for free
              <ArrowRight data-icon="inline-end" />
            </Link>
          </div>
        </div>
      </ThemedSpotlightCard>

      {/* 4 Compact Metric Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
        <ThemedSpotlightCard
          spotlightColor="#4285f4"
          className="reveal-card flex flex-col justify-between gap-2 overflow-hidden p-0 transition-transform duration-200 hover:-translate-y-0.5"
        >
          <div className="h-1 w-full bg-[#4285f4]" aria-hidden="true" />
          <div className="flex flex-col gap-2 px-5 pb-5 pt-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-muted-foreground">
                Duration
              </span>
              <span className="flex size-8 items-center justify-center rounded-xl bg-[#e8f0fe] text-[#1a73e8] dark:bg-[#1e3a5f] dark:text-[#8ab4f8]">
                <Calendar className="size-4" />
              </span>
            </div>
            <div className="flex items-baseline gap-1.5">
              <CountUp
                to={4}
                duration={1.1}
                className="text-3xl font-medium tracking-tight text-foreground"
              />
              <span className="text-sm text-muted-foreground">weeks</span>
            </div>
            <p className="text-xs text-muted-foreground">
              One online session per week
            </p>
          </div>
        </ThemedSpotlightCard>

        <ThemedSpotlightCard
          spotlightColor="#34a853"
          className="reveal-card flex flex-col justify-between gap-2 overflow-hidden p-0 transition-transform duration-200 hover:-translate-y-0.5"
        >
          <div className="h-1 w-full bg-[#34a853]" aria-hidden="true" />
          <div className="flex flex-col gap-2 px-5 pb-5 pt-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-muted-foreground">
                Session length
              </span>
              <span className="flex size-8 items-center justify-center rounded-xl bg-[#e6f4ea] text-[#1e8e3e] dark:bg-[#193b26] dark:text-[#81c995]">
                <Compass className="size-4" />
              </span>
            </div>
            <div className="flex items-baseline gap-1.5">
              <CountUp
                to={120}
                duration={1.3}
                className="text-3xl font-medium tracking-tight text-foreground"
              />
              <span className="text-sm text-muted-foreground">minutes</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Theory, demos, and guided labs
            </p>
          </div>
        </ThemedSpotlightCard>

        <ThemedSpotlightCard
          spotlightColor="#fbbc05"
          className="reveal-card flex flex-col justify-between gap-2 overflow-hidden p-0 transition-transform duration-200 hover:-translate-y-0.5"
        >
          <div className="h-1 w-full bg-[#fbbc05]" aria-hidden="true" />
          <div className="flex flex-col gap-2 px-5 pb-5 pt-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-muted-foreground">
                Mini CTF
              </span>
              <span className="flex size-8 items-center justify-center rounded-xl bg-[#fef7e0] text-[#b06000] dark:bg-[#3e3112] dark:text-[#fdd663]">
                <Flag className="size-4" />
              </span>
            </div>
            <div className="flex items-baseline gap-1.5">
              <CountUp
                to={miniCtfHours}
                duration={1.2}
                className="text-3xl font-medium tracking-tight text-foreground"
              />
              <span className="text-sm text-muted-foreground">hours</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Individual Jeopardy CTF on CTFd
            </p>
          </div>
        </ThemedSpotlightCard>

        <ThemedSpotlightCard
          spotlightColor="#ea4335"
          className="reveal-card flex flex-col justify-between gap-2 overflow-hidden p-0 transition-transform duration-200 hover:-translate-y-0.5"
        >
          <div className="h-1 w-full bg-[#ea4335]" aria-hidden="true" />
          <div className="flex flex-col gap-2 px-5 pb-5 pt-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-muted-foreground">
                Registration
              </span>
              <span className="flex size-8 items-center justify-center rounded-xl bg-[#fce8e6] text-[#d93025] dark:bg-[#421f1c] dark:text-[#f28b82]">
                <ShieldCheck className="size-4" />
              </span>
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-3xl font-medium tracking-tight text-foreground">
                Free
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              Open to all college students
            </p>
          </div>
        </ThemedSpotlightCard>
      </div>
    </div>
  )
}
