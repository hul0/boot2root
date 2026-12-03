import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app"
import {
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type Auth,
} from "firebase/auth"

function getFirebaseConfig() {
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY
  const authDomain = process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID
  const appId = process.env.NEXT_PUBLIC_FIREBASE_APP_ID

  if (!apiKey || !authDomain || !projectId || !appId) {
    return null
  }

  return { apiKey, authDomain, projectId, appId }
}

export function isFirebaseClientConfigured(): boolean {
  return getFirebaseConfig() !== null
}

function getClientApp(): FirebaseApp {
  if (getApps().length > 0) {
    return getApp()
  }
  const config = getFirebaseConfig()
  if (!config) {
    throw new Error(
      "Firebase client configuration is missing. Check NEXT_PUBLIC_FIREBASE_* environment variables."
    )
  }
  return initializeApp(config)
}

export function getClientAuth(): Auth {
  return getAuth(getClientApp())
}

function createGoogleProvider(): GoogleAuthProvider {
  const provider = new GoogleAuthProvider()
  provider.setCustomParameters({ prompt: "select_account" })
  return provider
}

export async function signInWithGooglePopup(): Promise<string> {
  const auth = getClientAuth()
  const credential = await signInWithPopup(auth, createGoogleProvider())
  return credential.user.getIdToken(true)
}

export async function signInWithGoogleRedirect(): Promise<void> {
  const auth = getClientAuth()
  await signInWithRedirect(auth, createGoogleProvider())
}

export async function consumeGoogleRedirectResult(): Promise<string | null> {
  if (!isFirebaseClientConfigured()) return null
  const auth = getClientAuth()
  const credential = await getRedirectResult(auth)
  if (!credential) return null
  return credential.user.getIdToken(true)
}

export async function signOutFirebaseClient(): Promise<void> {
  if (!isFirebaseClientConfigured()) return
  try {
    const auth = getClientAuth()
    await signOut(auth)
  } catch {
    // Ignore client sign-out errors if session already cleared
  }
}
