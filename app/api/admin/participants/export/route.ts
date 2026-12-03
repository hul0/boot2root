import { NextResponse } from "next/server"

import { recordAuditLog } from "@/lib/auth/audit"
import { requireApiOrganizer } from "@/lib/auth/rbac"
import { query } from "@/lib/db/pool"
import { getClientIp } from "@/lib/security/rate-limit"

function escapeCsvCell(value: string | number | boolean | null): string {
  const str = value === null || value === undefined ? "" : String(value)
  // Prevent CSV formula injection
  const safe = /^[=+\-@]/.test(str) ? `'${str}` : str
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`
  }
  return safe
}

export async function GET(request: Request) {
  const auth = await requireApiOrganizer(request)
  if (!auth.ok) return auth.response

  const res = await query<{
    full_name: string
    college: string
    department: string
    academic_year: string
    is_active: boolean
    total_score: number
    challenges_solved: string
    created_at: Date
  }>(
    `
    SELECT
      p.full_name,
      p.college,
      p.department,
      p.academic_year,
      u.is_active,
      COALESCE(SUM(sl.points_delta), 0)::INT AS total_score,
      COUNT(DISTINCT sl.challenge_id) FILTER (WHERE sl.points_delta > 0)::TEXT AS challenges_solved,
      p.created_at
    FROM participants p
    JOIN users u ON u.id = p.user_id
    LEFT JOIN score_ledger sl ON sl.participant_id = p.id
    GROUP BY p.id, u.is_active
    ORDER BY p.created_at DESC
    `
  )

  await recordAuditLog({
    actorUserId: auth.data.user.id,
    action: "admin.participants_exported",
    targetType: "participant",
    metadata: { count: res.rows.length },
    ipAddress: getClientIp(request),
  })

  const header = [
    "Full Name",
    "College",
    "Department",
    "Academic Year",
    "Active",
    "Total Score",
    "Challenges Solved",
    "Registered At (UTC)",
  ].join(",")

  const lines = res.rows.map((r) =>
    [
      escapeCsvCell(r.full_name),
      escapeCsvCell(r.college),
      escapeCsvCell(r.department),
      escapeCsvCell(r.academic_year),
      escapeCsvCell(r.is_active),
      escapeCsvCell(r.total_score),
      escapeCsvCell(r.challenges_solved),
      escapeCsvCell(r.created_at.toISOString()),
    ].join(",")
  )

  const csv = [header, ...lines].join("\n")
  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="boot2root-participants.csv"',
    },
  })
}
