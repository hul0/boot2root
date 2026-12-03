"use client"

import Image from "next/image"

import { GdgocLogo } from "@/components/brand/gdgoc-logo"
import LogoLoop, { type LogoItem } from "@/components/LogoLoop"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import {
  PROGRAMME_PARTNERS,
  type PartnerConfigItem,
} from "@/lib/content/partners"

function PartnerLogoOnly({ partner }: { partner: PartnerConfigItem }) {
  if (partner.id === "gdgoc-nsec") {
    return <GdgocLogo className="h-8 w-auto" />
  }

  if (partner.logoSrc) {
    return (
      <Image
        src={partner.logoSrc}
        alt={partner.name}
        width={40}
        height={40}
        className="size-9 object-contain"
      />
    )
  }

  return null
}

export function PartnersLogoLoop() {
  const logoItems: LogoItem[] = PROGRAMME_PARTNERS.map((partner) => ({
    href: partner.href,
    title: `${partner.name} — ${partner.role}`,
    ariaLabel: `${partner.name}: ${partner.role}`,
    node: (
      <Tooltip>
        <TooltipTrigger
          render={
            <a
              href={partner.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${partner.name} (${partner.role})`}
              className="inline-flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          }
        >
          <PartnerLogoOnly partner={partner} />
        </TooltipTrigger>
        <TooltipContent side="top" className="max-w-xs text-center">
          <p className="font-medium">{partner.name}</p>
          <p className="text-xs opacity-85">{partner.role}</p>
        </TooltipContent>
      </Tooltip>
    ),
  }))

  return (
    <section
      aria-label="Programme partners and ecosystem"
      className="py-8"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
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
          ariaLabel="Boot2Root partners and ecosystem"
        />
      </div>
    </section>
  )
}
