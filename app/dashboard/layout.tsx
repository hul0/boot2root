import { DashboardShell } from "@/components/layout/dashboard-shell"
import { isOrganizerOrAdmin, requireParticipant } from "@/lib/auth/rbac"

export const dynamic = "force-dynamic"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { ctx, participant } = await requireParticipant()

  return (
    <DashboardShell
      participantName={participant.fullName}
      userEmail={ctx.user.email}
      avatarUrl={ctx.user.avatarUrl}
      showAdminLink={isOrganizerOrAdmin(ctx)}
    >
      {children}
    </DashboardShell>
  )
}
