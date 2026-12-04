import type { Metadata } from "next"

import { SponsorsManager } from "@/components/admin/sponsors-manager"
import { Badge } from "@/components/ui/badge"
import { requireOrganizer } from "@/lib/auth/rbac"
import { getAllSponsorsForAdmin } from "@/lib/db/queries/sponsors"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Sponsors | Admin",
}

export default async function AdminSponsorsPage() {
  await requireOrganizer()
  const sponsors = await getAllSponsorsForAdmin()
  const approvedCount = sponsors.filter((s) => s.status === "approved").length

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-medium tracking-tight text-foreground">
            Partner programme & sponsors
          </h1>
          <p className="text-sm text-muted-foreground">
            Review sponsorship inquiries, upload sponsor icons to PostgreSQL,
            and choose which sponsors appear on the landing page.
          </p>
        </div>
        <Badge variant="secondary">
          {approvedCount} approved ({approvedCount >= 5 ? "LogoLoop active" : "Static row until 5"})
        </Badge>
      </div>

      <SponsorsManager sponsors={sponsors} />
    </div>
  )
}
