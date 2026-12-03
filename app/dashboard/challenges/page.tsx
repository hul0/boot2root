import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, CheckCircle2, Flag, HelpCircle } from "lucide-react"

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
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { requireParticipant } from "@/lib/auth/rbac"
import { getChallengesForParticipant } from "@/lib/db/queries/challenges"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Challenges",
}

export default async function ChallengesPage() {
  const { participant } = await requireParticipant()
  const challenges = await getChallengesForParticipant(participant.id)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-medium tracking-tight text-foreground">
              Weekly challenges
            </h1>
            <Tooltip>
              <TooltipTrigger
                render={
                  <button
                    type="button"
                    aria-label="What is a flag?"
                    className="text-muted-foreground hover:text-foreground"
                  />
                }
              >
                <HelpCircle className="size-4" />
              </TooltipTrigger>
              <TooltipContent className="max-w-xs">
                Each challenge asks you to investigate a safe lab or artifact to
                find a hidden text string called a flag. Submit it to earn
                points.
              </TooltipContent>
            </Tooltip>
          </div>
          <p className="text-sm text-muted-foreground">
            Practice what you learned in each week&apos;s session. Incorrect
            submissions never reduce your score.
          </p>
        </div>
      </div>

      {challenges.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2">
          {challenges.map((ch) => (
            <Card key={ch.id} className="flex flex-col">
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary">Week {ch.weekNumber}</Badge>
                    <Badge variant="outline">{ch.category}</Badge>
                    <Badge variant="outline">Difficulty: {ch.difficulty}</Badge>
                  </div>
                  <Badge variant={ch.solved ? "default" : "secondary"}>
                    {ch.solved ? (
                      <>
                        <CheckCircle2 data-icon="inline-start" />
                        Solved · {ch.points} pts
                      </>
                    ) : (
                      `${ch.points} pts`
                    )}
                  </Badge>
                </div>
                <CardTitle className="pt-1 text-lg">{ch.title}</CardTitle>
                <CardDescription>{ch.shortDescription}</CardDescription>
              </CardHeader>

              <CardContent className="mt-auto">
                <Link
                  href={`/dashboard/challenges/${ch.id}`}
                  className={buttonVariants({
                    variant: ch.solved ? "outline" : "default",
                    size: "sm",
                  })}
                >
                  {ch.solved ? "Review challenge" : "Open challenge"}
                  <ArrowRight data-icon="inline-end" />
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Empty className="border bg-card">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Flag />
            </EmptyMedia>
            <EmptyTitle>No challenges published yet</EmptyTitle>
            <EmptyDescription>
              Weekly practical challenges will appear here as each module opens.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
    </div>
  )
}
