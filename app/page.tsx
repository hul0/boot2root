import Image from "next/image"
import Link from "next/link"
import { ArrowRight, Award, BookOpen, Calendar, Flag } from "lucide-react"

import { Boot2RootFlagIcon } from "@/components/brand/boot2root-flag-icon"
import { GdgocLogo } from "@/components/brand/gdgoc-logo"
import { GoogleAccentBar } from "@/components/landing/google-accent-bar"
import { MiniCtfIllustrationSvg } from "@/components/landing/google-illustrations"
import { GsapLandingWrapper } from "@/components/landing/gsap-landing-wrapper"
import { InteractiveRoadmap } from "@/components/landing/interactive-roadmap"
import { PartnersLogoLoop } from "@/components/landing/partners-logo-loop"
import { SpeakersSection } from "@/components/landing/speakers-section"
import { StatsBento } from "@/components/landing/stats-bento"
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
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { OFFICIAL_FAQS } from "@/lib/content/brochure"
import {
  getPublicMiniCtfInfo,
  getPublicProgrammeWeeks,
  getPublicSessions,
} from "@/lib/db/queries/public"
import { getApprovedSponsors } from "@/lib/db/queries/sponsors"
import { formatSessionDate, formatSessionTime } from "@/lib/time"

export const dynamic = "force-dynamic"

export default async function HomePage() {
  const [weeks, sessions, miniCtf, sponsors] = await Promise.all([
    getPublicProgrammeWeeks(),
    getPublicSessions(),
    getPublicMiniCtfInfo(),
    getApprovedSponsors(),
  ])

  const nextSession = sessions[0] ?? null

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "EducationEvent",
    name: "Boot2Root: Four-Week Hands-On Cybersecurity Programme",
    description:
      "A four-week beginner-friendly cybersecurity programme organised by Google Developer Groups on Campus (GDGoC), Netaji Subhash Engineering College.",
    eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode",
    isAccessibleForFree: true,
    organizer: {
      "@type": "Organization",
      name: "Google Developer Groups on Campus (GDGoC), Netaji Subhash Engineering College",
    },
  }

  return (
    <div className="flex min-h-screen flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PublicHeader />

      <GsapLandingWrapper>
        <main className="flex-1">
          {/* 1. Hero Section + Partners LogoLoop */}
          <section className="border-b bg-card">
            <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-20">
              <div className="grid items-center gap-10 lg:grid-cols-12">
                <div className="flex flex-col gap-5 lg:col-span-7">
                  <div className="hero-stagger flex flex-wrap items-center gap-2">
                    <Badge variant="secondary" className="gap-1.5 px-3 py-1">
                      <Boot2RootFlagIcon className="size-5" />
                      boot2root
                    </Badge>
                    <Badge variant="outline" className="gap-1.5 px-3 py-1">
                      <GdgocLogo className="h-3.5" />
                      GDGoC NSEC
                    </Badge>
                  </div>

                  <h1 className="hero-stagger text-3xl font-medium tracking-tight text-foreground sm:text-5xl sm:leading-[1.12]">
                    Your first step into cybersecurity.
                  </h1>

                  <p className="hero-stagger max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                    A four-week hands-on programme covering fundamentals, OSINT,
                    web security, and a capstone Mini CTF.
                  </p>

                  <div className="hero-stagger flex flex-wrap items-center gap-3 pt-1">
                    <Link
                      href="/register"
                      className={buttonVariants({ variant: "default", size: "lg" })}
                    >
                      Register for free
                      <ArrowRight data-icon="inline-end" />
                    </Link>
                    <Link
                      href="/programme"
                      className={buttonVariants({ variant: "outline", size: "lg" })}
                    >
                      Explore curriculum
                    </Link>
                  </div>

                  <div className="hero-stagger pt-2">
                    <GoogleAccentBar className="max-w-xs" />
                  </div>
                </div>

                <div className="hero-stagger lg:col-span-5">
                  <div className="overflow-hidden rounded-2xl border bg-background p-2 shadow-xs">
                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl">
                      <Image
                        src="/images/hero-cybersecurity.jpg"
                        alt="Boot2Root beginner cybersecurity learning illustration"
                        fill
                        priority
                        className="object-cover"
                        sizes="(max-width: 1024px) 100vw, 480px"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <PartnersLogoLoop sponsors={sponsors} />

          {/* 2. Programme Overview Bento */}
          <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
            <div className="reveal-card mb-8 flex flex-col gap-1.5">
              <h2 className="text-2xl font-medium tracking-tight text-foreground">
                Programme overview
              </h2>
              <p className="text-sm text-muted-foreground sm:text-base">
                No prior cybersecurity experience required.
              </p>
            </div>

            <StatsBento miniCtfHours={miniCtf.durationHours} />
          </section>

          {/* 3. Four-Week Curriculum */}
          <section className="border-y bg-card">
            <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
              <div className="reveal-card mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div className="flex flex-col gap-1.5">
                  <h2 className="text-2xl font-medium tracking-tight text-foreground">
                    Four-week curriculum
                  </h2>
                  <p className="text-sm text-muted-foreground sm:text-base">
                    Click any week to view its full syllabus and sandbox lab.
                  </p>
                </div>
                <Link
                  href="/programme"
                  className={buttonVariants({ variant: "outline", size: "sm" })}
                >
                  Full syllabus
                </Link>
              </div>

              <InteractiveRoadmap weeks={weeks} />
            </div>
          </section>

          {/* 4. Seminar Speakers */}
          <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
            <div className="reveal-card mb-8 flex flex-col gap-1.5">
              <h2 className="text-2xl font-medium tracking-tight text-foreground">
                Seminar speakers
              </h2>
              <p className="text-sm text-muted-foreground sm:text-base">
                Industry practitioners guiding each weekly session.
              </p>
            </div>

            <SpeakersSection />
          </section>

          {/* 5. Mini CTF & Schedule Highlight */}
          <section className="border-y bg-card">
            <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
              <div className="grid gap-6 lg:grid-cols-12">
                <Card className="reveal-card overflow-hidden lg:col-span-8">
                  <div className="grid items-center gap-6 sm:grid-cols-12">
                    <div className="sm:col-span-7">
                      <CardHeader>
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant="secondary">Week 4 capstone</Badge>
                          <Badge variant="outline">
                            {miniCtf.durationHours}h · CTFd
                          </Badge>
                        </div>
                        <CardTitle className="flex items-center gap-2 pt-1 text-xl">
                          <Flag className="size-4 text-primary" />
                          {miniCtf.title}
                        </CardTitle>
                        <CardDescription className="text-sm leading-relaxed">
                          Individual Jeopardy-style competition with a live
                          scoreboard and winner recognition.
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="flex flex-wrap gap-2">
                        {miniCtf.categories.map((cat) => (
                          <Badge key={cat} variant="outline">
                            {cat}
                          </Badge>
                        ))}
                      </CardContent>
                    </div>
                    <div className="p-5 pt-0 sm:col-span-5 sm:pt-5">
                      <div className="overflow-hidden rounded-xl border">
                        <MiniCtfIllustrationSvg />
                      </div>
                    </div>
                  </div>
                </Card>

                <Card className="reveal-card flex flex-col justify-between lg:col-span-4">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <Calendar className="size-4 text-primary" />
                      Live schedule
                    </CardTitle>
                    <CardDescription>
                      {nextSession
                        ? `Next: ${nextSession.title} (${formatSessionDate(nextSession.startsAt)} · ${formatSessionTime(nextSession.startsAt)} IST)`
                        : "Confirmed session dates and webinar links are published in the participant portal."}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Link
                      href="/schedule"
                      className={buttonVariants({
                        variant: "outline",
                        size: "sm",
                      })}
                    >
                      View schedule
                      <ArrowRight data-icon="inline-end" />
                    </Link>
                  </CardContent>
                </Card>
              </div>
            </div>
          </section>

          {/* 6. Short FAQ + Organizer CTA */}
          <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
            <div className="reveal-card mb-6 flex items-end justify-between gap-4">
              <h2 className="text-2xl font-medium tracking-tight text-foreground">
                Frequently asked questions
              </h2>
              <Link
                href="/faq"
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                All FAQs
              </Link>
            </div>

            <Accordion className="reveal-card mb-12 w-full rounded-2xl border bg-card px-6">
              {OFFICIAL_FAQS.slice(0, 3).map((faq, index) => (
                <AccordionItem key={faq.question} value={`faq-${index}`}>
                  <AccordionTrigger className="text-left text-sm font-medium sm:text-base">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>

            <div className="reveal-card overflow-hidden rounded-2xl border bg-card">
              <GoogleAccentBar className="rounded-none" />
              <div className="grid items-center gap-8 p-6 sm:p-8 lg:grid-cols-12">
                <div className="flex flex-col gap-3 lg:col-span-7">
                  <div className="flex items-center gap-2 text-sm font-medium text-primary">
                    <Award className="size-4" />
                    Organised by GDGoC NSEC
                  </div>
                  <h2 className="text-xl font-medium text-foreground sm:text-2xl">
                    Ready to start your cybersecurity journey?
                  </h2>
                  <p className="max-w-lg text-sm text-muted-foreground">
                    Sign in with Google to register for free and access weekly
                    sessions and labs.
                  </p>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <Link
                      href="/register"
                      className={buttonVariants({ variant: "default" })}
                    >
                      Register now
                      <ArrowRight data-icon="inline-end" />
                    </Link>
                    <Link
                      href="/about"
                      className={buttonVariants({ variant: "outline" })}
                    >
                      <BookOpen data-icon="inline-start" />
                      About GDGoC NSEC
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-5">
                  <div className="relative aspect-video w-full overflow-hidden rounded-xl border bg-background">
                    <Image
                      src="/images/gdgoc-nsec-banner.jpg"
                      alt="GDGoC NSEC student developer community"
                      fill
                      className="object-cover"
                      sizes="(max-width: 1024px) 100vw, 460px"
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>
      </GsapLandingWrapper>

      <PublicFooter />
    </div>
  )
}
