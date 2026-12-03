import type { Metadata } from "next"
import Link from "next/link"

import { PublicFooter } from "@/components/layout/public-footer"
import { PublicHeader } from "@/components/layout/public-header"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { OFFICIAL_FAQS } from "@/lib/content/brochure"

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Frequently asked questions about eligibility, registration, sessions, and the Mini CTF.",
}

export default function FaqPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6">
        <div className="mb-8 flex flex-col gap-2">
          <Badge variant="secondary" className="w-fit">
            Support & answers
          </Badge>
          <h1 className="text-3xl font-medium tracking-tight text-foreground">
            Frequently asked questions
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            Plain-English answers for students joining Boot2Root for the first
            time.
          </p>
        </div>

        <Accordion className="w-full rounded-xl border bg-card px-6">
          {OFFICIAL_FAQS.map((faq, index) => (
            <AccordionItem key={faq.question} value={`item-${index}`}>
              <AccordionTrigger className="text-left text-sm font-medium sm:text-base">
                {faq.question}
              </AccordionTrigger>
              <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-card p-6">
          <div className="flex flex-col gap-1">
            <h2 className="text-base font-medium text-foreground">
              Ready to register?
            </h2>
            <p className="text-sm text-muted-foreground">
              Sign in with Google to complete your free participant registration.
            </p>
          </div>
          <Link
            href="/register"
            className={buttonVariants({ variant: "default" })}
          >
            Register for free
          </Link>
        </div>
      </main>

      <PublicFooter />
    </div>
  )
}
