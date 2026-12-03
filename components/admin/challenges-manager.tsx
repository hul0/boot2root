"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Plus, Trash2 } from "lucide-react"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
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
import { Textarea } from "@/components/ui/textarea"
import { apiFetch } from "@/lib/client/api"

export interface AdminChallengeItem {
  id: string
  weekNumber: number
  title: string
  category: string
  difficulty: string
  points: number
  isEnabled: boolean
  solvesCount: number
}

const CATEGORIES = [
  "General Security",
  "Reconnaissance",
  "OSINT",
  "Web Security",
  "Cryptography",
  "Digital Forensics",
  "Linux",
] as const

export function ChallengesManager({
  challenges,
}: {
  challenges: AdminChallengeItem[]
}) {
  const router = useRouter()
  const [weekNumber, setWeekNumber] = React.useState("1")
  const [title, setTitle] = React.useState("")
  const [shortDescription, setShortDescription] = React.useState("")
  const [instructions, setInstructions] = React.useState("")
  const [category, setCategory] = React.useState<string>("General Security")
  const [difficulty, setDifficulty] = React.useState<string>("Beginner")
  const [points, setPoints] = React.useState("100")
  const [plainFlag, setPlainFlag] = React.useState("")
  const [externalUrl, setExternalUrl] = React.useState("")
  const [hintTitle, setHintTitle] = React.useState("")
  const [hintContent, setHintContent] = React.useState("")
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setPending(true)
    setError(null)

    const res = await apiFetch<{ error?: string }>("/api/admin/challenges", {
      method: "POST",
      body: JSON.stringify({
        weekNumber: Number.parseInt(weekNumber, 10),
        title,
        shortDescription,
        instructions,
        category,
        difficulty,
        points: Number.parseInt(points, 10) || 100,
        plainFlag,
        externalUrl: externalUrl || null,
        hintTitle: hintTitle || undefined,
        hintContent: hintContent || undefined,
      }),
    })

    setPending(false)
    if (!res.ok) {
      setError(res.data.error ?? "Unable to create challenge.")
      return
    }

    setTitle("")
    setShortDescription("")
    setInstructions("")
    setPlainFlag("")
    setExternalUrl("")
    setHintTitle("")
    setHintContent("")
    router.refresh()
  }

  async function toggleEnabled(id: string, current: boolean) {
    await apiFetch(`/api/admin/challenges/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ isEnabled: !current }),
    })
    router.refresh()
  }

  async function handleDelete(id: string) {
    await apiFetch(`/api/admin/challenges/${id}`, { method: "DELETE" })
    router.refresh()
  }

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Create challenge</CardTitle>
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
                <FieldLabel htmlFor="chTitle">Title</FieldLabel>
                <Input
                  id="chTitle"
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
                      {CATEGORIES.map((c) => (
                        <SelectItem key={c} value={c}>
                          {c}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>

              <Field>
                <FieldLabel>Difficulty</FieldLabel>
                <Select
                  value={difficulty}
                  onValueChange={(v) => {
                    if (v) setDifficulty(v)
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="Beginner">Beginner</SelectItem>
                      <SelectItem value="Intermediate">Intermediate</SelectItem>
                      <SelectItem value="Advanced">Advanced</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>

              <Field>
                <FieldLabel htmlFor="chPoints">Points</FieldLabel>
                <Input
                  id="chPoints"
                  type="number"
                  min={0}
                  max={5000}
                  value={points}
                  onChange={(e) => setPoints(e.target.value)}
                  required
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="chFlag">Flag secret</FieldLabel>
                <Input
                  id="chFlag"
                  type="password"
                  value={plainFlag}
                  onChange={(e) => setPlainFlag(e.target.value)}
                  placeholder="Hashed with HMAC-SHA256 on save"
                  required
                />
                <FieldDescription>
                  Never shown in plaintext after saving.
                </FieldDescription>
              </Field>
            </FieldGroup>

            <Field>
              <FieldLabel htmlFor="chShort">Short description</FieldLabel>
              <Input
                id="chShort"
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                required
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="chInstructions">Instructions</FieldLabel>
              <Textarea
                id="chInstructions"
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                rows={3}
                required
              />
            </Field>

            <FieldGroup className="grid gap-4 sm:grid-cols-3">
              <Field>
                <FieldLabel htmlFor="chUrl">External lab URL</FieldLabel>
                <Input
                  id="chUrl"
                  type="url"
                  value={externalUrl}
                  onChange={(e) => setExternalUrl(e.target.value)}
                  placeholder="https://..."
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="hintTitle">Optional hint title</FieldLabel>
                <Input
                  id="hintTitle"
                  value={hintTitle}
                  onChange={(e) => setHintTitle(e.target.value)}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="hintContent">Optional hint text</FieldLabel>
                <Input
                  id="hintContent"
                  value={hintContent}
                  onChange={(e) => setHintContent(e.target.value)}
                />
              </Field>
            </FieldGroup>

            <div className="flex justify-end">
              <Button type="submit" disabled={pending}>
                {pending ? (
                  <Spinner data-icon="inline-start" />
                ) : (
                  <Plus data-icon="inline-start" />
                )}
                Create challenge
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Existing challenges</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {challenges.length > 0 ? (
            challenges.map((ch) => (
              <div
                key={ch.id}
                className="flex flex-col justify-between gap-3 rounded-lg border p-4 sm:flex-row sm:items-center"
              >
                <div className="flex flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary">Week {ch.weekNumber}</Badge>
                    <Badge variant="outline">{ch.category}</Badge>
                    <Badge variant="outline">{ch.difficulty}</Badge>
                    <Badge variant="secondary">{ch.points} pts</Badge>
                  </div>
                  <span className="font-medium text-foreground">
                    {ch.title}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {ch.solvesCount} solves
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant={ch.isEnabled ? "outline" : "secondary"}
                    size="sm"
                    onClick={() => void toggleEnabled(ch.id, ch.isEnabled)}
                  >
                    {ch.isEnabled ? "Disable" : "Enable"}
                  </Button>
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon-sm"
                    aria-label="Delete challenge"
                    onClick={() => void handleDelete(ch.id)}
                  >
                    <Trash2 />
                  </Button>
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">
              No challenges created yet.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
