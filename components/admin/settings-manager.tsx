"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field"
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

export function SettingsManager({
  initialProgrammeState,
  initialCurrentWeek,
  initialMiniCtfDurationHours,
  initialMiniCtfStatus,
  initialCtfdBaseUrl,
  hasCtfdToken,
  users,
  currentAdminUserId,
}: {
  initialProgrammeState: string
  initialCurrentWeek: number
  initialMiniCtfDurationHours: number
  initialMiniCtfStatus: string
  initialCtfdBaseUrl: string | null
  hasCtfdToken: boolean
  users: Array<{ id: string; email: string; primaryRole: string }>
  currentAdminUserId: string
}) {
  const router = useRouter()
  const [programmeState, setProgrammeState] = React.useState(
    initialProgrammeState
  )
  const [currentWeek, setCurrentWeek] = React.useState(
    String(initialCurrentWeek)
  )
  const [miniCtfDurationHours, setMiniCtfDurationHours] = React.useState(
    String(initialMiniCtfDurationHours)
  )
  const [miniCtfStatus, setMiniCtfStatus] = React.useState(initialMiniCtfStatus)
  const [ctfdBaseUrl, setCtfdBaseUrl] = React.useState(initialCtfdBaseUrl ?? "")
  const [ctfdApiToken, setCtfdApiToken] = React.useState("")
  const [pending, setPending] = React.useState(false)
  const [feedback, setFeedback] = React.useState<{
    type: "success" | "error"
    text: string
  } | null>(null)

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault()
    setPending(true)
    setFeedback(null)

    const res = await apiFetch<{ error?: string }>("/api/admin/settings", {
      method: "PATCH",
      body: JSON.stringify({
        programmeState,
        currentWeek: Number.parseInt(currentWeek, 10),
        miniCtfDurationHours: Number.parseInt(miniCtfDurationHours, 10) || 24,
        miniCtfStatus,
        ctfdBaseUrl: ctfdBaseUrl || null,
        ctfdApiToken: ctfdApiToken || null,
      }),
    })

    setPending(false)
    if (!res.ok) {
      setFeedback({
        type: "error",
        text: res.data.error ?? "Unable to save settings.",
      })
      return
    }

    setCtfdApiToken("")
    setFeedback({ type: "success", text: "Settings saved." })
    router.refresh()
  }

  async function handleRoleChange(userId: string, role: string) {
    const res = await apiFetch<{ error?: string }>("/api/admin/roles", {
      method: "PATCH",
      body: JSON.stringify({ userId, role }),
    })
    if (res.ok) {
      router.refresh()
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Event & CTFd configuration</CardTitle>
          <CardDescription>
            Configure active programme state, Mini CTF duration, and CTFd
            server-side integration.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSaveSettings} className="flex flex-col gap-4">
            {feedback ? (
              <Alert
                variant={feedback.type === "error" ? "destructive" : "default"}
              >
                <AlertDescription>{feedback.text}</AlertDescription>
              </Alert>
            ) : null}

            <FieldGroup className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel>Programme state</FieldLabel>
                <Select
                  value={programmeState}
                  onValueChange={(v) => {
                    if (v) setProgrammeState(v)
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="registration_open">
                        Registration open
                      </SelectItem>
                      <SelectItem value="active">Active programme</SelectItem>
                      <SelectItem value="competition_day">
                        Competition day
                      </SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="concluded">Concluded</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>

              <Field>
                <FieldLabel>Current week</FieldLabel>
                <Select
                  value={currentWeek}
                  onValueChange={(v) => {
                    if (v) setCurrentWeek(v)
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
                <FieldLabel htmlFor="ctfDuration">
                  Mini CTF duration (hours)
                </FieldLabel>
                <Input
                  id="ctfDuration"
                  type="number"
                  min={1}
                  max={168}
                  value={miniCtfDurationHours}
                  onChange={(e) => setMiniCtfDurationHours(e.target.value)}
                />
              </Field>

              <Field>
                <FieldLabel>Mini CTF status</FieldLabel>
                <Select
                  value={miniCtfStatus}
                  onValueChange={(v) => {
                    if (v) setMiniCtfStatus(v)
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="upcoming">Upcoming</SelectItem>
                      <SelectItem value="live">Live</SelectItem>
                      <SelectItem value="ended">Ended</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>

              <Field>
                <FieldLabel htmlFor="ctfdUrl">CTFd base URL</FieldLabel>
                <Input
                  id="ctfdUrl"
                  type="url"
                  value={ctfdBaseUrl}
                  onChange={(e) => setCtfdBaseUrl(e.target.value)}
                  placeholder="https://ctf.example.com"
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="ctfdToken">CTFd API token</FieldLabel>
                <Input
                  id="ctfdToken"
                  type="password"
                  value={ctfdApiToken}
                  onChange={(e) => setCtfdApiToken(e.target.value)}
                  placeholder={
                    hasCtfdToken
                      ? "Configured (enter new value to rotate)"
                      : "Optional server-side token"
                  }
                />
                <FieldDescription>
                  Stored server-side only and never sent to the browser.
                </FieldDescription>
              </Field>
            </FieldGroup>

            <div className="flex justify-end">
              <Button type="submit" disabled={pending}>
                {pending ? <Spinner data-icon="inline-start" /> : null}
                Save configuration
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Role management</CardTitle>
          <CardDescription>
            Assign Participant, Organizer, or Administrator roles. Self-role
            modification is blocked.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {users.map((u) => (
            <div
              key={u.id}
              className="flex flex-col justify-between gap-3 rounded-lg border px-4 py-3 sm:flex-row sm:items-center"
            >
              <span className="text-sm font-medium text-foreground">
                {u.email}
              </span>
              <Select
                value={u.primaryRole}
                disabled={u.id === currentAdminUserId}
                onValueChange={(val) => {
                  if (val) void handleRoleChange(u.id, val)
                }}
              >
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="participant">Participant</SelectItem>
                    <SelectItem value="organizer">Organizer</SelectItem>
                    <SelectItem value="admin">Administrator</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
