"use client"

import * as React from "react"
import { useTheme } from "next-themes"

import SpotlightCard, { type SpotlightCardProps } from "@/components/SpotlightCard"
import { cn } from "@/lib/utils"

const emptySubscribe = () => () => {}

export function ThemedSpotlightCard({
  className,
  children,
  spotlightColor = "#4285f4",
  ...props
}: SpotlightCardProps) {
  const { resolvedTheme } = useTheme()
  const mounted = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  )

  const themeMode: "light" | "dark" =
    mounted && resolvedTheme === "dark" ? "dark" : "light"

  return (
    <SpotlightCard
      theme={themeMode}
      spotlightColor={spotlightColor}
      intensity={themeMode === "dark" ? 0.14 : 0.18}
      borderGlow={0.45}
      flare={false}
      grain={0}
      className={cn(
        "rounded-2xl border bg-card p-6 text-card-foreground shadow-xs",
        className
      )}
      {...props}
    >
      {children}
    </SpotlightCard>
  )
}
