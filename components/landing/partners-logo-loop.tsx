"use client"

import Link from "next/link"
import { ArrowRight, Handshake } from "lucide-react"

import LogoLoop, { type LogoItem } from "@/components/LogoLoop"
import { buttonVariants } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import type { PublicSponsorItem } from "@/lib/db/queries/sponsors"

function SponsorVisual({ sponsor }: { sponsor: PublicSponsorItem }) {
  const content = sponsor.hasIcon ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/api/sponsors/${sponsor.id}/icon`}
      alt={sponsor.orgName}
      className="h-9 w-auto max-w-[120px] object-contain"
    />
  ) : (
    <Handshake className="size-8 text-primary" />
  )

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          sponsor.websiteUrl ? (
            <a
              href={sponsor.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={sponsor.orgName}
              className="inline-flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          ) : (
            <span
              tabIndex={0}
              aria-label={sponsor.orgName}
              className="inline-flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          )
        }
      >
        {content}
      </TooltipTrigger>
      <TooltipContent side="top" className="text-center">
        <p className="font-medium">{sponsor.orgName}</p>
      </TooltipContent>
    </Tooltip>
  )
}

export function PartnersLogoLoop({
  sponsors,
}: {
  sponsors: PublicSponsorItem[]
}) {
  if (sponsors.length === 0) {
    return (
      <section aria-label="Event sponsors" className="border-b bg-background py-6">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
            <Handshake className="size-4 text-primary" />
            <span>Be the first to sponsor our event.</span>
          </div>
          <Link
            href="/sponsor"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Sponsor this event
            <ArrowRight data-icon="inline-end" />
          </Link>
        </div>
      </section>
    )
  }

  const logoItems: LogoItem[] = sponsors.map((sponsor) => ({
    href: sponsor.websiteUrl ?? undefined,
    title: sponsor.orgName,
    ariaLabel: sponsor.orgName,
    node: <SponsorVisual sponsor={sponsor} />,
  }))

  return (
    <section aria-label="Event sponsors" className="border-b bg-background py-8">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-medium text-muted-foreground">
            Event sponsors
          </span>
          <Link
            href="/sponsor"
            className="text-xs font-medium text-primary hover:underline"
          >
            Sponsor this event
          </Link>
        </div>

        {sponsors.length >= 5 ? (
          <LogoLoop
            logos={logoItems}
            speed={50}
            direction="left"
            logoHeight={36}
            gap={48}
            pauseOnHover
            scaleOnHover
            fadeOut
            fadeOutColor="var(--background)"
            ariaLabel="Boot2Root event sponsors"
          />
        ) : (
          <div className="flex flex-wrap items-center justify-center gap-10 py-2">
            {sponsors.map((sponsor) => (
              <SponsorVisual key={sponsor.id} sponsor={sponsor} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
