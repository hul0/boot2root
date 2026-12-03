"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Check } from "lucide-react"

import { Button } from "@/components/ui/button"
import { apiFetch } from "@/lib/client/api"

export function MarkReadButton({
  announcementId,
  isRead,
}: {
  announcementId: string
  isRead: boolean
}) {
  const router = useRouter()
  const [read, setRead] = React.useState(isRead)
  const [pending, setPending] = React.useState(false)

  if (read) {
    return (
      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
        <Check className="size-3.5 text-[#34a853]" />
        Read
      </span>
    )
  }

  async function handleMarkRead() {
    setPending(true)
    const res = await apiFetch(`/api/announcements/${announcementId}/read`, {
      method: "POST",
    })
    if (res.ok) {
      setRead(true)
      router.refresh()
    }
    setPending(false)
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="xs"
      disabled={pending}
      onClick={handleMarkRead}
    >
      Mark as read
    </Button>
  )
}
