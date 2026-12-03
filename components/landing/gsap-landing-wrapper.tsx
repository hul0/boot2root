"use client"

import * as React from "react"
import gsap from "gsap"
import { useGSAP } from "@gsap/react"
import { ScrollTrigger } from "gsap/ScrollTrigger"

gsap.registerPlugin(useGSAP, ScrollTrigger)

export function GsapLandingWrapper({
  children,
}: {
  children: React.ReactNode
}) {
  const containerRef = React.useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const heroItems = gsap.utils.toArray<HTMLElement>(".hero-stagger")
        if (heroItems.length > 0) {
          gsap.from(heroItems, {
            y: 18,
            opacity: 0,
            duration: 0.55,
            stagger: 0.08,
            ease: "power2.out",
            clearProps: "transform,opacity",
          })
        }

        const revealCards = gsap.utils.toArray<HTMLElement>(".reveal-card")
        if (revealCards.length > 0) {
          gsap.set(revealCards, { y: 20, opacity: 0 })
          ScrollTrigger.batch(revealCards, {
            start: "top 88%",
            once: true,
            onEnter: (batch) => {
              gsap.to(batch, {
                y: 0,
                opacity: 1,
                duration: 0.5,
                stagger: 0.08,
                ease: "power2.out",
                overwrite: true,
                clearProps: "transform,opacity",
              })
            },
          })
        }
      })
    },
    { scope: containerRef }
  )

  return <div ref={containerRef}>{children}</div>
}
