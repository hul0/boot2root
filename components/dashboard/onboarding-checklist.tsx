"use client"

import * as React from "react"
import Link from "next/link"
import { CheckCircle2, Circle, HelpCircle } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { apiFetch } from "@/lib/client/api"

const ONBOARDING_STEPS = [
  {
    key: "welcome",
    title: "Understand how Boot2Root works",
    description:
      "Four weekly online sessions paired with guided hands-on sandbox exercises and a final Mini CTF.",
    href: "/programme",
    cta: "Read overview",
  },
  {
    key: "programme",
    title: "Explore the four-week learning modules",
    description:
      "Review Week 1 to Week 4 objectives, topics, and learning resources at your own pace.",
    href: "/dashboard/learning",
    cta: "Open learning",
  },
  {
    key: "sessions",
    title: "Check your session schedule",
    description:
      "All session times are listed in IST (Asia/Kolkata). Authorized webinar links unlock here when sessions open.",
    href: "/dashboard/sessions",
    cta: "View sessions",
  },
  {
    key: "challenges",
    title: "Try a beginner weekly challenge",
    description:
      "Solve practical tasks to find a flag string and submit it to earn points on the leaderboard.",
    href: "/dashboard/challenges",
    cta: "View challenges",
  },
] as const

export function OnboardingChecklist({
  initialChecklist,
  initialCompleted,
}: {
  initialChecklist: Record<string, boolean>
  initialCompleted: boolean
}) {
  const [checklist, setChecklist] =
    React.useState<Record<string, boolean>>(initialChecklist)
  const [dismissed, setDismissed] = React.useState(initialCompleted)

  const completedCount = ONBOARDING_STEPS.filter((s) => checklist[s.key]).length
  const percent = Math.round((completedCount / ONBOARDING_STEPS.length) * 100)

  async function toggleItem(key: string) {
    const next = { ...checklist, [key]: !checklist[key] }
    setChecklist(next)
    await apiFetch("/api/participants/profile", {
      method: "PATCH",
      body: JSON.stringify({ onboardingChecklist: next }),
    })
  }

  async function handleDismiss() {
    setDismissed(true)
    await apiFetch("/api/participants/profile", {
      method: "PATCH",
      body: JSON.stringify({ onboardingCompleted: true }),
    })
  }

  if (dismissed) {
    return (
      <div className="flex items-center justify-between rounded-xl border bg-card px-4 py-3 text-sm">
        <span className="flex items-center gap-2 text-muted-foreground">
          <HelpCircle className="size-4 text-primary" />
          Need a refresher on how Boot2Root works?
        </span>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setDismissed(false)}
        >
          Show onboarding guide
        </Button>
      </div>
    )
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="text-lg">Getting started with Boot2Root</CardTitle>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleDismiss}
          >
            Hide guide
          </Button>
        </div>
        <CardDescription>
          New to cybersecurity? Follow this quick checklist to get oriented. You
          can reopen it anytime from your dashboard or profile.
        </CardDescription>
        <div className="flex items-center gap-3 pt-2">
          <Progress value={percent} className="flex-1" />
          <span className="text-xs font-medium text-muted-foreground">
            {completedCount} of {ONBOARDING_STEPS.length}
          </span>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {ONBOARDING_STEPS.map((step) => {
          const done = Boolean(checklist[step.key])
          return (
            <div
              key={step.key}
              className="flex flex-col justify-between gap-3 rounded-lg border p-3.5 sm:flex-row sm:items-center"
            >
              <button
                type="button"
                onClick={() => toggleItem(step.key)}
                className="flex items-start gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {done ? (
                  <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-[#34a853]" />
                ) : (
                  <Circle className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
                )}
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm font-medium text-foreground">
                    {step.title}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {step.description}
                  </span>
                </div>
              </button>
              <Link
                href={step.href}
                className="shrink-0 text-xs font-medium text-primary hover:underline"
              >
                {step.cta}
              </Link>
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}
