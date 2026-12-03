import type { PoolClient } from "pg"

import { query } from "@/lib/db/pool"

export interface AuditLogInput {
  actorUserId?: string | null
  action: string
  targetType?: string | null
  targetId?: string | null
  metadata?: Record<string, unknown>
  ipAddress?: string | null
}

export async function recordAuditLog(
  input: AuditLogInput,
  client?: PoolClient
): Promise<void> {
  const sql = `
    INSERT INTO audit_logs (actor_user_id, action, target_type, target_id, metadata, ip_address)
    VALUES ($1, $2, $3, $4, $5::jsonb, $6)
  `
  const params = [
    input.actorUserId ?? null,
    input.action,
    input.targetType ?? null,
    input.targetId ?? null,
    JSON.stringify(input.metadata ?? {}),
    input.ipAddress ?? null,
  ]

  if (client) {
    await client.query(sql, params)
  } else {
    await query(sql, params)
  }
}
