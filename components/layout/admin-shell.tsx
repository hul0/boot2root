"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  ArrowLeft,
  Bell,
  Calendar,
  ClipboardList,
  Flag,
  Handshake,
  LayoutDashboard,
  Menu,
  ScrollText,
  Settings,
  Trophy,
  Users,
} from "lucide-react"

import { Boot2RootFlagIcon } from "@/components/brand/boot2root-flag-icon"
import { ThemeToggle } from "@/components/theme-toggle"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { cn } from "@/lib/utils"

const ADMIN_LINKS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/participants", label: "Participants", icon: Users },
  { href: "/admin/sessions", label: "Sessions", icon: Calendar },
  { href: "/admin/challenges", label: "Challenges", icon: Flag },
  { href: "/admin/submissions", label: "Submissions", icon: ClipboardList },
  { href: "/admin/leaderboard", label: "Leaderboard", icon: Trophy },
  { href: "/admin/announcements", label: "Announcements", icon: Bell },
  { href: "/admin/sponsors", label: "Sponsors", icon: Handshake },
  { href: "/admin/settings", label: "Settings & roles", icon: Settings },
  { href: "/admin/audit-logs", label: "Audit logs", icon: ScrollText },
] as const

export function AdminShell({
  children,
  userEmail,
  isAdmin,
}: {
  children: React.ReactNode
  userEmail: string
  isAdmin: boolean
}) {
  const pathname = usePathname()
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = React.useState(false)

  function renderNav(onNavigate?: () => void) {
    return (
      <nav aria-label="Admin navigation" className="flex flex-col gap-1">
        {ADMIN_LINKS.map((item) => {
          const Icon = item.icon
          const active =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-accent text-accent-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <Icon className="size-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          )
        })}

        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-4 justify-start"
          onClick={() => {
            onNavigate?.()
            router.push("/dashboard")
          }}
        >
          <ArrowLeft data-icon="inline-start" />
          Participant view
        </Button>
      </nav>
    )
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-40 border-b bg-card">
        <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon"
                    className="lg:hidden"
                    aria-label="Open admin menu"
                  />
                }
              >
                <Menu />
              </SheetTrigger>
              <SheetContent side="left" className="w-72">
                <SheetHeader>
                  <SheetTitle className="flex items-center gap-2 text-left">
                    <Boot2RootFlagIcon className="size-7" />
                    <span>Organizer admin</span>
                  </SheetTitle>
                </SheetHeader>
                <div className="mt-6">
                  {renderNav(() => setMobileOpen(false))}
                </div>
              </SheetContent>
            </Sheet>

            <Link href="/admin" className="flex items-center gap-2.5">
              <Boot2RootFlagIcon className="size-8" />
              <div className="flex flex-col">
                <span className="text-sm font-medium leading-tight text-foreground">
                  boot<span className="text-[#4285f4]">2</span>root Admin
                </span>
                <span className="text-xs text-muted-foreground">
                  {isAdmin ? "Administrator" : "Organizer"} · {userEmail}
                </span>
              </div>
            </Link>
          </div>

          <ThemeToggle />
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-7xl flex-1 gap-6 px-4 py-6 sm:px-6">
        <aside className="hidden w-60 shrink-0 lg:block">
          <div className="sticky top-22 rounded-xl border bg-card p-3">
            {renderNav()}
          </div>
        </aside>

        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  )
}
