import type { Metadata } from "next"
import Link from "next/link"
import { BookOpen, CheckCircle2, Shield } from "lucide-react"

import { PublicFooter } from "@/components/layout/public-footer"
import { PublicHeader } from "@/components/layout/public-header"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { OFFICIAL_PROGRAMME_INFO } from "@/lib/content/brochure"

export const metadata: Metadata = {
  title: "About",
  description:
    "About Boot2Root and Google Developer Groups on Campus (GDGoC), Netaji Subhash Engineering College.",
}

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 sm:px-6">
        <div className="mb-8 flex max-w-2xl flex-col gap-2.5">
          <Badge variant="secondary" className="w-fit">
            GDGoC NSEC
          </Badge>
          <h1 className="text-3xl font-medium tracking-tight text-foreground">
            About Boot2Root
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            Organised by {OFFICIAL_PROGRAMME_INFO.organiser} to give
            undergraduate students from any discipline a structured, ethical
            introduction to cybersecurity.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <BookOpen className="size-4 text-primary" />
                Key objectives
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="flex flex-col gap-2.5">
                {[
                  "Introduce practical cybersecurity domains and career paths.",
                  "Teach OSINT, reconnaissance, and web security fundamentals.",
                  "Provide safe, pre-configured sandbox exercises.",
                  "Emphasize ethics, scope, and responsible disclosure.",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#34a853]" />
                    <span className="text-muted-foreground">{item}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card className="flex flex-col justify-between">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Shield className="size-4 text-primary" />
                Ethics & sandbox safety
              </CardTitle>
              <CardDescription className="leading-relaxed">
                All exercises take place inside isolated training sandboxes
                (such as the fictional Nexus Global Tech environment).
                Registration is free and requires no prior experience.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link
                href="/register"
                className={buttonVariants({ variant: "default" })}
              >
                Join Boot2Root
              </Link>
            </CardContent>
          </Card>
        </div>
      </main>

      <PublicFooter />
    </div>
  )
}
