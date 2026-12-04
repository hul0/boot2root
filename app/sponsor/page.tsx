import type { Metadata } from "next"
import { Handshake } from "lucide-react"

import { PublicFooter } from "@/components/layout/public-footer"
import { PublicHeader } from "@/components/layout/public-header"
import { SponsorForm } from "@/components/sponsors/sponsor-form"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export const metadata: Metadata = {
  title: "Partner programme",
  description:
    "Sponsor Boot2Root by GDGoC NSEC and support beginner-friendly cybersecurity education.",
}

export default function SponsorPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader />

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6">
        <div className="mb-8 flex flex-col gap-2">
          <Badge variant="secondary" className="w-fit gap-1.5">
            <Handshake className="size-3.5 text-primary" />
            Partner programme
          </Badge>
          <h1 className="text-3xl font-medium tracking-tight text-foreground">
            Sponsor Boot2Root
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            Support undergraduate cybersecurity education with GDGoC NSEC. Share
            what you would like to offer and what you are looking for in return.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-xl">Sponsorship inquiry</CardTitle>
            <CardDescription>
              Our representative will contact you within 48 hours to finalize
              details.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <SponsorForm />
          </CardContent>
        </Card>
      </main>

      <PublicFooter />
    </div>
  )
}
