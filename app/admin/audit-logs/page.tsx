import type { Metadata } from "next"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { requireOrganizer } from "@/lib/auth/rbac"
import { query } from "@/lib/db/pool"
import { formatDateTimeIST } from "@/lib/time"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Audit logs | Admin",
}

export default async function AdminAuditLogsPage() {
  await requireOrganizer()

  const res = await query<{
    id: string
    action: string
    target_type: string | null
    target_id: string | null
    metadata: Record<string, unknown>
    ip_address: string | null
    created_at: Date
    actor_email: string | null
  }>(
    `
    SELECT
      al.id, al.action, al.target_type, al.target_id,
      al.metadata, al.ip_address, al.created_at,
      u.email AS actor_email
    FROM audit_logs al
    LEFT JOIN users u ON u.id = al.actor_user_id
    ORDER BY al.created_at DESC
    LIMIT 100
    `
  )

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-medium tracking-tight text-foreground">
          Audit logs
        </h1>
        <p className="text-sm text-muted-foreground">
          Immutable log of authentication, role changes, challenge updates,
          score adjustments, and administrative actions.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Latest 100 events</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Action</TableHead>
                  <TableHead>Actor</TableHead>
                  <TableHead>Target</TableHead>
                  <TableHead>IP</TableHead>
                  <TableHead className="text-right">Timestamp (IST)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {res.rows.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell>
                      <Badge variant="secondary">{log.action}</Badge>
                    </TableCell>
                    <TableCell className="text-sm">
                      {log.actor_email ?? "System"}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {log.target_type
                        ? `${log.target_type}${log.target_id ? ` (${log.target_id.slice(0, 8)}...)` : ""}`
                        : "—"}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {log.ip_address ?? "—"}
                    </TableCell>
                    <TableCell className="text-right text-xs text-muted-foreground">
                      {formatDateTimeIST(log.created_at)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
