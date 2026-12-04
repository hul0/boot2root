import { NextResponse } from "next/server"
import { z } from "zod"

import { isOrganizerOrAdmin } from "@/lib/auth/rbac"
import { getSessionContext } from "@/lib/auth/session"
import { queryOne } from "@/lib/db/pool"

const uuidSchema = z.string().uuid()

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params
  if (!uuidSchema.safeParse(id).success) {
    return new NextResponse("Not found", { status: 404 })
  }

  const row = await queryOne<{
    icon_mime: string | null
    icon_data: Buffer | null
    status: string
  }>(
    `
    SELECT icon_mime, icon_data, status
    FROM sponsors
    WHERE id = $1
    `,
    [id]
  )

  if (!row || !row.icon_data || !row.icon_mime) {
    return new NextResponse("Not found", { status: 404 })
  }

  if (row.status !== "approved") {
    const ctx = await getSessionContext()
    if (!ctx || !isOrganizerOrAdmin(ctx)) {
      return new NextResponse("Not found", { status: 404 })
    }
  }

  return new NextResponse(new Uint8Array(row.icon_data), {
    status: 200,
    headers: {
      "Content-Type": row.icon_mime,
      "Cache-Control":
        row.status === "approved"
          ? "public, max-age=3600"
          : "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "sandbox",
    },
  })
}
