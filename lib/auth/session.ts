import { cookies } from "next/headers"

import { isDatabaseConfigured, queryOne } from "@/lib/db/pool"
import { getAdminAuth, isFirebaseAdminConfigured } from "@/lib/firebase/admin"

export type RoleName = "participant" | "organizer" | "admin"

export interface SessionUser {
  id: string
  firebaseUid: string
  email: string
  displayName: string | null
  avatarUrl: string | null
  isActive: boolean
  roles: RoleName[]
}

export interface SessionParticipant {
  id: string
  userId: string
  fullName: string
  college: string
  department: string
  academicYear: string
  contactEmail: string | null
  onboardingCompleted: boolean
  onboardingChecklist: Record<string, boolean>
}

export interface SessionContext {
  user: SessionUser
  participant: SessionParticipant | null
}

export function getSessionCookieName(): string {
  return process.env.SESSION_COOKIE_NAME || "b2r_session"
}

export async function getSessionContext(): Promise<SessionContext | null> {
  if (!isDatabaseConfigured() || !isFirebaseAdminConfigured()) {
    return null
  }

  const cookieStore = await cookies()
  const sessionCookie = cookieStore.get(getSessionCookieName())?.value
  if (!sessionCookie) {
    return null
  }

  let firebaseUid: string
  try {
    const decoded = await getAdminAuth().verifySessionCookie(
      sessionCookie,
      true
    )
    firebaseUid = decoded.uid
  } catch {
    return null
  }

  const row = await queryOne<{
    user_id: string
    firebase_uid: string
    email: string
    display_name: string | null
    avatar_url: string | null
    is_active: boolean
    roles: RoleName[] | null
    participant_id: string | null
    full_name: string | null
    college: string | null
    department: string | null
    academic_year: string | null
    contact_email: string | null
    onboarding_completed: boolean | null
    onboarding_checklist: Record<string, boolean> | null
  }>(
    `
    SELECT
      u.id AS user_id,
      u.firebase_uid,
      u.email,
      u.display_name,
      u.avatar_url,
      u.is_active,
      COALESCE(
        ARRAY_AGG(r.name) FILTER (WHERE r.name IS NOT NULL),
        ARRAY[]::TEXT[]
      ) AS roles,
      p.id AS participant_id,
      p.full_name,
      p.college,
      p.department,
      p.academic_year,
      p.contact_email,
      p.onboarding_completed,
      p.onboarding_checklist
    FROM users u
    LEFT JOIN user_roles ur ON ur.user_id = u.id
    LEFT JOIN roles r ON r.id = ur.role_id
    LEFT JOIN participants p ON p.user_id = u.id
    WHERE u.firebase_uid = $1
    GROUP BY u.id, p.id
    `,
    [firebaseUid]
  )

  if (!row || !row.is_active) {
    return null
  }

  const user: SessionUser = {
    id: row.user_id,
    firebaseUid: row.firebase_uid,
    email: row.email,
    displayName: row.display_name,
    avatarUrl: row.avatar_url,
    isActive: row.is_active,
    roles: row.roles ?? [],
  }

  const participant: SessionParticipant | null = row.participant_id
    ? {
        id: row.participant_id,
        userId: row.user_id,
        fullName: row.full_name ?? "",
        college: row.college ?? "",
        department: row.department ?? "",
        academicYear: row.academic_year ?? "",
        contactEmail: row.contact_email,
        onboardingCompleted: Boolean(row.onboarding_completed),
        onboardingChecklist: row.onboarding_checklist ?? {},
      }
    : null

  return { user, participant }
}
