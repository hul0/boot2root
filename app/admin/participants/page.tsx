import type { Metadata } from "next"
import { Download } from "lucide-react"

import { ParticipantStatusButton } from "@/components/admin/participant-status-button"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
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

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Participants | Admin",
}

export default async function AdminParticipantsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; year?: string }>
}) {
  await requireOrganizer()
  const { q = "", year = "" } = await searchParams
  const search = q.trim()
  const yearFilter = year.trim()

  const res = await query<{
    user_id: string
    participant_id: string
    full_name: string
    email: string
    college: string
    department: string
    academic_year: string
    is_active: boolean
    total_score: number
    submissions_count: string
  }>(
    `
    SELECT
      u.id AS user_id,
      p.id AS participant_id,
      p.full_name,
      u.email,
      p.college,
      p.department,
      p.academic_year,
      u.is_active,
      COALESCE(SUM(sl.points_delta), 0)::INT AS total_score,
      (
        SELECT COUNT(*) FROM challenge_submissions cs
        WHERE cs.participant_id = p.id
      )::TEXT AS submissions_count
    FROM participants p
    JOIN users u ON u.id = p.user_id
    LEFT JOIN score_ledger sl ON sl.participant_id = p.id
    WHERE ($1 = '' OR p.full_name ILIKE $2 OR p.college ILIKE $2 OR u.email ILIKE $2)
      AND ($3 = '' OR p.academic_year = $3)
    GROUP BY u.id, p.id
    ORDER BY p.created_at DESC
    LIMIT 100
    `,
    [search, `%${search}%`, yearFilter]
  )

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-medium tracking-tight text-foreground">
            Participants
          </h1>
          <p className="text-sm text-muted-foreground">
            Search, filter, review progress, or export permitted participant
            data.
          </p>
        </div>
        <a
          href="/api/admin/participants/export"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          <Download data-icon="inline-start" />
          Export CSV
        </a>
      </div>

      <Card>
        <CardHeader>
          <form method="GET" className="flex flex-wrap items-center gap-3">
            <Input
              name="q"
              defaultValue={search}
              placeholder="Search name, college, or email..."
              className="max-w-xs"
            />
            <Input
              name="year"
              defaultValue={yearFilter}
              placeholder="Academic year (e.g. 2nd Year)"
              className="max-w-52"
            />
            <Button type="submit" size="sm">
              Filter
            </Button>
          </form>
        </CardHeader>

        <CardContent>
          <CardTitle className="sr-only">Participant list</CardTitle>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>College & department</TableHead>
                  <TableHead>Year</TableHead>
                  <TableHead className="text-right">Score</TableHead>
                  <TableHead className="text-right">Submissions</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {res.rows.map((p) => (
                  <TableRow key={p.participant_id}>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium">{p.full_name}</span>
                        <span className="text-xs text-muted-foreground">
                          {p.email}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span>{p.college}</span>
                        <span className="text-xs text-muted-foreground">
                          {p.department}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>{p.academic_year}</TableCell>
                    <TableCell className="text-right font-medium">
                      {p.total_score}
                    </TableCell>
                    <TableCell className="text-right">
                      {p.submissions_count}
                    </TableCell>
                    <TableCell>
                      <Badge variant={p.is_active ? "secondary" : "destructive"}>
                        {p.is_active ? "Active" : "Suspended"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <ParticipantStatusButton
                        userId={p.user_id}
                        fullName={p.full_name}
                        isActive={p.is_active}
                      />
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
