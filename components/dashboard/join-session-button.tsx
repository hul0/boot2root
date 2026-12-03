"use client"

import * as React from "react"
import { ExternalLink } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { apiFetch } from "@/lib/client/api"

export function JoinSessionButton({
  sessionId,
  canJoin,
}: {
  sessionId: string
  canJoin: boolean
}) {
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  async function handleJoin() {
    setError(null)
    setPending(true)
    try {
      const res = await apiFetch<{ meetingUrl?: string; error?: string }>(
        `/api/sessions/${sessionId}/join`,
        { method: "POST" }
      )

      if (!res.ok || !res.data.meetingUrl) {
        setError(res.data.error ?? "Unable to access meeting link right now.")
        return
      }

      window.open(res.data.meetingUrl, "_blank", "noopener,noreferrer")
    } catch {
      setError("Network error while opening session.")
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <Button
        type="button"
        disabled={!canJoin || pending}
        onClick={handleJoin}
      >
        {pending ? (
          <Spinner data-icon="inline-start" />
        ) : (
          <ExternalLink data-icon="inline-start" />
        )}
        {canJoin ? "Join session" : "Link available when session opens"}
      </Button>
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  )
}
