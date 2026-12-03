import { NextResponse } from "next/server"
import { z } from "zod"

import { recordAuditLog } from "@/lib/auth/audit"
import { requireApiUser } from "@/lib/auth/rbac"
import { withTransaction } from "@/lib/db/pool"
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit"

const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(120),
  college: z
    .string()
    .trim()
    .min(2, "College or university name is required")
    .max(160),
  department: z
    .string()
    .trim()
    .min(2, "Department or discipline is required")
    .max(120),
  academicYear: z.enum([
    "1st Year",
    "2nd Year",
    "3rd Year",
    "4th Year",
    "Other Undergraduate",
  ]),
  contactEmail: z
    .string()
    .trim()
    .email("Enter a valid email address")
    .max(160)
    .optional()
    .or(z.literal("")),
})

export async function POST(request: Request) {
  const auth = await requireApiUser(request)
  if (!auth.ok) return auth.response

  const ip = getClientIp(request)
  const rate = checkRateLimit(
    `register:${auth.data.user.id}:${ip}`,
    10,
    15 * 60 * 1000
  )
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many registration attempts. Please try again shortly." },
      { status: 429 }
    )
  }

  const body = await request.json().catch(() => null)
  const parsed = registerSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please check your registration details.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    )
  }

  const { fullName, college, department, academicYear, contactEmail } =
    parsed.data
  const normalizedContact =
    contactEmail && contactEmail.length > 0 ? contactEmail.toLowerCase() : null

  try {
    const created = await withTransaction(async (client) => {
      const existing = await client.query<{ id: string }>(
        "SELECT id FROM participants WHERE user_id = $1",
        [auth.data.user.id]
      )
      if (existing.rows.length > 0) {
        return { conflict: true as const }
      }

      const defaultChecklist = {
        welcome: true,
        programme: false,
        sessions: false,
        challenges: false,
      }

      const insertRes = await client.query<{ id: string }>(
        `
        INSERT INTO participants (
          user_id, full_name, college, department, academic_year,
          contact_email, onboarding_completed, onboarding_checklist
        )
        VALUES ($1, $2, $3, $4, $5, $6, FALSE, $7::jsonb)
        RETURNING id
        `,
        [
          auth.data.user.id,
          fullName,
          college,
          department,
          academicYear,
          normalizedContact,
          JSON.stringify(defaultChecklist),
        ]
      )

      const participantId = insertRes.rows[0]!.id

      await recordAuditLog(
        {
          actorUserId: auth.data.user.id,
          action: "participant.registered",
          targetType: "participant",
          targetId: participantId,
          metadata: { college, academicYear },
          ipAddress: ip,
        },
        client
      )

      return { conflict: false as const, participantId }
    })

    if (created.conflict) {
      return NextResponse.json(
        { error: "Participant profile is already registered." },
        { status: 409 }
      )
    }

    return NextResponse.json(
      { registered: true, participantId: created.participantId },
      { status: 201 }
    )
  } catch (error) {
    console.error("[participants/register] Failed:", error)
    return NextResponse.json(
      { error: "Unable to complete registration right now." },
      { status: 500 }
    )
  }
}
