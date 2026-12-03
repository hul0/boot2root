import type { Metadata } from "next"

import { ScoreAdjustForm } from "@/components/admin/score-adjust-form"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { isAdmin, requireOrganizer } from "@/lib/auth/rbac"
import { getLeaderboard } from "@/lib/db/queries/leaderboard"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Leaderboard | Admin",
}

export default async function AdminLeaderboardPage() {
  const ctx = await requireOrganizer()
  const entries = await getLeaderboard()

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-medium tracking-tight text-foreground">
          Leaderboard management
        </h1>
        <p className="text-sm text-muted-foreground">
          Review live standings and perform audited score corrections.
        </p>
      </div>

      {isAdmin(ctx) ? (
        <ScoreAdjustForm
          participants={entries.map((e) => ({
            id: e.participantId,
            fullName: e.fullName,
            totalScore: e.totalScore,
          }))}
        />
      ) : (
        <Alert>
          <AlertDescription>
            Only Administrators can perform manual score adjustments.
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Current standings</CardTitle>
        </CardHeader>
        <CardContent>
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
                {entries.map((e) => (
                  <TableRow key={e.participantId}>
                    <TableCell>#{e.rank}</TableCell>
                    <TableCell className="font-medium">{e.fullName}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {e.college}
                    </TableCell>
                    <TableCell className="text-right">
                      {e.challengesCompleted}
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {e.totalScore}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
