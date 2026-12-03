import { queryOne } from "@/lib/db/pool"
import { sanitizeExternalUrl } from "@/lib/security/url"

export interface CtfScoreboardEntry {
  rank: number
  name: string
  score: number
}

export interface CtfAdapterResult {
  mode: "live" | "link_fallback" | "unconfigured"
  ctfdUrl: string | null
  entries: CtfScoreboardEntry[]
  durationHours: number
  status: string
}

export async function getMiniCtfStatus(): Promise<CtfAdapterResult> {
  const [miniCtfSetting, ctfdIntegration] = await Promise.all([
    queryOne<{
      value: { durationHours?: number; status?: string; ctfdUrl?: string | null }
    }>("SELECT value FROM event_settings WHERE key = 'mini_ctf'"),
    queryOne<{ config: { baseUrl?: string; apiToken?: string } }>(
      "SELECT config FROM external_integrations WHERE key = 'ctfd'"
    ),
  ])

  const durationHours = miniCtfSetting?.value.durationHours ?? 24
  const status = miniCtfSetting?.value.status ?? "upcoming"

  const rawBaseUrl =
    ctfdIntegration?.config.baseUrl ||
    miniCtfSetting?.value.ctfdUrl ||
    process.env.CTFD_BASE_URL ||
    null
  const ctfdUrl = sanitizeExternalUrl(rawBaseUrl)
  const apiToken =
    ctfdIntegration?.config.apiToken || process.env.CTFD_API_TOKEN || null

  if (!ctfdUrl) {
    return {
      mode: "unconfigured",
      ctfdUrl: null,
      entries: [],
      durationHours,
      status,
    }
  }

  if (!apiToken) {
    return {
      mode: "link_fallback",
      ctfdUrl,
      entries: [],
      durationHours,
      status,
    }
  }

  try {
    const endpoint = new URL("/api/v1/scoreboard", ctfdUrl).toString()
    const res = await fetch(endpoint, {
      headers: {
        Authorization: `Token ${apiToken}`,
        "Content-Type": "application/json",
      },
      next: { revalidate: 30 },
      signal: AbortSignal.timeout(4000),
    })

    if (!res.ok) {
      return {
        mode: "link_fallback",
        ctfdUrl,
        entries: [],
        durationHours,
        status,
      }
    }

    const payload = (await res.json()) as {
      data?: Array<{ pos?: number; name?: string; score?: number }>
    }
    const entries = (payload.data ?? [])
      .slice(0, 50)
      .map((item, idx) => ({
        rank: item.pos ?? idx + 1,
        name: item.name ?? "Participant",
        score: item.score ?? 0,
      }))

    return {
      mode: "live",
      ctfdUrl,
      entries,
      durationHours,
      status,
    }
  } catch {
    return {
      mode: "link_fallback",
      ctfdUrl,
      entries: [],
      durationHours,
      status,
    }
  }
}
