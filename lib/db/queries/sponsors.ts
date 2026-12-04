import { isDatabaseConfigured, query } from "@/lib/db/pool"

export interface PublicSponsorItem {
  id: string
  orgName: string
  websiteUrl: string | null
  hasIcon: boolean
}

export interface AdminSponsorItem {
  id: string
  orgName: string
  contactEmail: string
  offering: string
  expectation: string
  websiteUrl: string | null
  hasIcon: boolean
  status: "pending" | "approved" | "rejected"
  displayOrder: number
  createdAt: string
}

export async function getApprovedSponsors(): Promise<PublicSponsorItem[]> {
  if (!isDatabaseConfigured()) {
    return []
  }

  try {
    const res = await query<{
      id: string
      org_name: string
      website_url: string | null
      has_icon: boolean
    }>(
      `
      SELECT
        id,
        org_name,
        website_url,
        (icon_data IS NOT NULL) AS has_icon
      FROM sponsors
      WHERE status = 'approved'
      ORDER BY display_order ASC, created_at DESC
      `
    )

    return res.rows.map((r) => ({
      id: r.id,
      orgName: r.org_name,
      websiteUrl: r.website_url,
      hasIcon: r.has_icon,
    }))
  } catch {
    return []
  }
}

export async function getAllSponsorsForAdmin(): Promise<AdminSponsorItem[]> {
  const res = await query<{
    id: string
    org_name: string
    contact_email: string
    offering: string
    expectation: string
    website_url: string | null
    has_icon: boolean
    status: AdminSponsorItem["status"]
    display_order: number
    created_at: Date
  }>(
    `
    SELECT
      id, org_name, contact_email, offering, expectation, website_url,
      (icon_data IS NOT NULL) AS has_icon,
      status, display_order, created_at
    FROM sponsors
    ORDER BY
      CASE status WHEN 'pending' THEN 0 WHEN 'approved' THEN 1 ELSE 2 END,
      display_order ASC,
      created_at DESC
    `
  )

  return res.rows.map((r) => ({
    id: r.id,
    orgName: r.org_name,
    contactEmail: r.contact_email,
    offering: r.offering,
    expectation: r.expectation,
    websiteUrl: r.website_url,
    hasIcon: r.has_icon,
    status: r.status,
    displayOrder: r.display_order,
    createdAt: r.created_at.toISOString(),
  }))
}
