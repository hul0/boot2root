import type { Metadata } from "next"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { requireOrganizer } from "@/lib/auth/rbac"
import { query } from "@/lib/db/pool"
import { formatDateTimeIST } from "@/lib/time"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Submissions | Admin",
}

export default async function AdminSubmissionsPage() {
  await requireOrganizer()

  const res = await query<{
    id: string
    participant_name: string
    challenge_title: string
    week_number: number
    is_correct: boolean
    submitted_at: Date
  }>(
    `
    SELECT
      cs.id,
      p.full_name AS participant_name,
      c.title AS challenge_title,
      c.week_number,
      cs.is_correct,
      cs.submitted_at
    FROM challenge_submissions cs
    JOIN participants p ON p.id = cs.participant_id
    JOIN challenges c ON c.id = cs.challenge_id
    ORDER BY cs.submitted_at DESC
    LIMIT 100
    `
  )

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-medium tracking-tight text-foreground">
          Challenge submissions
        </h1>
        <p className="text-sm text-muted-foreground">
          Latest 100 flag verification attempts across all challenges.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Submission log</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Participant</TableHead>
                  <TableHead>Challenge</TableHead>
                  <TableHead>Week</TableHead>
                  <TableHead>Result</TableHead>
                  <TableHead className="text-right">Submitted (IST)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {res.rows.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-medium">
                      {r.participant_name}
                    </TableCell>
                    <TableCell>{r.challenge_title}</TableCell>
                    <TableCell>Week {r.week_number}</TableCell>
                    <TableCell>
                      <Badge
                        variant={r.is_correct ? "default" : "secondary"}
                      >
                        {r.is_correct ? "Correct" : "Incorrect"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right text-xs text-muted-foreground">
                      {formatDateTimeIST(r.submitted_at)}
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
