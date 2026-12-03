import { NextResponse } from "next/server"
import { z } from "zod"

import { recordAuditLog } from "@/lib/auth/audit"
import { requireApiOrganizer } from "@/lib/auth/rbac"
import { withTransaction } from "@/lib/db/pool"
import { hashFlag } from "@/lib/security/flags"
import { getClientIp } from "@/lib/security/rate-limit"
import { sanitizeExternalUrl } from "@/lib/security/url"

const createChallengeSchema = z.object({
  weekNumber: z.number().int().min(1).max(4),
  title: z.string().trim().min(2).max(160),
  shortDescription: z.string().trim().min(5).max(400),
  instructions: z.string().trim().min(5).max(5000),
  category: z.string().trim().min(2).max(80),
  difficulty: z.enum(["Beginner", "Intermediate", "Advanced"]),
  points: z.number().int().min(0).max(5000),
  plainFlag: z.string().trim().min(3).max(256),
  externalUrl: z.string().trim().max(500).optional().nullable(),
  hintTitle: z.string().trim().max(160).optional(),
  hintContent: z.string().trim().max(1000).optional(),
  maxAttempts: z.number().int().min(1).max(1000).optional().nullable(),
})

export async function POST(request: Request) {
  const auth = await requireApiOrganizer(request)
  if (!auth.ok) return auth.response

  const body = await request.json().catch(() => null)
  const parsed = createChallengeSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid challenge details.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    )
  }

  const d = parsed.data
  const safeUrl = d.externalUrl ? sanitizeExternalUrl(d.externalUrl) : null
  if (d.externalUrl && !safeUrl) {
    return NextResponse.json(
      { error: "External lab URL must be a valid http or https URL." },
      { status: 400 }
    )
  }

  const flagHmac = hashFlag(d.plainFlag)

  const challengeId = await withTransaction(async (client) => {
    const res = await client.query<{ id: string }>(
      `
      INSERT INTO challenges (
        week_number, title, short_description, instructions, category,
        difficulty, points, flag_hmac, external_url, max_attempts, created_by
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING id
      `,
      [
        d.weekNumber,
        d.title,
        d.shortDescription,
        d.instructions,
        d.category,
        d.difficulty,
        d.points,
        flagHmac,
        safeUrl,
        d.maxAttempts ?? null,
        auth.data.user.id,
      ]
    )

    const id = res.rows[0]!.id

    if (d.hintTitle && d.hintContent) {
      await client.query(
        `
        INSERT INTO challenge_hints (challenge_id, title, content, sort_order)
        VALUES ($1, $2, $3, 1)
        `,
        [id, d.hintTitle, d.hintContent]
      )
    }

    await recordAuditLog(
      {
        actorUserId: auth.data.user.id,
        action: "challenge.created",
        targetType: "challenge",
        targetId: id,
        metadata: { title: d.title, weekNumber: d.weekNumber, points: d.points },
        ipAddress: getClientIp(request),
      },
      client
    )

    return id
  })

  return NextResponse.json({ id: challengeId }, { status: 201 })
}
