"use client"

import * as React from "react"
import { CheckCircle2, Send } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { apiFetch } from "@/lib/client/api"

export function SponsorForm() {
  const [orgName, setOrgName] = React.useState("")
  const [contactEmail, setContactEmail] = React.useState("")
  const [websiteUrl, setWebsiteUrl] = React.useState("")
  const [offering, setOffering] = React.useState("")
  const [expectation, setExpectation] = React.useState("")
  const [pending, setPending] = React.useState(false)
  const [submitted, setSubmitted] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = React.useState<
    Record<string, string[]>
  >({})

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setPending(true)
    setError(null)
    setFieldErrors({})

    try {
      const res = await apiFetch<{
        submitted?: boolean
        error?: string
        fieldErrors?: Record<string, string[]>
      }>("/api/sponsors", {
        method: "POST",
        body: JSON.stringify({
          orgName,
          contactEmail,
          websiteUrl,
          offering,
          expectation,
        }),
      })

      if (!res.ok) {
        setError(res.data.error ?? "Unable to submit sponsorship inquiry.")
        if (res.data.fieldErrors) {
          setFieldErrors(res.data.fieldErrors)
        }
        return
      }

      setSubmitted(true)
      setOrgName("")
      setContactEmail("")
      setWebsiteUrl("")
      setOffering("")
      setExpectation("")
    } catch {
      setError("Network error while submitting. Please try again.")
    } finally {
      setPending(false)
    }
  }

  if (submitted) {
    return (
      <Alert>
        <CheckCircle2 className="text-[#34a853]" />
        <AlertTitle>Sponsorship inquiry received</AlertTitle>
        <AlertDescription className="flex flex-col gap-3">
          <span>Our representative will contact you within 48 hours.</span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-fit"
            onClick={() => setSubmitted(false)}
          >
            Submit another inquiry
          </Button>
        </AlertDescription>
      </Alert>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      {error ? (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      <FieldGroup>
        <Field data-invalid={Boolean(fieldErrors.orgName?.length) || undefined}>
          <FieldLabel htmlFor="orgName">Organization name</FieldLabel>
          <Input
            id="orgName"
            value={orgName}
            onChange={(e) => setOrgName(e.target.value)}
            placeholder="Your company, community, or organization"
            aria-invalid={Boolean(fieldErrors.orgName?.length) || undefined}
            required
          />
          {fieldErrors.orgName?.[0] ? (
            <FieldError>{fieldErrors.orgName[0]}</FieldError>
          ) : null}
        </Field>

        <Field
          data-invalid={Boolean(fieldErrors.contactEmail?.length) || undefined}
        >
          <FieldLabel htmlFor="contactEmail">Contact email</FieldLabel>
          <Input
            id="contactEmail"
            type="email"
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            placeholder="partnerships@organization.com"
            aria-invalid={
              Boolean(fieldErrors.contactEmail?.length) || undefined
            }
            required
          />
          {fieldErrors.contactEmail?.[0] ? (
            <FieldError>{fieldErrors.contactEmail[0]}</FieldError>
          ) : null}
        </Field>

        <Field
          data-invalid={Boolean(fieldErrors.websiteUrl?.length) || undefined}
        >
          <FieldLabel htmlFor="websiteUrl">
            Website link (optional)
          </FieldLabel>
          <Input
            id="websiteUrl"
            type="url"
            value={websiteUrl}
            onChange={(e) => setWebsiteUrl(e.target.value)}
            placeholder="https://organization.com"
            aria-invalid={Boolean(fieldErrors.websiteUrl?.length) || undefined}
          />
        </Field>

        <Field data-invalid={Boolean(fieldErrors.offering?.length) || undefined}>
          <FieldLabel htmlFor="offering">What would you like to offer?</FieldLabel>
          <Textarea
            id="offering"
            value={offering}
            onChange={(e) => setOffering(e.target.value)}
            placeholder="e.g., Prize pool, lab credits, swag, speaker mentorship, or financial sponsorship"
            rows={3}
            aria-invalid={Boolean(fieldErrors.offering?.length) || undefined}
            required
          />
          {fieldErrors.offering?.[0] ? (
            <FieldError>{fieldErrors.offering[0]}</FieldError>
          ) : null}
        </Field>

        <Field
          data-invalid={Boolean(fieldErrors.expectation?.length) || undefined}
        >
          <FieldLabel htmlFor="expectation">
            What would you like in return?
          </FieldLabel>
          <Textarea
            id="expectation"
            value={expectation}
            onChange={(e) => setExpectation(e.target.value)}
            placeholder="e.g., Logo placement on the Boot2Root website, shoutouts during sessions, or recruitment outreach"
            rows={3}
            aria-invalid={Boolean(fieldErrors.expectation?.length) || undefined}
            required
          />
          <FieldDescription>
            Our representative will contact you within 48 hours.
          </FieldDescription>
          {fieldErrors.expectation?.[0] ? (
            <FieldError>{fieldErrors.expectation[0]}</FieldError>
          ) : null}
        </Field>
      </FieldGroup>

      <Button type="submit" size="lg" disabled={pending}>
        {pending ? (
          <Spinner data-icon="inline-start" />
        ) : (
          <Send data-icon="inline-start" />
        )}
        {pending ? "Submitting..." : "Submit sponsorship inquiry"}
      </Button>
    </form>
  )
}
