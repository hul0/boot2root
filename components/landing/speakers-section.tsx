"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { useTheme } from "next-themes"

import ProfileCard from "@/components/ProfileCard"
import { SEMINAR_SPEAKERS } from "@/lib/content/speakers"

const emptySubscribe = () => () => {}

export function SpeakersSection() {
  const router = useRouter()
  const { resolvedTheme } = useTheme()
  const mounted = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  )

  const themeMode: "light" | "dark" =
    mounted && resolvedTheme === "dark" ? "dark" : "light"

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
      {SEMINAR_SPEAKERS.map((speaker) => (
        <div
          key={speaker.id}
          className="reveal-card flex min-w-0 justify-center"
        >
          <ProfileCard
            avatarUrl={speaker.avatarUrl}
            miniAvatarUrl={speaker.avatarUrl}
            name={speaker.name}
            title={speaker.title}
            handle={speaker.handle}
            status={speaker.status}
            statusColor={speaker.statusColor}
            theme={themeMode}
            contactText="Connect"
            onContactClick={() => router.push("/programme")}
            className="w-full! max-w-[320px]"
          />
        </div>
      ))}
    </div>
  )
}
