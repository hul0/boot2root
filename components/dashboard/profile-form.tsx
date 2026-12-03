"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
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

const ACADEMIC_YEARS = [
  "1st Year",
  "2nd Year",
  "3rd Year",
  "4th Year",
  "Other Undergraduate",
] as const

export function ProfileForm({
  initialFullName,
  initialCollege,
  initialDepartment,
  initialAcademicYear,
  initialContactEmail,
  googleEmail,
}: {
  initialFullName: string
  initialCollege: string
  initialDepartment: string
  initialAcademicYear: string
  initialContactEmail: string | null
  googleEmail: string
}) {
  const router = useRouter()
  const [fullName, setFullName] = React.useState(initialFullName)
  const [college, setCollege] = React.useState(initialCollege)
  const [department, setDepartment] = React.useState(initialDepartment)
  const [academicYear, setAcademicYear] = React.useState(initialAcademicYear)
  const [contactEmail, setContactEmail] = React.useState(
    initialContactEmail ?? ""
  )
  const [pending, setPending] = React.useState(false)
  const [message, setMessage] = React.useState<{
    type: "success" | "error"
    text: string
  } | null>(null)

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setPending(true)
    setMessage(null)

    try {
      const res = await apiFetch<{ error?: string }>(
        "/api/participants/profile",
        {
          method: "PATCH",
          body: JSON.stringify({
            fullName,
            college,
            department,
            academicYear,
            contactEmail,
          }),
        }
      )

      if (!res.ok) {
        setMessage({
          type: "error",
          text: res.data.error ?? "Unable to update profile.",
        })
        return
      }

      setMessage({ type: "success", text: "Profile updated successfully." })
      router.refresh()
    } catch {
      setMessage({ type: "error", text: "Network error while saving." })
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      {message ? (
        <Alert variant={message.type === "error" ? "destructive" : "default"}>
          <AlertDescription>{message.text}</AlertDescription>
        </Alert>
      ) : null}

      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="googleEmail">Verified Google email</FieldLabel>
          <Input id="googleEmail" value={googleEmail} disabled />
          <FieldDescription>
            Linked to your Google Sign-In account.
          </FieldDescription>
        </Field>

        <Field>
          <FieldLabel htmlFor="fullName">Full name</FieldLabel>
          <Input
            id="fullName"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />
        </Field>

        <Field>
          <FieldLabel htmlFor="college">College or university</FieldLabel>
          <Input
            id="college"
            value={college}
            onChange={(e) => setCollege(e.target.value)}
            required
          />
        </Field>

        <Field>
          <FieldLabel htmlFor="department">Department or discipline</FieldLabel>
          <Input
            id="department"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            required
          />
        </Field>

        <Field>
          <FieldLabel htmlFor="academicYear">Academic year</FieldLabel>
          <Select
            value={academicYear}
            onValueChange={(v) => {
              if (v) setAcademicYear(v)
            }}
          >
            <SelectTrigger id="academicYear">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {ACADEMIC_YEARS.map((y) => (
                  <SelectItem key={y} value={y}>
                    {y}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>

        <Field>
          <FieldLabel htmlFor="contactEmail">
            Optional contact email
          </FieldLabel>
          <Input
            id="contactEmail"
            type="email"
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            placeholder="Leave blank to use Google email"
          />
        </Field>
      </FieldGroup>

      <div className="flex justify-end">
        <Button type="submit" disabled={pending}>
          {pending ? <Spinner data-icon="inline-start" /> : null}
          {pending ? "Saving..." : "Save changes"}
        </Button>
      </div>
    </form>
  )
}
