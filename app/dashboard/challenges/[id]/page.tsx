import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  HelpCircle,
  Lightbulb,
} from "lucide-react"
import { z } from "zod"

import { FlagSubmitForm } from "@/components/challenges/flag-submit-form"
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
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { requireParticipant } from "@/lib/auth/rbac"
import { getChallengeDetailForParticipant } from "@/lib/db/queries/challenges"
import { sanitizeExternalUrl } from "@/lib/security/url"
import { formatDateTimeIST } from "@/lib/time"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Challenge detail",
}

const uuidSchema = z.string().uuid()

export default async function ChallengeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { participant } = await requireParticipant()
  const { id } = await params
  if (!uuidSchema.safeParse(id).success) {
    notFound()
  }

  const challenge = await getChallengeDetailForParticipant(id, participant.id)
  if (!challenge) {
    notFound()
  }

  const safeExternalUrl = sanitizeExternalUrl(challenge.externalUrl)

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href="/dashboard/challenges"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          Back to challenges
        </Link>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary">Week {challenge.weekNumber}</Badge>
              <Badge variant="outline">{challenge.category}</Badge>
              <Badge variant="outline">
                Difficulty: {challenge.difficulty}
              </Badge>
            </div>
            <Badge variant={challenge.solved ? "default" : "secondary"}>
              {challenge.points} points
            </Badge>
          </div>
          <CardTitle className="pt-1 text-2xl">{challenge.title}</CardTitle>
          <CardDescription>{challenge.shortDescription}</CardDescription>
          {challenge.deadlineAt ? (
            <p className="text-xs text-muted-foreground">
              Submission deadline: {formatDateTimeIST(challenge.deadlineAt)}
            </p>
          ) : null}
        </CardHeader>

        <CardContent className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <h2 className="text-sm font-medium text-foreground">
              Instructions
            </h2>
            <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
              {challenge.instructions}
            </p>
          </div>

          {challenge.learningObjectives.length > 0 ? (
            <div className="flex flex-col gap-2">
              <h2 className="text-sm font-medium text-foreground">
                Learning objectives
              </h2>
              <ul className="flex flex-col gap-1.5">
                {challenge.learningObjectives.map((obj) => (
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
          ) : null}

          {safeExternalUrl ? (
            <div>
              <a
                href={safeExternalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                <ExternalLink data-icon="inline-start" />
                Open lab or attachment
              </a>
            </div>
          ) : null}

          {challenge.hints.length > 0 ? (
            <div className="flex flex-col gap-2">
              <h2 className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                <Lightbulb className="size-4 text-[#fbbc05]" />
                Hints
              </h2>
              <Accordion className="rounded-lg border px-4">
                {challenge.hints.map((hint, idx) => (
                  <AccordionItem key={hint.id} value={`hint-${idx}`}>
                    <AccordionTrigger className="text-sm">
                      {hint.title}
                    </AccordionTrigger>
                    <AccordionContent className="text-sm text-muted-foreground">
                      {hint.content}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          ) : null}

          <div className="rounded-xl border bg-muted/30 p-4">
            <div className="mb-3 flex items-center gap-1.5 text-xs text-muted-foreground">
              <Tooltip>
                <TooltipTrigger
                  render={
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 font-medium text-foreground hover:underline"
                    />
                  }
                >
                  <HelpCircle className="size-3.5 text-primary" />
                  How flag submission works
                </TooltipTrigger>
                <TooltipContent className="max-w-xs">
                  A flag is a short verification string hidden inside the
                  challenge lab. Paste it exactly as found.
                </TooltipContent>
              </Tooltip>
            </div>

            <FlagSubmitForm
              challengeId={challenge.id}
              alreadySolved={challenge.solved}
              attemptsUsed={challenge.attemptsUsed}
              maxAttempts={challenge.maxAttempts}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
