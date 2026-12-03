"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { LogIn } from "lucide-react"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { apiFetch } from "@/lib/client/api"
import {
  consumeGoogleRedirectResult,
  isFirebaseClientConfigured,
  signInWithGooglePopup,
  signInWithGoogleRedirect,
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
  const [offerRedirect, setOfferRedirect] = React.useState(false)

  const exchangeTokenForSession = React.useCallback(
    async (idToken: string) => {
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
    },
    [redirectAfterRegister, redirectIfNew, router]
  )

  React.useEffect(() => {
    let active = true
    async function checkRedirect() {
      try {
        const idToken = await consumeGoogleRedirectResult()
        if (idToken && active) {
          setPending(true)
          await exchangeTokenForSession(idToken)
        }
      } catch (err) {
        console.error("[auth] Redirect result error:", err)
      } finally {
        if (active) setPending(false)
      }
    }
    void checkRedirect()
    return () => {
      active = false
    }
  }, [exchangeTokenForSession])

  async function handleSignIn() {
    setError(null)
    setOfferRedirect(false)
    if (!isFirebaseClientConfigured()) {
      setError(
        "Firebase Google Sign-In is not configured yet. Please check your environment variables."
      )
      return
    }

    setPending(true)
    try {
      const idToken = await signInWithGooglePopup()
      await exchangeTokenForSession(idToken)
    } catch (err) {
      const code =
        typeof err === "object" && err !== null && "code" in err
          ? String((err as { code: unknown }).code)
          : ""
      console.error("[auth] Google sign-in error:", code || err)

      if (
        code === "auth/popup-closed-by-user" ||
        code === "auth/popup-blocked" ||
        code === "auth/cancelled-popup-request"
      ) {
        setOfferRedirect(true)
        setError(
          "The Google sign-in popup was closed or blocked. You can retry or use full-page sign-in below."
        )
      } else if (code === "auth/unauthorized-domain") {
        setError(
          "This domain is not authorized in Firebase Authentication. Add localhost to Authorized Domains in Firebase Console."
        )
      } else {
        setError("Unable to complete Google sign-in. Please try again.")
      }
    } finally {
      setPending(false)
    }
  }

  async function handleRedirectSignIn() {
    setError(null)
    setPending(true)
    try {
      await signInWithGoogleRedirect()
    } catch (err) {
      console.error("[auth] Google redirect sign-in error:", err)
      setError("Unable to start full-page Google sign-in.")
      setPending(false)
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {error ? (
        <Alert variant="destructive">
          <AlertDescription className="flex flex-col gap-2">
            <span>{error}</span>
            {offerRedirect ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={pending}
                onClick={handleRedirectSignIn}
                className="w-fit"
              >
                Use full-page Google sign-in
              </Button>
            ) : null}
          </AlertDescription>
        </Alert>
      ) : null}
      <Button
        type="button"
        size="lg"
        className="w-full"
        disabled={pending}
        onClick={handleSignIn}
      >
        {pending ? (
          <Spinner data-icon="inline-start" />
        ) : (
          <LogIn data-icon="inline-start" />
        )}
        {pending ? "Signing in..." : label}
      </Button>
    </div>
  )
}
