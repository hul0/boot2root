"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { CheckCircle2, Flag } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { apiFetch } from "@/lib/client/api"

export function FlagSubmitForm({
  challengeId,
  alreadySolved,
  attemptsUsed,
  maxAttempts,
}: {
  challengeId: string
  alreadySolved: boolean
  attemptsUsed: number
  maxAttempts: number | null
}) {
  const router = useRouter()
  const [flag, setFlag] = React.useState("")
  const [pending, setPending] = React.useState(false)
  const [feedback, setFeedback] = React.useState<{
    type: "success" | "error"
    title: string
    message: string
  } | null>(null)

  if (alreadySolved) {
    return (
      <Alert>
        <CheckCircle2 className="text-[#34a853]" />
        <AlertTitle>Challenge completed</AlertTitle>
        <AlertDescription>
          You have already solved this challenge and earned its points.
        </AlertDescription>
      </Alert>
    )
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (!flag.trim()) return

    setPending(true)
    setFeedback(null)

    try {
      const res = await apiFetch<{
        status?: string
        message?: string
      }>(`/api/challenges/${challengeId}/submit`, {
        method: "POST",
        body: JSON.stringify({ flag }),
      })

      if (res.data.status === "correct" || res.data.status === "already_completed") {
        setFeedback({
          type: "success",
          title: "Success",
          message: res.data.message ?? "Correct flag!",
        })
        setFlag("")
        router.refresh()
      } else {
        setFeedback({
          type: "error",
          title: "Submission feedback",
          message: res.data.message ?? "Incorrect flag. Please try again.",
        })
      }
    } catch {
      setFeedback({
        type: "error",
        title: "Network error",
        message: "Unable to submit flag right now. Please try again.",
      })
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {feedback ? (
        <Alert variant={feedback.type === "error" ? "destructive" : "default"}>
          <AlertTitle>{feedback.title}</AlertTitle>
          <AlertDescription>{feedback.message}</AlertDescription>
        </Alert>
      ) : null}

      <Field>
        <FieldLabel htmlFor="flagInput">Submit flag</FieldLabel>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            id="flagInput"
            value={flag}
            onChange={(e) => setFlag(e.target.value)}
            placeholder="Enter the flag text you discovered"
            required
          />
          <Button type="submit" disabled={pending} className="shrink-0">
            {pending ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <Flag data-icon="inline-start" />
            )}
            {pending ? "Checking..." : "Submit flag"}
          </Button>
        </div>
        <FieldDescription>
          {maxAttempts !== null
            ? `Attempts used: ${attemptsUsed} of ${maxAttempts}`
            : `Attempts used: ${attemptsUsed}`}
        </FieldDescription>
      </Field>
    </form>
  )
}
