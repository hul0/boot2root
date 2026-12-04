import { NextResponse } from "next/server"
import { z } from "zod"

import { recordAuditLog } from "@/lib/auth/audit"
import { verifyCsrf } from "@/lib/auth/csrf"
import { isDatabaseConfigured, queryOne } from "@/lib/db/pool"
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit"
import { sanitizeExternalUrl } from "@/lib/security/url"

const sponsorInquirySchema = z.object({
  orgName: z.string().trim().min(2, "Organization name is required").max(160),
  contactEmail: z
    .string()
    .trim()
    .email("Enter a valid contact email")
    .max(160),
  offering: z
    .string()
    .trim()
    .min(5, "Please describe what you would like to offer")
    .max(2000),
  expectation: z
    .string()
    .trim()
    .min(5, "Please describe what you would like in return")
    .max(2000),
  websiteUrl: z.string().trim().max(400).optional().or(z.literal("")),
})

export async function POST(request: Request) {
  if (!verifyCsrf(request)) {
    return NextResponse.json(
      { error: "Invalid CSRF validation." },
      { status: 403 }
    )
  }

  const ip = getClientIp(request)
  const rate = checkRateLimit(`sponsor:submit:${ip}`, 8, 15 * 60 * 1000)
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many submissions. Please try again later." },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      }
    )
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Database is not configured." },
      { status: 503 }
    )
  }

  const body = await request.json().catch(() => null)
  const parsed = sponsorInquirySchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please check the highlighted fields.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    )
  }

  const d = parsed.data
  const safeWebsiteUrl =
    d.websiteUrl && d.websiteUrl.length > 0
      ? sanitizeExternalUrl(d.websiteUrl)
      : null

  if (d.websiteUrl && d.websiteUrl.length > 0 && !safeWebsiteUrl) {
    return NextResponse.json(
      { error: "Website URL must start with http:// or https://." },
      { status: 400 }
    )
  }

  try {
    const created = await queryOne<{ id: string }>(
      `
      INSERT INTO sponsors (
        org_name, contact_email, offering, expectation, website_url, status
      )
      VALUES ($1, $2, $3, $4, $5, 'pending')
      RETURNING id
      `,
      [
        d.orgName,
        d.contactEmail.toLowerCase(),
        d.offering,
        d.expectation,
        safeWebsiteUrl,
      ]
    )

    await recordAuditLog({
      action: "sponsor.inquiry_submitted",
      targetType: "sponsor",
      targetId: created?.id ?? null,
      metadata: { orgName: d.orgName },
      ipAddress: ip,
    })

    return NextResponse.json(
      {
        submitted: true,
        message: "Our representative will contact you within 48 hours.",
      },
      { status: 201 }
    )
  } catch (error) {
    console.error("[api/sponsors] Failed to save inquiry:", error)
    return NextResponse.json(
      { error: "Unable to submit sponsorship inquiry right now." },
      { status: 500 }
    )
  }
}
