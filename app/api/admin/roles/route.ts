import { NextResponse } from "next/server"
import { z } from "zod"

import { recordAuditLog } from "@/lib/auth/audit"
import { requireApiAdmin } from "@/lib/auth/rbac"
import { withTransaction } from "@/lib/db/pool"
import { getClientIp } from "@/lib/security/rate-limit"

const roleSchema = z.object({
  userId: z.string().uuid(),
  role: z.enum(["participant", "organizer", "admin"]),
})

export async function PATCH(request: Request) {
  const auth = await requireApiAdmin(request)
  if (!auth.ok) return auth.response

  const body = await request.json().catch(() => null)
  const parsed = roleSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid role payload." }, { status: 400 })
  }

  const { userId, role } = parsed.data
  if (userId === auth.data.user.id) {
    return NextResponse.json(
      { error: "You cannot modify your own role privileges." },
      { status: 400 }
    )
  }

  await withTransaction(async (client) => {
    await client.query("DELETE FROM user_roles WHERE user_id = $1", [userId])

    const rolesToAssign =
      role === "admin"
        ? ["participant", "organizer", "admin"]
        : role === "organizer"
          ? ["participant", "organizer"]
          : ["participant"]

    for (const rName of rolesToAssign) {
      await client.query(
        `
        INSERT INTO user_roles (user_id, role_id, assigned_by)
        SELECT $1, r.id, $2 FROM roles r WHERE r.name = $3
        ON CONFLICT (user_id, role_id) DO NOTHING
        `,
        [userId, auth.data.user.id, rName]
      )
    }

    await recordAuditLog(
      {
        actorUserId: auth.data.user.id,
        action: "user.role_changed",
        targetType: "user",
        targetId: userId,
        metadata: { newRole: role },
        ipAddress: getClientIp(request),
      },
      client
    )
  })

  return NextResponse.json({ ok: true })
}
