"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  Bell,
  BookOpen,
  Calendar,
  Flag,
  LayoutDashboard,
  LogOut,
  Menu,
  Shield,
  Trophy,
  User,
} from "lucide-react"

import { Boot2RootFlagIcon } from "@/components/brand/boot2root-flag-icon"
import { ThemeToggle } from "@/components/theme-toggle"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { apiFetch } from "@/lib/client/api"
import { signOutFirebaseClient } from "@/lib/firebase/client"
import { cn } from "@/lib/utils"

const DASHBOARD_LINKS = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/learning", label: "Learning programme", icon: BookOpen },
  { href: "/dashboard/sessions", label: "Sessions", icon: Calendar },
  { href: "/dashboard/challenges", label: "Challenges", icon: Flag },
  { href: "/dashboard/leaderboard", label: "Leaderboard", icon: Trophy },
  { href: "/dashboard/announcements", label: "Announcements", icon: Bell },
  { href: "/dashboard/profile", label: "My profile", icon: User },
] as const

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() ?? "")
    .join("") || "U"
}

export function DashboardShell({
  children,
  participantName,
  userEmail,
  avatarUrl,
  showAdminLink,
}: {
  children: React.ReactNode
  participantName: string
  userEmail: string
  avatarUrl: string | null
  showAdminLink: boolean
}) {
  const pathname = usePathname()
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = React.useState(false)

  async function handleSignOut() {
    await apiFetch("/api/auth/logout", { method: "POST" })
    await signOutFirebaseClient()
    router.push("/")
    router.refresh()
  }

  function renderNavLinks(onNavigate?: () => void) {
    return (
      <nav aria-label="Participant navigation" className="flex flex-col gap-1">
        {DASHBOARD_LINKS.map((item) => {
          const Icon = item.icon
          const active =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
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

        {showAdminLink ? (
          <Link
            href="/admin"
            onClick={onNavigate}
            className="mt-3 flex items-center gap-3 rounded-lg border px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            <Shield className="size-4 shrink-0 text-primary" />
            <span>Organizer admin</span>
          </Link>
        ) : null}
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
                    aria-label="Open participant menu"
                  />
                }
              >
                <Menu />
              </SheetTrigger>
              <SheetContent side="left" className="w-72">
                <SheetHeader>
                  <SheetTitle className="flex items-center gap-2 text-left">
                    <Boot2RootFlagIcon className="size-7" />
                    <span>
                      boot<span className="text-[#4285f4]">2</span>root
                    </span>
                  </SheetTitle>
                </SheetHeader>
                <div className="mt-6">
                  {renderNavLinks(() => setMobileOpen(false))}
                </div>
              </SheetContent>
            </Sheet>

            <Link href="/dashboard" className="flex items-center gap-2.5">
              <Boot2RootFlagIcon className="size-8" />
              <div className="flex flex-col">
                <span className="text-sm font-medium leading-tight text-foreground">
                  boot<span className="text-[#4285f4]">2</span>root
                </span>
                <span className="text-xs text-muted-foreground">
                  Participant portal
                </span>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="ghost"
                    className="flex items-center gap-2 rounded-full px-2"
                    aria-label="Account menu"
                  />
                }
              >
                <Avatar className="size-8">
                  {avatarUrl ? (
                    <AvatarImage src={avatarUrl} alt={participantName} />
                  ) : null}
                  <AvatarFallback>
                    {getInitials(participantName)}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden text-sm font-medium sm:inline">
                  {participantName}
                </span>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="flex flex-col gap-0.5">
                    <span className="font-medium">{participantName}</span>
                    <span className="text-xs font-normal text-muted-foreground">
                      {userEmail}
                    </span>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem
                    onClick={() => router.push("/dashboard/profile")}
                  >
                    <User />
                    <span>My profile</span>
                  </DropdownMenuItem>
                  {showAdminLink ? (
                    <DropdownMenuItem onClick={() => router.push("/admin")}>
                      <Shield />
                      <span>Organizer admin</span>
                    </DropdownMenuItem>
                  ) : null}
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem onClick={handleSignOut}>
                    <LogOut />
                    <span>Sign out</span>
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-7xl flex-1 gap-6 px-4 py-6 sm:px-6">
        <aside className="hidden w-60 shrink-0 lg:block">
          <div className="sticky top-22 rounded-xl border bg-card p-3">
            {renderNavLinks()}
          </div>
        </aside>

        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  )
}
