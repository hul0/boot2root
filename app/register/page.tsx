import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"

import { RegisterFlow } from "@/components/auth/register-flow"
import { PublicFooter } from "@/components/layout/public-footer"
import { PublicHeader } from "@/components/layout/public-header"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { getSessionContext } from "@/lib/auth/session"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Register",
  description:
    "Register for free for the Boot2Root four-week cybersecurity programme.",
}

export default async function RegisterPage() {
  const ctx = await getSessionContext()
  if (ctx?.participant) {
    redirect("/dashboard")
  }

  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader />
      <main className="mx-auto flex w-full max-w-lg flex-1 items-center px-4 py-14">
        <Card className="w-full">
          <CardHeader>
            <CardTitle className="text-2xl">Register for Boot2Root</CardTitle>
            <CardDescription>
              Free for undergraduate students from all colleges and disciplines.
              No prior cybersecurity experience required.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <RegisterFlow
              isAuthenticated={Boolean(ctx)}
              authenticatedEmail={ctx?.user.email ?? null}
              defaultName={ctx?.user.displayName ?? null}
            />
          </CardContent>
          <CardFooter className="text-xs text-muted-foreground">
            Already registered?{" "}
            <Link href="/login" className="ml-1 text-primary hover:underline">
              Sign in here
            </Link>
          </CardFooter>
        </Card>
      </main>
      <PublicFooter />
    </div>
  )
}
