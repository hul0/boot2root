import { NextResponse } from "next/server"
import { z } from "zod"

import { recordAuditLog } from "@/lib/auth/audit"
import { requireApiParticipant } from "@/lib/auth/rbac"
import { query } from "@/lib/db/pool"
import { getClientIp } from "@/lib/security/rate-limit"

const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(120).optional(),
  college: z.string().trim().min(2).max(160).optional(),
  department: z.string().trim().min(2).max(120).optional(),
  academicYear: z
    .enum([
      "1st Year",
      "2nd Year",
      "3rd Year",
      "4th Year",
      "Other Undergraduate",
    ])
    .optional(),
  contactEmail: z
    .string()
    .trim()
    .email()
    .max(160)
    .optional()
    .or(z.literal("")),
  onboardingChecklist: z.record(z.string(), z.boolean()).optional(),
  onboardingCompleted: z.boolean().optional(),
})

export async function PATCH(request: Request) {
  const auth = await requireApiParticipant(request)
  if (!auth.ok) return auth.response

  const body = await request.json().catch(() => null)
  const parsed = updateProfileSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid profile update.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    )
  }

  const { participant, ctx } = auth.data
  const data = parsed.data

  const nextFullName = data.fullName ?? participant.fullName
  const nextCollege = data.college ?? participant.college
  const nextDepartment = data.department ?? participant.department
  const nextAcademicYear = data.academicYear ?? participant.academicYear
  const nextContactEmail =
    data.contactEmail === undefined
      ? participant.contactEmail
      : data.contactEmail === ""
        ? null
        : data.contactEmail.toLowerCase()
  const nextChecklist = data.onboardingChecklist
    ? { ...participant.onboardingChecklist, ...data.onboardingChecklist }
    : participant.onboardingChecklist
  const nextOnboardingCompleted =
    data.onboardingCompleted ?? participant.onboardingCompleted

  await query(
    `
    UPDATE participants
    SET
      full_name = $1,
      college = $2,
      department = $3,
      academic_year = $4,
      contact_email = $5,
      onboarding_checklist = $6::jsonb,
      onboarding_completed = $7,
      updated_at = NOW()
    WHERE id = $8
    `,
    [
      nextFullName,
      nextCollege,
      nextDepartment,
      nextAcademicYear,
      nextContactEmail,
      JSON.stringify(nextChecklist),
      nextOnboardingCompleted,
      participant.id,
    ]
  )

  await recordAuditLog({
    actorUserId: ctx.user.id,
    action: "participant.profile_updated",
    targetType: "participant",
    targetId: participant.id,
    ipAddress: getClientIp(request),
  })

  return NextResponse.json({ ok: true })
}
