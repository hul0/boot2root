import { redirect } from "next/navigation"
import { NextResponse } from "next/server"

import { verifyCsrf } from "@/lib/auth/csrf"
import {
  getSessionContext,
  type RoleName,
  type SessionContext,
  type SessionParticipant,
} from "@/lib/auth/session"

export function hasRole(ctx: SessionContext, role: RoleName): boolean {
  return ctx.user.roles.includes(role)
}

export function isOrganizerOrAdmin(ctx: SessionContext): boolean {
  return hasRole(ctx, "organizer") || hasRole(ctx, "admin")
}

export function isAdmin(ctx: SessionContext): boolean {
  return hasRole(ctx, "admin")
}

// Page-level Server Component guards
export async function requireUser(): Promise<SessionContext> {
  const ctx = await getSessionContext()
  if (!ctx) {
    redirect("/login")
  }
  return ctx
}

export async function requireParticipant(): Promise<{
  ctx: SessionContext
  participant: SessionParticipant
}> {
  const ctx = await requireUser()
  if (!ctx.participant) {
    redirect("/register")
  }
  return { ctx, participant: ctx.participant }
}

export async function requireOrganizer(): Promise<SessionContext> {
  const ctx = await requireUser()
  if (!isOrganizerOrAdmin(ctx)) {
    redirect("/dashboard")
  }
  return ctx
}

export async function requireAdmin(): Promise<SessionContext> {
  const ctx = await requireUser()
  if (!isAdmin(ctx)) {
    redirect("/admin")
  }
  return ctx
}

// API Route Handler guards
export type ApiGuardResult<T> =
  | { ok: true; data: T }
  | { ok: false; response: NextResponse }

export async function requireApiUser(
  request?: Request
): Promise<ApiGuardResult<SessionContext>> {
  if (request && !verifyCsrf(request)) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Invalid CSRF validation." },
        { status: 403 }
      ),
    }
  }

  const ctx = await getSessionContext()
  if (!ctx) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      ),
    }
  }

  return { ok: true, data: ctx }
}

export async function requireApiParticipant(
  request?: Request
): Promise<
  ApiGuardResult<{ ctx: SessionContext; participant: SessionParticipant }>
> {
  const auth = await requireApiUser(request)
  if (!auth.ok) return auth

  if (!auth.data.participant) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Participant registration required." },
        { status: 403 }
      ),
    }
  }

  return {
    ok: true,
    data: { ctx: auth.data, participant: auth.data.participant },
  }
}

export async function requireApiOrganizer(
  request?: Request
): Promise<ApiGuardResult<SessionContext>> {
  const auth = await requireApiUser(request)
  if (!auth.ok) return auth

  if (!isOrganizerOrAdmin(auth.data)) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Organizer privileges required." },
        { status: 403 }
      ),
    }
  }

  return auth
}

export async function requireApiAdmin(
  request?: Request
): Promise<ApiGuardResult<SessionContext>> {
  const auth = await requireApiUser(request)
  if (!auth.ok) return auth

  if (!isAdmin(auth.data)) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Administrator privileges required." },
        { status: 403 }
      ),
    }
  }

  return auth
}
