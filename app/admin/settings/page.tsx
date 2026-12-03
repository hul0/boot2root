import type { Metadata } from "next"

import { SettingsManager } from "@/components/admin/settings-manager"
import { requireAdmin } from "@/lib/auth/rbac"
import { query, queryOne } from "@/lib/db/pool"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Settings & roles | Admin",
}

export default async function AdminSettingsPage() {
  const ctx = await requireAdmin()

  const [progSetting, miniCtfSetting, ctfdIntegration, usersRes] =
    await Promise.all([
      queryOne<{ value: { state?: string; currentWeek?: number } }>(
        "SELECT value FROM event_settings WHERE key = 'programme_status'"
      ),
      queryOne<{
        value: { durationHours?: number; status?: string; ctfdUrl?: string | null }
      }>("SELECT value FROM event_settings WHERE key = 'mini_ctf'"),
      queryOne<{ config: { baseUrl?: string | null; apiToken?: string | null } }>(
        "SELECT config FROM external_integrations WHERE key = 'ctfd'"
      ),
      query<{ id: string; email: string; roles: string[] }>(
        `
        SELECT
          u.id,
          u.email,
          COALESCE(
            ARRAY_AGG(r.name) FILTER (WHERE r.name IS NOT NULL),
            ARRAY['participant']::TEXT[]
          ) AS roles
        FROM users u
        LEFT JOIN user_roles ur ON ur.user_id = u.id
        LEFT JOIN roles r ON r.id = ur.role_id
        GROUP BY u.id
        ORDER BY u.created_at DESC
        LIMIT 50
        `
      ),
    ])

  const users = usersRes.rows.map((u) => {
    const primaryRole = u.roles.includes("admin")
      ? "admin"
      : u.roles.includes("organizer")
        ? "organizer"
        : "participant"
    return {
      id: u.id,
      email: u.email,
      primaryRole,
    }
  })

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-medium tracking-tight text-foreground">
          Application settings & roles
        </h1>
        <p className="text-sm text-muted-foreground">
          Administrator-only configuration for Boot2Root and CTFd integration.
        </p>
      </div>

      <SettingsManager
        initialProgrammeState={progSetting?.value.state ?? "registration_open"}
        initialCurrentWeek={progSetting?.value.currentWeek ?? 1}
        initialMiniCtfDurationHours={miniCtfSetting?.value.durationHours ?? 24}
        initialMiniCtfStatus={miniCtfSetting?.value.status ?? "upcoming"}
        initialCtfdBaseUrl={
          ctfdIntegration?.config.baseUrl ??
          miniCtfSetting?.value.ctfdUrl ??
          null
        }
        hasCtfdToken={Boolean(ctfdIntegration?.config.apiToken)}
        users={users}
        currentAdminUserId={ctx.user.id}
      />
    </div>
  )
}
