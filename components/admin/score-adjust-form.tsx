"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
import { apiFetch } from "@/lib/client/api"

export function ScoreAdjustForm({
  participants,
}: {
  participants: Array<{ id: string; fullName: string; totalScore: number }>
}) {
  const router = useRouter()
  const [participantId, setParticipantId] = React.useState(
    participants[0]?.id ?? ""
  )
  const [pointsDelta, setPointsDelta] = React.useState("")
  const [reason, setReason] = React.useState("")
  const [pending, setPending] = React.useState(false)
  const [feedback, setFeedback] = React.useState<{
    type: "success" | "error"
    text: string
  } | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setPending(true)
    setFeedback(null)

    const res = await apiFetch<{ error?: string }>(
      "/api/admin/leaderboard/adjust",
      {
        method: "POST",
        body: JSON.stringify({
          participantId,
          pointsDelta: Number.parseInt(pointsDelta, 10),
          reason,
        }),
      }
    )

    setPending(false)
    if (!res.ok) {
      setFeedback({
        type: "error",
        text: res.data.error ?? "Unable to adjust score.",
      })
      return
    }

    setPointsDelta("")
    setReason("")
    setFeedback({
      type: "success",
      text: "Score adjustment recorded in ledger and audit log.",
    })
    router.refresh()
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Manual score adjustment</CardTitle>
        <CardDescription>
          Administrator-only action. Every change requires a reason and writes
          an immutable audit record.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {feedback ? (
            <Alert
              variant={feedback.type === "error" ? "destructive" : "default"}
            >
              <AlertDescription>{feedback.text}</AlertDescription>
            </Alert>
          ) : null}

          <FieldGroup className="grid gap-4 sm:grid-cols-3">
            <Field>
              <FieldLabel>Participant</FieldLabel>
              <Select
                value={participantId}
                onValueChange={(v) => {
                  if (v) setParticipantId(v)
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select participant" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {participants.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.fullName} ({p.totalScore} pts)
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>

            <Field>
              <FieldLabel htmlFor="pointsDelta">Points delta (+/-)</FieldLabel>
              <Input
                id="pointsDelta"
                type="number"
                value={pointsDelta}
                onChange={(e) => setPointsDelta(e.target.value)}
                placeholder="e.g. 50 or -25"
                required
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="adjustReason">Reason</FieldLabel>
              <Input
                id="adjustReason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Mandatory audit reason"
                required
              />
            </Field>
          </FieldGroup>

          <div className="flex justify-end">
            <Button type="submit" disabled={pending || !participantId}>
              {pending ? <Spinner data-icon="inline-start" /> : null}
              Apply adjustment
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
