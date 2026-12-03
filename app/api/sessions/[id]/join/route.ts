import { NextResponse } from "next/server"
import { z } from "zod"

import { recordAuditLog } from "@/lib/auth/audit"
import { requireApiParticipant } from "@/lib/auth/rbac"
import { queryOne } from "@/lib/db/pool"
import { computeSessionJoinable } from "@/lib/db/queries/participant"
import { getClientIp } from "@/lib/security/rate-limit"
import { sanitizeExternalUrl } from "@/lib/security/url"

const uuidSchema = z.string().uuid()

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiParticipant(request)
  if (!auth.ok) return auth.response

  const { id } = await context.params
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid session ID." }, { status: 400 })
  }

  const session = await queryOne<{
    id: string
    title: string
    meeting_url: string | null
    access_policy: string
    status: string
    starts_at: Date | null
    ends_at: Date | null
  }>(
    `
    SELECT id, title, meeting_url, access_policy, status, starts_at, ends_at
    FROM sessions
    WHERE id = $1
    `,
    [id]
  )

  if (!session) {
    return NextResponse.json({ error: "Session not found." }, { status: 404 })
  }

  if (!computeSessionJoinable(session)) {
    return NextResponse.json(
      { error: "This session is not currently open for joining." },
      { status: 403 }
    )
  }

  const safeUrl = sanitizeExternalUrl(session.meeting_url)
  if (!safeUrl) {
    return NextResponse.json(
      { error: "Meeting link has not been configured by organizers yet." },
      { status: 404 }
    )
  }

  await recordAuditLog({
    actorUserId: auth.data.ctx.user.id,
    action: "session.join_accessed",
    targetType: "session",
    targetId: session.id,
    ipAddress: getClientIp(request),
  })

  return NextResponse.json({ meetingUrl: safeUrl })
}
