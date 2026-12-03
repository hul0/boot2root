"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import { GoogleSignInButton } from "@/components/auth/google-signin-button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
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

export function RegisterFlow({
  isAuthenticated,
  authenticatedEmail,
  defaultName,
}: {
  isAuthenticated: boolean
  authenticatedEmail: string | null
  defaultName: string | null
}) {
  const router = useRouter()
  const [fullName, setFullName] = React.useState(defaultName ?? "")
  const [college, setCollege] = React.useState("")
  const [department, setDepartment] = React.useState("")
  const [academicYear, setAcademicYear] = React.useState<string>("1st Year")
  const [contactEmail, setContactEmail] = React.useState("")
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string[]>>(
    {}
  )

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col gap-4">
        <p className="text-sm text-muted-foreground">
          Step 1 of 2: Sign in with your Google account to verify your identity.
        </p>
        <GoogleSignInButton
          label="Sign in with Google to continue"
          redirectAfterRegister="/dashboard"
          redirectIfNew="/register"
        />
      </div>
    )
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setError(null)
    setFieldErrors({})
    setPending(true)

    try {
      const res = await apiFetch<{
        registered?: boolean
        error?: string
        fieldErrors?: Record<string, string[]>
      }>("/api/participants/register", {
        method: "POST",
        body: JSON.stringify({
          fullName,
          college,
          department,
          academicYear,
          contactEmail,
        }),
      })

      if (!res.ok) {
        setError(res.data.error ?? "Unable to complete registration.")
        if (res.data.fieldErrors) {
          setFieldErrors(res.data.fieldErrors)
        }
        return
      }

      router.push("/dashboard")
      router.refresh()
    } catch {
      setError("Network error while submitting registration. Please try again.")
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div className="rounded-lg border bg-muted/40 px-3.5 py-2.5 text-xs text-muted-foreground">
        Signed in as{" "}
        <span className="font-medium text-foreground">
          {authenticatedEmail}
        </span>
      </div>

      {error ? (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      <FieldGroup>
        <Field data-invalid={Boolean(fieldErrors.fullName?.length) || undefined}>
          <FieldLabel htmlFor="fullName">Full name</FieldLabel>
          <Input
            id="fullName"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
            aria-invalid={Boolean(fieldErrors.fullName?.length) || undefined}
            required
          />
          {fieldErrors.fullName?.[0] ? (
            <FieldError>{fieldErrors.fullName[0]}</FieldError>
          ) : null}
        </Field>

        <Field data-invalid={Boolean(fieldErrors.college?.length) || undefined}>
          <FieldLabel htmlFor="college">College or university</FieldLabel>
          <Input
            id="college"
            value={college}
            onChange={(e) => setCollege(e.target.value)}
            placeholder="e.g., Netaji Subhash Engineering College"
            aria-invalid={Boolean(fieldErrors.college?.length) || undefined}
            required
          />
          {fieldErrors.college?.[0] ? (
            <FieldError>{fieldErrors.college[0]}</FieldError>
          ) : null}
        </Field>

        <Field
          data-invalid={Boolean(fieldErrors.department?.length) || undefined}
        >
          <FieldLabel htmlFor="department">
            Academic department or discipline
          </FieldLabel>
          <Input
            id="department"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            placeholder="e.g., Computer Science & Engineering"
            aria-invalid={Boolean(fieldErrors.department?.length) || undefined}
            required
          />
          {fieldErrors.department?.[0] ? (
            <FieldError>{fieldErrors.department[0]}</FieldError>
          ) : null}
        </Field>

        <Field>
          <FieldLabel htmlFor="academicYear">Current academic year</FieldLabel>
          <Select
            value={academicYear}
            onValueChange={(val) => {
              if (val) setAcademicYear(val)
            }}
          >
            <SelectTrigger id="academicYear">
              <SelectValue placeholder="Select year" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {ACADEMIC_YEARS.map((year) => (
                  <SelectItem key={year} value={year}>
                    {year}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>

        <Field
          data-invalid={Boolean(fieldErrors.contactEmail?.length) || undefined}
        >
          <FieldLabel htmlFor="contactEmail">
            Optional contact email
          </FieldLabel>
          <Input
            id="contactEmail"
            type="email"
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            placeholder="Leave blank to use your Google email"
            aria-invalid={
              Boolean(fieldErrors.contactEmail?.length) || undefined
            }
          />
          <FieldDescription>
            Official announcements are sent to your verified Google email unless
            you provide an alternate contact address.
          </FieldDescription>
          {fieldErrors.contactEmail?.[0] ? (
            <FieldError>{fieldErrors.contactEmail[0]}</FieldError>
          ) : null}
        </Field>
      </FieldGroup>

      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? <Spinner data-icon="inline-start" /> : null}
        {pending ? "Completing registration..." : "Complete registration"}
      </Button>
    </form>
  )
}
