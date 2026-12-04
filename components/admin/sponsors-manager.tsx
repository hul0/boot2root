"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Check, Trash2, Upload, X } from "lucide-react"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { apiFetch } from "@/lib/client/api"
import type { AdminSponsorItem } from "@/lib/db/queries/sponsors"

function SponsorAdminRow({ sponsor }: { sponsor: AdminSponsorItem }) {
  const router = useRouter()
  const [websiteUrl, setWebsiteUrl] = React.useState(sponsor.websiteUrl ?? "")
  const [displayOrder, setDisplayOrder] = React.useState(
    String(sponsor.displayOrder)
  )
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  async function updateSponsor(payload: {
    status?: "pending" | "approved" | "rejected"
    websiteUrl?: string | null
    displayOrder?: number
  }) {
    setPending(true)
    setError(null)
    const res = await apiFetch<{ error?: string }>(
      `/api/admin/sponsors/${sponsor.id}`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      }
    )
    setPending(false)
    if (!res.ok) {
      setError(res.data.error ?? "Unable to update sponsor.")
      return
    }
    router.refresh()
  }

  async function handleIconUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    setPending(true)
    setError(null)
    const formData = new FormData()
    formData.append("icon", file)

    try {
      const response = await fetch(`/api/admin/sponsors/${sponsor.id}/icon`, {
        method: "POST",
        headers: { "x-b2r-csrf": "1" },
        body: formData,
        credentials: "same-origin",
      })
      const data = (await response.json().catch(() => ({}))) as {
        error?: string
      }
      if (!response.ok) {
        setError(data.error ?? "Unable to upload icon.")
      } else {
        router.refresh()
      }
    } catch {
      setError("Network error while uploading icon.")
    } finally {
      setPending(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    }
  }

  async function handleDelete() {
    setPending(true)
    await apiFetch(`/api/admin/sponsors/${sponsor.id}`, { method: "DELETE" })
    setPending(false)
    router.refresh()
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            {sponsor.hasIcon ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={`/api/sponsors/${sponsor.id}/icon?t=${encodeURIComponent(sponsor.createdAt)}`}
                alt={sponsor.orgName}
                className="size-10 rounded-lg border object-contain p-1"
              />
            ) : null}
            <div className="flex flex-col">
              <CardTitle className="text-lg">{sponsor.orgName}</CardTitle>
              <span className="text-xs text-muted-foreground">
                {sponsor.contactEmail}
              </span>
            </div>
          </div>

          <Badge
            variant={
              sponsor.status === "approved"
                ? "default"
                : sponsor.status === "rejected"
                  ? "destructive"
                  : "secondary"
            }
          >
            {sponsor.status}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        {error ? (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}

        <div className="grid gap-4 text-sm sm:grid-cols-2">
          <div className="rounded-lg border bg-muted/30 p-3">
            <p className="mb-1 text-xs font-medium text-muted-foreground">
              Offering
            </p>
            <p className="whitespace-pre-line text-foreground">
              {sponsor.offering}
            </p>
          </div>
          <div className="rounded-lg border bg-muted/30 p-3">
            <p className="mb-1 text-xs font-medium text-muted-foreground">
              Expecting in return
            </p>
            <p className="whitespace-pre-line text-foreground">
              {sponsor.expectation}
            </p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-12">
          <div className="sm:col-span-6">
            <Input
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              placeholder="https://sponsor-website.com"
              aria-label="Sponsor website URL"
            />
          </div>
          <div className="sm:col-span-2">
            <Input
              type="number"
              value={displayOrder}
              onChange={(e) => setDisplayOrder(e.target.value)}
              placeholder="Order"
              aria-label="Display order"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:col-span-4 sm:justify-end">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              className="hidden"
              onChange={handleIconUpload}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={pending}
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload data-icon="inline-start" />
              {sponsor.hasIcon ? "Replace icon" : "Upload icon"}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={pending}
              onClick={() =>
                void updateSponsor({
                  websiteUrl: websiteUrl || null,
                  displayOrder: Number.parseInt(displayOrder, 10) || 0,
                })
              }
            >
              Save link
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              disabled={pending || sponsor.status === "approved"}
              onClick={() =>
                void updateSponsor({
                  status: "approved",
                  websiteUrl: websiteUrl || null,
                  displayOrder: Number.parseInt(displayOrder, 10) || 0,
                })
              }
            >
              <Check data-icon="inline-start" />
              Approve
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={pending || sponsor.status === "rejected"}
              onClick={() => void updateSponsor({ status: "rejected" })}
            >
              <X data-icon="inline-start" />
              Reject
            </Button>
          </div>

          <Button
            type="button"
            variant="destructive"
            size="icon-sm"
            disabled={pending}
            aria-label="Delete sponsor"
            onClick={() => void handleDelete()}
          >
            <Trash2 />
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

export function SponsorsManager({
  sponsors,
}: {
  sponsors: AdminSponsorItem[]
}) {
  if (sponsors.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            No sponsorship inquiries yet
          </CardTitle>
        </CardHeader>
      </Card>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      {sponsors.map((sponsor) => (
        <SponsorAdminRow key={sponsor.id} sponsor={sponsor} />
      ))}
    </div>
  )
}
