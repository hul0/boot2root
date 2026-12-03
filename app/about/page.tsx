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

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-6">
        <div className="mb-10 flex max-w-3xl flex-col gap-3">
          <Badge variant="secondary" className="w-fit">
            GDGoC NSEC
          </Badge>
          <h1 className="text-3xl font-medium tracking-tight text-foreground">
            About Boot2Root
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            Boot2Root is a four-week hands-on cybersecurity learning initiative
            organised by {OFFICIAL_PROGRAMME_INFO.organiser}. It is built to
            give undergraduate students from any college or academic discipline a
            clear, structured, and ethical entry point into cybersecurity.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <BookOpen className="size-4 text-primary" />
                Programme objectives
              </CardTitle>
              <CardDescription>
                What we aim to help every participant build over four weeks.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="flex flex-col gap-3">
                {[
                  "Introduce participants to practical cybersecurity domains and career pathways.",
                  "Provide structured exposure to Information Gathering, OSINT, and web security.",
                  "Provide hands-on exercises in safe, pre-configured training environments.",
                  "Connect students with experienced practitioners and security researchers.",
                  "Emphasize responsible disclosure, ethics, and legal authorization standards.",
                  "Encourage continuing engagement through community discussions and CTF practice.",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#34a853]" />
                    <span className="text-muted-foreground">{item}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Shield className="size-4 text-primary" />
                Ethics and responsible learning
              </CardTitle>
              <CardDescription>
                Every practical activity takes place inside isolated, authorized
                training sandboxes.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4 text-sm leading-relaxed text-muted-foreground">
              <p>
                From Week 1 onward, Boot2Root emphasizes rules of engagement,
                scope boundaries, and legal authorization. Students practice
                reconnaissance and web application testing only against
                dedicated sandbox targets and fictional environments such as
                Nexus Global Tech.
              </p>
              <p>
                Registration and participation are free of cost, and no prior
                cybersecurity experience is required.
              </p>
              <div className="pt-2">
                <Link
                  href="/register"
                  className={buttonVariants({ variant: "default" })}
                >
                  Join Boot2Root
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <PublicFooter />
    </div>
  )
}
