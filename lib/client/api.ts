export async function apiFetch<T = unknown>(
  url: string,
  options: RequestInit = {}
): Promise<{ ok: boolean; status: number; data: T }> {
  const headers = new Headers(options.headers)
  if (!headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json")
  }
  const method = (options.method ?? "GET").toUpperCase()
  if (method !== "GET" && method !== "HEAD" && method !== "OPTIONS") {
    headers.set("x-b2r-csrf", "1")
  }

  const response = await fetch(url, {
    ...options,
    headers,
    credentials: "same-origin",
  })

  const data = (await response.json().catch(() => ({}))) as T
  return { ok: response.ok, status: response.status, data }
}
