import Link from "next/link"
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Compass,
  Flag,
  Layers,
  ShieldCheck,
  Users,
} from "lucide-react"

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
  OFFICIAL_PROGRAMME_INFO,
  SESSION_BREAKDOWN,
} from "@/lib/content/brochure"
import {
  getPublicMiniCtfInfo,
  getPublicProgrammeWeeks,
  getPublicSessions,
} from "@/lib/db/queries/public"
import { formatSessionDate, formatSessionTime } from "@/lib/time"

export const dynamic = "force-dynamic"

const WEEK_ACCENT_STYLES: Record<number, string> = {
  1: "text-[#1a73e8] dark:text-[#8ab4f8]",
  2: "text-[#1e8e3e] dark:text-[#81c995]",
  3: "text-[#b06000] dark:text-[#fdd663]",
  4: "text-[#d93025] dark:text-[#f28b82]",
}

export default async function HomePage() {
  const [weeks, sessions, miniCtf] = await Promise.all([
    getPublicProgrammeWeeks(),
    getPublicSessions(),
    getPublicMiniCtfInfo(),
  ])

  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader />

      <main className="flex-1">
        {/* 1. Hero Section */}
        <section className="border-b bg-card">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
            <div className="flex max-w-3xl flex-col gap-6">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="secondary">Four-week hands-on programme</Badge>
                <Badge variant="outline">Open to all undergraduates</Badge>
              </div>

              <h1 className="text-3xl font-medium tracking-tight text-foreground sm:text-5xl sm:leading-tight">
                Your first step into cybersecurity.
              </h1>

              <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
                Learn the fundamentals, investigate digital footprints, explore
                web security, and put your skills to the test through a
                four-week hands-on programme organised by Google Developer Groups
                on Campus (GDGoC), NSEC.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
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
            </div>
          </div>
        </section>

        {/* 2. Programme Overview */}
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="mb-8 flex flex-col gap-2">
            <h2 className="text-2xl font-medium tracking-tight text-foreground">
              Programme overview
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Designed for beginners with basic computer literacy and no prior
              cybersecurity experience required.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Calendar className="size-4 text-primary" />
                  Duration
                </CardTitle>
                <CardDescription>
                  4 weeks, one interactive online session per week (2 to 2.5
                  hours).
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Users className="size-4 text-primary" />
                  Eligibility
                </CardTitle>
                <CardDescription>
                  {OFFICIAL_PROGRAMME_INFO.eligibility}.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Compass className="size-4 text-primary" />
                  Format
                </CardTitle>
                <CardDescription>
                  {OFFICIAL_PROGRAMME_INFO.format}.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <ShieldCheck className="size-4 text-primary" />
                  Registration fee
                </CardTitle>
                <CardDescription>
                  {OFFICIAL_PROGRAMME_INFO.registrationFee}.{" "}
                  {OFFICIAL_PROGRAMME_INFO.prerequisites}
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </section>

        {/* 3. Four-Week Curriculum Cards */}
        <section className="border-y bg-card">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="flex flex-col gap-2">
                <h2 className="text-2xl font-medium tracking-tight text-foreground">
                  Four-week curriculum
                </h2>
                <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                  A progressive learning path from core security concepts to
                  reconnaissance, web security, and competitive problem solving.
                </p>
              </div>
              <Link
                href="/programme"
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                View full syllabus
              </Link>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {weeks.map((week) => (
                <Card key={week.weekNumber} className="flex flex-col">
                  <CardHeader>
                    <span
                      className={`text-xs font-medium ${WEEK_ACCENT_STYLES[week.weekNumber] ?? "text-primary"}`}
                    >
                      Week {week.weekNumber} · {week.theme}
                    </span>
                    <CardTitle className="text-lg">{week.title}</CardTitle>
                    <CardDescription>{week.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="mt-auto flex flex-col gap-3">
                    <div className="text-xs text-muted-foreground">
                      <span className="font-medium text-foreground">
                        Practical activity:
                      </span>{" "}
                      {week.practicalActivity}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* 4. What Participants Will Learn & Session Format */}
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="grid gap-8 lg:grid-cols-2">
            <div className="flex flex-col gap-4">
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
                  <li key={item} className="flex items-start gap-2.5 text-sm">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#34a853]" />
                    <span className="text-foreground">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Card>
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
                <div className="flex flex-col gap-2.5">
                  {SESSION_BREAKDOWN.map((seg) => (
                    <div
                      key={seg.segment}
                      className="flex items-start justify-between gap-4 border-b pb-2.5 last:border-b-0 last:pb-0"
                    >
                      <div className="flex flex-col gap-0.5">
                        <span className="text-sm font-medium text-foreground">
                          {seg.segment}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {seg.description}
                        </span>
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
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="flex flex-col gap-2">
                <h2 className="text-2xl font-medium tracking-tight text-foreground">
                  Session and webinar schedule
                </h2>
                <p className="text-sm text-muted-foreground sm:text-base">
                  All session times are displayed in India Standard Time
                  (Asia/Kolkata). Private meeting links are shared exclusively
                  inside the participant portal.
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
                  <Card key={session.id}>
                    <CardHeader>
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant="secondary">
                          Week {session.weekNumber}
                        </Badge>
                        <Badge variant="outline">{session.status}</Badge>
                      </div>
                      <CardTitle className="text-lg">{session.title}</CardTitle>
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
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">
                    Session dates are being finalized
                  </CardTitle>
                  <CardDescription>
                    Organizers publish confirmed session dates, speakers, and
                    webinar access links here and in your participant dashboard
                    prior to each weekly module.
                  </CardDescription>
                </CardHeader>
              </Card>
            )}
          </div>
        </section>

        {/* 6. Speaker Section */}
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="mb-8 flex flex-col gap-2">
            <h2 className="text-2xl font-medium tracking-tight text-foreground">
              Speaker profiles
            </h2>
            <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
              Four industry practitioners, researchers, and security specialists
              guide participants across each week of the programme.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {weeks.map((week) => (
              <Card key={week.weekNumber}>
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
            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary">Capstone competition</Badge>
                  <Badge variant="outline">
                    {miniCtf.durationHours} hours · Online
                  </Badge>
                </div>
                <CardTitle className="flex items-center gap-2 text-2xl">
                  <Flag className="size-5 text-primary" />
                  {miniCtf.title}
                </CardTitle>
                <CardDescription className="max-w-3xl text-sm leading-relaxed sm:text-base">
                  In Week 4, participants apply what they learned in an{" "}
                  {miniCtf.format.toLowerCase()} hosted on a dedicated CTFd
                  platform, featuring a live scoreboard and winner recognition.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap items-center gap-2">
                {miniCtf.categories.map((cat) => (
                  <Badge key={cat} variant="outline">
                    {cat}
                  </Badge>
                ))}
              </CardContent>
            </Card>
          </div>
        </section>

        {/* 8. FAQ Preview */}
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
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

          <Accordion className="w-full rounded-xl border bg-card px-6">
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

        {/* 9. Organizer Information */}
        <section className="border-t bg-card">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
            <div className="flex flex-col justify-between gap-6 rounded-xl border bg-background p-6 sm:flex-row sm:items-center sm:p-8">
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 text-sm font-medium text-primary">
                  <Award className="size-4" />
                  Organised by GDGoC NSEC
                </div>
                <h2 className="text-xl font-medium text-foreground sm:text-2xl">
                  Ready to start your cybersecurity journey?
                </h2>
                <p className="max-w-xl text-sm text-muted-foreground">
                  Sign in with your Google account to register for free, follow
                  the four-week curriculum, and access guided hands-on labs.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/register"
                  className={buttonVariants({ variant: "default" })}
                >
                  Register now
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
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  )
}
