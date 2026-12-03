"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { LogIn } from "lucide-react"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { apiFetch } from "@/lib/client/api"
import {
  isFirebaseClientConfigured,
  signInWithGooglePopup,
} from "@/lib/firebase/client"

export function GoogleSignInButton({
  label = "Continue with Google",
  redirectAfterRegister = "/dashboard",
  redirectIfNew = "/register",
}: {
  label?: string
  redirectAfterRegister?: string
  redirectIfNew?: string
}) {
  const router = useRouter()
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  async function handleSignIn() {
    setError(null)
    if (!isFirebaseClientConfigured()) {
      setError(
        "Firebase Google Sign-In is not configured yet. Please check your environment variables."
      )
      return
    }

    setPending(true)
    try {
      const idToken = await signInWithGooglePopup()
      const res = await apiFetch<{
        authenticated?: boolean
        registered?: boolean
        error?: string
      }>("/api/auth/session", {
        method: "POST",
        body: JSON.stringify({ idToken }),
      })

      if (!res.ok) {
        setError(res.data.error ?? "Unable to sign in. Please try again.")
        return
      }

      router.push(res.data.registered ? redirectAfterRegister : redirectIfNew)
      router.refresh()
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Google sign-in was cancelled."
      if (message.includes("popup-closed-by-user")) {
        setError("Sign-in window was closed before completing authentication.")
      } else {
        setError("Unable to complete Google sign-in. Please try again.")
      }
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {error ? (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}
      <Button
        type="button"
        size="lg"
        className="w-full"
        disabled={pending}
        onClick={handleSignIn}
      >
        {pending ? <Spinner data-icon="inline-start" /> : <LogIn data-icon="inline-start" />}
        {pending ? "Signing in..." : label}
      </Button>
    </div>
  )
}
