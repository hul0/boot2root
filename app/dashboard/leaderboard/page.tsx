import type { Metadata } from "next"
import { ExternalLink, Trophy } from "lucide-react"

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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { requireParticipant } from "@/lib/auth/rbac"
import { getLeaderboard, type LeaderboardEntry } from "@/lib/db/queries/leaderboard"
import { getMiniCtfStatus } from "@/lib/integrations/ctfd"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Leaderboard",
}

function LeaderboardTable({
  entries,
  currentParticipantId,
}: {
  entries: LeaderboardEntry[]
  currentParticipantId: string
}) {
  if (entries.length === 0) {
    return (
      <p className="py-6 text-sm text-muted-foreground">
        No scores recorded yet for this view.
      </p>
    )
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-16">Rank</TableHead>
            <TableHead>Participant</TableHead>
            <TableHead>College</TableHead>
            <TableHead className="text-right">Solved</TableHead>
            <TableHead className="text-right">Score</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {entries.map((entry) => {
            const isSelf = entry.participantId === currentParticipantId
            return (
              <TableRow
                key={entry.participantId}
                className={isSelf ? "bg-accent/40 font-medium" : undefined}
              >
                <TableCell>#{entry.rank}</TableCell>
                <TableCell>
                  {entry.fullName}
                  {isSelf ? (
                    <Badge variant="secondary" className="ml-2">
                      You
                    </Badge>
                  ) : null}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {entry.college}
                </TableCell>
                <TableCell className="text-right">
                  {entry.challengesCompleted}
                </TableCell>
                <TableCell className="text-right font-medium">
                  {entry.totalScore}
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}

export default async function LeaderboardPage() {
  const { participant } = await requireParticipant()

  const [overall, w1, w2, w3, w4, ctf] = await Promise.all([
    getLeaderboard(),
    getLeaderboard(1),
    getLeaderboard(2),
    getLeaderboard(3),
    getLeaderboard(4),
    getMiniCtfStatus(),
  ])

  const selfEntry = overall.find((e) => e.participantId === participant.id)
  const topThree = overall.slice(0, 3)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-medium tracking-tight text-foreground">
            Leaderboard
          </h1>
          <p className="text-sm text-muted-foreground">
            Tie-breaking policy: participants with equal points are ranked by
            who achieved their score earliest.
          </p>
        </div>
        {selfEntry ? (
          <Badge variant="secondary" className="w-fit text-sm">
            Your rank: #{selfEntry.rank} · {selfEntry.totalScore} pts
          </Badge>
        ) : null}
      </div>

      {/* Restrained Top-3 Podium */}
      {topThree.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-3">
          {topThree.map((item) => (
            <Card key={item.participantId}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <Badge variant={item.rank === 1 ? "default" : "secondary"}>
                    Rank #{item.rank}
                  </Badge>
                  <Trophy className="size-4 text-[#fbbc05]" />
                </div>
                <CardTitle className="pt-1 text-lg">{item.fullName}</CardTitle>
                <CardDescription className="truncate">
                  {item.college}
                </CardDescription>
              </CardHeader>
              <CardContent className="text-sm font-medium text-foreground">
                {item.totalScore} points · {item.challengesCompleted} solved
              </CardContent>
            </Card>
          ))}
        </div>
      ) : null}

      <Card>
        <CardContent className="pt-6">
          <Tabs defaultValue="overall">
            <TabsList className="mb-4 flex-wrap">
              <TabsTrigger value="overall">Overall</TabsTrigger>
              <TabsTrigger value="w1">Week 1</TabsTrigger>
              <TabsTrigger value="w2">Week 2</TabsTrigger>
              <TabsTrigger value="w3">Week 3</TabsTrigger>
              <TabsTrigger value="w4">Week 4</TabsTrigger>
              <TabsTrigger value="ctf">Final Mini CTF</TabsTrigger>
            </TabsList>

            <TabsContent value="overall">
              <LeaderboardTable
                entries={overall}
                currentParticipantId={participant.id}
              />
            </TabsContent>
            <TabsContent value="w1">
              <LeaderboardTable
                entries={w1}
                currentParticipantId={participant.id}
              />
            </TabsContent>
            <TabsContent value="w2">
              <LeaderboardTable
                entries={w2}
                currentParticipantId={participant.id}
              />
            </TabsContent>
            <TabsContent value="w3">
              <LeaderboardTable
                entries={w3}
                currentParticipantId={participant.id}
              />
            </TabsContent>
            <TabsContent value="w4">
              <LeaderboardTable
                entries={w4}
                currentParticipantId={participant.id}
              />
            </TabsContent>

            <TabsContent value="ctf">
              {ctf.mode === "live" ? (
                <div className="flex flex-col gap-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm text-muted-foreground">
                      Synchronized from CTFd ({ctf.durationHours}-hour window)
                    </span>
                    {ctf.ctfdUrl ? (
                      <a
                        href={ctf.ctfdUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={buttonVariants({
                          variant: "outline",
                          size: "sm",
                        })}
                      >
                        Open CTFd platform
                        <ExternalLink data-icon="inline-end" />
                      </a>
                    ) : null}
                  </div>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-16">Rank</TableHead>
                        <TableHead>Participant</TableHead>
                        <TableHead className="text-right">Score</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {ctf.entries.map((row) => (
                        <TableRow key={`${row.rank}-${row.name}`}>
                          <TableCell>#{row.rank}</TableCell>
                          <TableCell>{row.name}</TableCell>
                          <TableCell className="text-right font-medium">
                            {row.score}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : ctf.mode === "link_fallback" && ctf.ctfdUrl ? (
                <div className="flex flex-col items-start gap-3 py-4">
                  <p className="text-sm text-muted-foreground">
                    The {ctf.durationHours}-hour Individual Mini CTF scoreboard
                    is hosted directly on the official CTFd platform.
                  </p>
                  <a
                    href={ctf.ctfdUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonVariants({ variant: "default", size: "sm" })}
                  >
                    View official CTFd scoreboard
                    <ExternalLink data-icon="inline-end" />
                  </a>
                </div>
              ) : (
                <p className="py-4 text-sm text-muted-foreground">
                  The Final Mini CTF ({ctf.durationHours} hours, online on CTFd)
                  details and scoreboard link will be published by organizers
                  ahead of Week 4.
                </p>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
