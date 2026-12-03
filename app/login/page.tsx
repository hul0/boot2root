import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"

import { GoogleSignInButton } from "@/components/auth/google-signin-button"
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
  title: "Sign in",
  description: "Sign in to your Boot2Root participant account with Google.",
}

export default async function LoginPage() {
  const ctx = await getSessionContext()
  if (ctx) {
    redirect(ctx.participant ? "/dashboard" : "/register")
  }

  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader />
      <main className="mx-auto flex w-full max-w-md flex-1 items-center px-4 py-16">
        <Card className="w-full">
          <CardHeader>
            <CardTitle className="text-2xl">Sign in to Boot2Root</CardTitle>
            <CardDescription>
              Use your Google account to access your participant dashboard,
              sessions, and weekly challenges.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <GoogleSignInButton />
          </CardContent>
          <CardFooter className="text-xs text-muted-foreground">
            New to Boot2Root?{" "}
            <Link href="/register" className="ml-1 text-primary hover:underline">
              Register for free
            </Link>
          </CardFooter>
        </Card>
      </main>
      <PublicFooter />
    </div>
  )
}
