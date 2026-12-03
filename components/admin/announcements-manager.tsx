"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Plus } from "lucide-react"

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

export interface AdminAnnouncementItem {
  id: string
  title: string
  category: string
  isImportant: boolean
  status: string
  publishedAtFormatted: string
}

export function AnnouncementsManager({
  announcements,
}: {
  announcements: AdminAnnouncementItem[]
}) {
  const router = useRouter()
  const [title, setTitle] = React.useState("")
  const [body, setBody] = React.useState("")
  const [category, setCategory] = React.useState("General")
  const [isImportant, setIsImportant] = React.useState(false)
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setPending(true)
    setError(null)

    const res = await apiFetch<{ error?: string }>("/api/admin/announcements", {
      method: "POST",
      body: JSON.stringify({
        title,
        body,
        category,
        isImportant,
        publishNow: true,
      }),
    })

    setPending(false)
    if (!res.ok) {
      setError(res.data.error ?? "Unable to publish announcement.")
      return
    }

    setTitle("")
    setBody("")
    setIsImportant(false)
    router.refresh()
  }

  async function handleStatus(id: string, status: string) {
    await apiFetch(`/api/admin/announcements/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    })
    router.refresh()
  }

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Publish announcement</CardTitle>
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
                <FieldLabel htmlFor="annTitle">Title</FieldLabel>
                <Input
                  id="annTitle"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </Field>
              <Field>
                <FieldLabel>Category</FieldLabel>
                <Select
                  value={category}
                  onValueChange={(v) => {
                    if (v) setCategory(v)
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="General">General</SelectItem>
                      <SelectItem value="Important">Important</SelectItem>
                      <SelectItem value="Schedule">Schedule</SelectItem>
                      <SelectItem value="Learning">Learning</SelectItem>
                      <SelectItem value="Competition">Competition</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
            </FieldGroup>

            <Field>
              <FieldLabel htmlFor="annBody">Message</FieldLabel>
              <Textarea
                id="annBody"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                rows={3}
                required
              />
            </Field>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="flex items-center gap-2 text-sm text-foreground">
                <input
                  type="checkbox"
                  checked={isImportant}
                  onChange={(e) => setIsImportant(e.target.checked)}
                />
                Mark as important notice
              </label>

              <Button type="submit" disabled={pending}>
                {pending ? (
                  <Spinner data-icon="inline-start" />
                ) : (
                  <Plus data-icon="inline-start" />
                )}
                Publish
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">All announcements</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {announcements.length > 0 ? (
            announcements.map((a) => (
              <div
                key={a.id}
                className="flex flex-col justify-between gap-3 rounded-lg border p-4 sm:flex-row sm:items-center"
              >
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <Badge variant={a.isImportant ? "destructive" : "secondary"}>
                      {a.category}
                    </Badge>
                    <Badge variant="outline">{a.status}</Badge>
                  </div>
                  <span className="font-medium text-foreground">{a.title}</span>
                  <span className="text-xs text-muted-foreground">
                    {a.publishedAtFormatted}
                  </span>
                </div>

                <Select
                  value={a.status}
                  onValueChange={(v) => {
                    if (v) void handleStatus(a.id, v)
                  }}
                >
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="draft">Draft</SelectItem>
                      <SelectItem value="published">Published</SelectItem>
                      <SelectItem value="archived">Archived</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">
              No announcements created yet.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
