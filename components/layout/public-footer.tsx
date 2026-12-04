import Link from "next/link"

import { GdgocLogo } from "@/components/brand/gdgoc-logo"
import { Separator } from "@/components/ui/separator"

export function PublicFooter() {
  return (
    <footer className="border-t bg-card">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col gap-3 sm:col-span-2">
            <div className="flex items-center gap-3">
              <GdgocLogo className="h-6" />
              <span className="text-base font-medium text-foreground">
                Boot2Root
              </span>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              Four-week hands-on cybersecurity programme organised by Google
              Developer Groups on Campus (GDGoC), Netaji Subhash Engineering
              College (NSEC).
            </p>
          </div>

          <div className="flex flex-col gap-2.5">
            <h3 className="text-sm font-medium text-foreground">Programme</h3>
            <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
              <li>
                <Link href="/programme" className="hover:text-foreground">
                  Four-week curriculum
                </Link>
              </li>
              <li>
                <Link href="/schedule" className="hover:text-foreground">
                  Session schedule
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-foreground">
                  About Boot2Root
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-foreground">
                  Frequently asked questions
                </Link>
              </li>
              <li>
                <Link href="/sponsor" className="hover:text-foreground">
                  Sponsor this event
                </Link>
              </li>
            </ul>
          </div>

          <div className="flex flex-col gap-2.5">
            <h3 className="text-sm font-medium text-foreground">
              Participation
            </h3>
            <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
              <li>
                <Link href="/register" className="hover:text-foreground">
                  Register for free
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-foreground">
                  Participant sign in
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-foreground">
                  Participant portal
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <Separator className="my-8" />

        <div className="flex flex-col justify-between gap-3 text-xs text-muted-foreground sm:flex-row sm:items-center">
          <p>
            Google Developer Groups on Campus (GDGoC), Netaji Subhash
            Engineering College
          </p>
          <p>Free undergraduate cybersecurity learning initiative</p>
        </div>
      </div>
    </footer>
  )
}
