"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Plus, Trash2 } from "lucide-react"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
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
import { Textarea } from "@/components/ui/textarea"
import { apiFetch } from "@/lib/client/api"

export interface AdminSessionItem {
  id: string
  weekNumber: number
  title: string
  speakerName: string | null
  startsAtFormatted: string
  platform: string
  status: string
  accessPolicy: string
  hasMeetingUrl: boolean
}

export function SessionsManager({
  sessions,
}: {
  sessions: AdminSessionItem[]
}) {
  const router = useRouter()
  const [weekNumber, setWeekNumber] = React.useState("1")
  const [title, setTitle] = React.useState("")
  const [description, setDescription] = React.useState("")
  const [speakerName, setSpeakerName] = React.useState("")
  const [startsAtLocal, setStartsAtLocal] = React.useState("")
  const [platform, setPlatform] = React.useState("Google Meet")
  const [meetingUrl, setMeetingUrl] = React.useState("")
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setPending(true)
    setError(null)

    const startsAtIso = startsAtLocal
      ? new Date(`${startsAtLocal}:00+05:30`).toISOString()
      : null

    const res = await apiFetch<{ error?: string }>("/api/admin/sessions", {
      method: "POST",
      body: JSON.stringify({
        weekNumber: Number.parseInt(weekNumber, 10),
        title,
        description,
        speakerName: speakerName || null,
        startsAt: startsAtIso,
        platform,
        meetingUrl: meetingUrl || null,
      }),
    })

    setPending(false)
    if (!res.ok) {
      setError(res.data.error ?? "Unable to create session.")
      return
    }

    setTitle("")
    setDescription("")
    setSpeakerName("")
    setStartsAtLocal("")
    setMeetingUrl("")
    router.refresh()
  }

  async function handleStatusChange(id: string, status: string) {
    await apiFetch(`/api/admin/sessions/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    })
    router.refresh()
  }

  async function handleDelete(id: string) {
    await apiFetch(`/api/admin/sessions/${id}`, { method: "DELETE" })
    router.refresh()
  }

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Create session</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="flex flex-col gap-4">
            {error ? (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            ) : null}

            <FieldGroup className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel>Week</FieldLabel>
                <Select
                  value={weekNumber}
                  onValueChange={(v) => {
                    if (v) setWeekNumber(v)
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="1">Week 1</SelectItem>
                      <SelectItem value="2">Week 2</SelectItem>
                      <SelectItem value="3">Week 3</SelectItem>
                      <SelectItem value="4">Week 4</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>

              <Field>
                <FieldLabel htmlFor="sessionTitle">Title</FieldLabel>
                <Input
                  id="sessionTitle"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Session title"
                  required
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="speakerName">Speaker name</FieldLabel>
                <Input
                  id="speakerName"
                  value={speakerName}
                  onChange={(e) => setSpeakerName(e.target.value)}
                  placeholder="Optional"
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="startsAt">
                  Start time (IST Asia/Kolkata)
                </FieldLabel>
                <Input
                  id="startsAt"
                  type="datetime-local"
                  value={startsAtLocal}
                  onChange={(e) => setStartsAtLocal(e.target.value)}
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="platform">Platform</FieldLabel>
                <Input
                  id="platform"
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value)}
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="meetingUrl">
                  Private meeting URL
                </FieldLabel>
                <Input
                  id="meetingUrl"
                  type="url"
                  value={meetingUrl}
                  onChange={(e) => setMeetingUrl(e.target.value)}
                  placeholder="https://meet.google.com/..."
                />
              </Field>
            </FieldGroup>

            <Field>
              <FieldLabel htmlFor="sessionDesc">Description</FieldLabel>
              <Textarea
                id="sessionDesc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
              />
            </Field>

            <div className="flex justify-end">
              <Button type="submit" disabled={pending}>
                {pending ? (
                  <Spinner data-icon="inline-start" />
                ) : (
                  <Plus data-icon="inline-start" />
                )}
                Add session
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Configured sessions</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {sessions.length > 0 ? (
            sessions.map((s) => (
              <div
                key={s.id}
                className="flex flex-col justify-between gap-3 rounded-lg border p-4 sm:flex-row sm:items-center"
              >
                <div className="flex flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary">Week {s.weekNumber}</Badge>
                    <Badge variant="outline">{s.status}</Badge>
                    <Badge variant="outline">
                      {s.hasMeetingUrl ? "Link configured" : "No link"}
                    </Badge>
                  </div>
                  <span className="font-medium text-foreground">{s.title}</span>
                  <span className="text-xs text-muted-foreground">
                    {s.startsAtFormatted} · {s.platform}
                    {s.speakerName ? ` · ${s.speakerName}` : ""}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Select
                    value={s.status}
                    onValueChange={(val) => {
                      if (val) void handleStatusChange(s.id, val)
                    }}
                  >
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="upcoming">Upcoming</SelectItem>
                        <SelectItem value="available">Available</SelectItem>
                        <SelectItem value="ended">Ended</SelectItem>
                        <SelectItem value="postponed">Postponed</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon-sm"
                    aria-label="Delete session"
                    onClick={() => void handleDelete(s.id)}
                  >
                    <Trash2 />
                  </Button>
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">
              No sessions created yet.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
