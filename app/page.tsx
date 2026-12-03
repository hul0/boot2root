import Image from "next/image"
import Link from "next/link"
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Flag,
  Layers,
} from "lucide-react"

import { GdgocLogo } from "@/components/brand/gdgoc-logo"
import { GoogleAccentBar } from "@/components/landing/google-accent-bar"
import { MiniCtfIllustrationSvg } from "@/components/landing/google-illustrations"
import { GsapLandingWrapper } from "@/components/landing/gsap-landing-wrapper"
import { InteractiveRoadmap } from "@/components/landing/interactive-roadmap"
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
import {
  OFFICIAL_FAQS,
  SESSION_BREAKDOWN,
} from "@/lib/content/brochure"
import {
  getPublicMiniCtfInfo,
  getPublicProgrammeWeeks,
  getPublicSessions,
} from "@/lib/db/queries/public"
import { formatSessionDate, formatSessionTime } from "@/lib/time"

export const dynamic = "force-dynamic"

const SEGMENT_DOT_COLORS = [
  "bg-[#4285f4]",
  "bg-[#ea4335]",
  "bg-[#fbbc05]",
  "bg-[#34a853]",
  "bg-[#4285f4]",
  "bg-[#34a853]",
  "bg-[#ea4335]",
] as const

export default async function HomePage() {
  const [weeks, sessions, miniCtf] = await Promise.all([
    getPublicProgrammeWeeks(),
    getPublicSessions(),
    getPublicMiniCtfInfo(),
  ])

  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader />

      <GsapLandingWrapper>
        <main className="flex-1">
          {/* 1. Hero Section */}
          <section className="border-b bg-card">
            <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-20">
              <div className="grid items-center gap-10 lg:grid-cols-12">
                <div className="flex flex-col gap-6 lg:col-span-7">
                  <div className="hero-stagger flex flex-wrap items-center gap-2">
                    <Badge variant="secondary" className="gap-1.5 px-3 py-1">
                      <GdgocLogo className="h-3.5" />
                      GDGoC NSEC
                    </Badge>
                    <Badge variant="outline">Four-week programme</Badge>
                    <Badge variant="outline">Free for undergraduates</Badge>
                  </div>

                  <h1 className="hero-stagger text-3xl font-medium tracking-tight text-foreground sm:text-5xl sm:leading-[1.12]">
                    Your first step into cybersecurity.
                  </h1>

                  <p className="hero-stagger max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                    Learn the fundamentals, investigate digital footprints,
                    explore web security, and put your skills to the test
                    through a four-week hands-on programme organised by Google
                    Developer Groups on Campus (GDGoC), NSEC.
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

          {/* 2. Programme Overview Bento (ReactBits CountUp + SpotlightCard) */}
          <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
            <div className="reveal-card mb-8 flex flex-col gap-2">
              <h2 className="text-2xl font-medium tracking-tight text-foreground">
                Programme overview
              </h2>
              <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                Designed for beginners with basic computer literacy and no prior
                cybersecurity experience required.
              </p>
            </div>

            <StatsBento miniCtfHours={miniCtf.durationHours} />
          </section>

          {/* 3. Interactive Four-Week Curriculum Showcase */}
          <section className="border-y bg-card">
            <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
              <div className="reveal-card mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div className="flex flex-col gap-2">
                  <h2 className="text-2xl font-medium tracking-tight text-foreground">
                    Four-week curriculum
                  </h2>
                  <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                    Select any week below to preview its learning objectives,
                    practical sandbox activity, and speaker profile.
                  </p>
                </div>
                <Link
                  href="/programme"
                  className={buttonVariants({ variant: "outline", size: "sm" })}
                >
                  View full syllabus
                </Link>
              </div>

              <InteractiveRoadmap weeks={weeks} />
            </div>
          </section>

          {/* 4. What Participants Will Learn & Session Structure */}
          <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
            <div className="grid gap-8 lg:grid-cols-2">
              <div className="reveal-card flex flex-col gap-4">
                <h2 className="text-2xl font-medium tracking-tight text-foreground">
                  What participants will learn
                </h2>
                <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                  Each week balances conceptual foundations with guided sandbox
                  exercises so beginners build real practical confidence.
                </p>
                <ul className="flex flex-col gap-3 pt-2">
                  {[
                    "Practical cybersecurity domains, defensive concepts, and career pathways.",
                    "Passive intelligence gathering, OSINT methodologies, and DNS/WHOIS analysis.",
                    "Web application request-response mechanics, OWASP Top 10 flaws, and Burp Suite.",
                    "Responsible disclosure, bug bounty program policies, and Jeopardy-style CTF workflows.",
                  ].map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 rounded-xl border bg-card p-3.5 text-sm"
                    >
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#34a853]" />
                      <span className="text-foreground">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Card className="reveal-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Layers className="size-4 text-primary" />
                    Standard 2-hour session structure
                  </CardTitle>
                  <CardDescription>
                    How each weekly online session is structured to pair theory
                    with hands-on practice.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-col gap-3">
                    {SESSION_BREAKDOWN.map((seg, idx) => (
                      <div
                        key={seg.segment}
                        className="flex items-start justify-between gap-4 border-b pb-2.5 last:border-b-0 last:pb-0"
                      >
                        <div className="flex items-start gap-2.5">
                          <span
                            className={`mt-1.5 size-2 shrink-0 rounded-full ${SEGMENT_DOT_COLORS[idx % SEGMENT_DOT_COLORS.length]}`}
                          />
                          <div className="flex flex-col gap-0.5">
                            <span className="text-sm font-medium text-foreground">
                              {seg.segment}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {seg.description}
                            </span>
                          </div>
                        </div>
                        <Badge variant="secondary" className="shrink-0">
                          {seg.duration}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </section>

          {/* 5. Session & Webinar Information */}
          <section className="border-y bg-card">
            <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
              <div className="reveal-card mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div className="flex flex-col gap-2">
                  <h2 className="text-2xl font-medium tracking-tight text-foreground">
                    Session and webinar schedule
                  </h2>
                  <p className="text-sm text-muted-foreground sm:text-base">
                    All session times are displayed in India Standard Time
                    (Asia/Kolkata). Private meeting links are shared
                    exclusively inside the participant portal.
                  </p>
                </div>
                <Link
                  href="/schedule"
                  className={buttonVariants({ variant: "outline", size: "sm" })}
                >
                  View full schedule
                </Link>
              </div>

              {sessions.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2">
                  {sessions.slice(0, 4).map((session) => (
                    <Card key={session.id} className="reveal-card">
                      <CardHeader>
                        <div className="flex items-center justify-between gap-2">
                          <Badge variant="secondary">
                            Week {session.weekNumber}
                          </Badge>
                          <Badge variant="outline">{session.status}</Badge>
                        </div>
                        <CardTitle className="text-lg">
                          {session.title}
                        </CardTitle>
                        <CardDescription>
                          {formatSessionDate(session.startsAt)} ·{" "}
                          {formatSessionTime(session.startsAt)} ·{" "}
                          {session.platform}
                        </CardDescription>
                      </CardHeader>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card className="reveal-card">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base">
                      <Calendar className="size-4 text-primary" />
                      Session dates are being finalized
                    </CardTitle>
                    <CardDescription>
                      Organizers publish confirmed session dates, speakers, and
                      webinar access links here and in your participant
                      dashboard prior to each weekly module.
                    </CardDescription>
                  </CardHeader>
                </Card>
              )}
            </div>
          </section>

          {/* 6. Speaker Section */}
          <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
            <div className="reveal-card mb-8 flex flex-col gap-2">
              <h2 className="text-2xl font-medium tracking-tight text-foreground">
                Speaker profiles
              </h2>
              <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
                Four industry practitioners, researchers, and security
                specialists guide participants across each week of the
                programme.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {weeks.map((week) => (
                <Card key={week.weekNumber} className="reveal-card">
                  <CardHeader>
                    <Badge variant="secondary" className="w-fit">
                      Week {week.weekNumber}
                    </Badge>
                    <CardTitle className="text-base">
                      {week.speakerProfile}
                    </CardTitle>
                    <CardDescription>{week.title}</CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </section>

          {/* 7. Final Mini CTF Introduction */}
          <section className="border-y bg-card">
            <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
              <Card className="reveal-card overflow-hidden">
                <div className="grid items-center gap-6 lg:grid-cols-12">
                  <div className="lg:col-span-7">
                    <CardHeader>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="secondary">Capstone competition</Badge>
                        <Badge variant="outline">
                          {miniCtf.durationHours} hours · Online
                        </Badge>
                      </div>
                      <CardTitle className="flex items-center gap-2 pt-1 text-2xl">
                        <Flag className="size-5 text-primary" />
                        {miniCtf.title}
                      </CardTitle>
                      <CardDescription className="max-w-2xl text-sm leading-relaxed sm:text-base">
                        In Week 4, participants apply what they learned in an{" "}
                        {miniCtf.format.toLowerCase()} hosted on a dedicated
                        CTFd platform, featuring a live scoreboard and winner
                        recognition.
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-wrap items-center gap-2">
                      {miniCtf.categories.map((cat) => (
                        <Badge key={cat} variant="outline">
                          {cat}
                        </Badge>
                      ))}
                    </CardContent>
                  </div>
                  <div className="p-6 pt-0 lg:col-span-5 lg:pt-6">
                    <div className="overflow-hidden rounded-xl border">
                      <MiniCtfIllustrationSvg />
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          </section>

          {/* 8. FAQ Preview */}
          <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
            <div className="reveal-card mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="flex flex-col gap-2">
                <h2 className="text-2xl font-medium tracking-tight text-foreground">
                  Frequently asked questions
                </h2>
                <p className="text-sm text-muted-foreground sm:text-base">
                  Everything you need to know before getting started.
                </p>
              </div>
              <Link
                href="/faq"
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                View all FAQs
              </Link>
            </div>

            <Accordion className="reveal-card w-full rounded-2xl border bg-card px-6">
              {OFFICIAL_FAQS.slice(0, 4).map((faq, index) => (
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
          </section>

          {/* 9. Organizer Information with Community Banner */}
          <section className="border-t bg-card">
            <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
              <div className="reveal-card overflow-hidden rounded-2xl border bg-background">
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
                    <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
                      Sign in with your Google account to register for free,
                      follow the four-week curriculum, and access guided
                      hands-on labs alongside fellow undergraduate learners.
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
                    <div className="relative aspect-video w-full overflow-hidden rounded-xl border bg-card">
                      <Image
                        src="/images/gdgoc-nsec-banner.jpg"
                        alt="GDGoC NSEC student developer community collaborating"
                        fill
                        className="object-cover"
                        sizes="(max-width: 1024px) 100vw, 460px"
                      />
                    </div>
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
