import { AdminShell } from "@/components/layout/admin-shell"
import { isAdmin, requireOrganizer } from "@/lib/auth/rbac"

export const dynamic = "force-dynamic"

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const ctx = await requireOrganizer()

  return (
    <AdminShell userEmail={ctx.user.email} isAdmin={isAdmin(ctx)}>
      {children}
    </AdminShell>
  )
}
