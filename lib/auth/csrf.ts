export function verifyCsrf(request: Request): boolean {
  const method = request.method.toUpperCase()
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return true
  }

  // Require explicit custom header to block simple cross-site form/CORS requests
  const csrfHeader = request.headers.get("x-b2r-csrf")
  if (csrfHeader !== "1") {
    return false
  }

  const origin = request.headers.get("origin")
  const host = request.headers.get("host")
  if (origin && host) {
    try {
      const originUrl = new URL(origin)
      if (originUrl.host !== host) {
        const appUrl = process.env.NEXT_PUBLIC_APP_URL
        if (!appUrl) return false
        const allowedHost = new URL(appUrl).host
        if (originUrl.host !== allowedHost) {
          return false
        }
      }
    } catch {
      return false
    }
  }

  return true
}
