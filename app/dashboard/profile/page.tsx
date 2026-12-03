import type { Metadata } from "next"

import { ProfileForm } from "@/components/dashboard/profile-form"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { requireParticipant } from "@/lib/auth/rbac"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "My profile",
}

export default async function ProfilePage() {
  const { ctx, participant } = await requireParticipant()

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-medium tracking-tight text-foreground">
          My profile
        </h1>
        <p className="text-sm text-muted-foreground">
          Manage your participant details displayed on the programme
          leaderboard.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Participant information</CardTitle>
          <CardDescription>
            Your email address is kept private and never shown on the public
            leaderboard.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ProfileForm
            initialFullName={participant.fullName}
            initialCollege={participant.college}
            initialDepartment={participant.department}
            initialAcademicYear={participant.academicYear}
            initialContactEmail={participant.contactEmail}
            googleEmail={ctx.user.email}
          />
        </CardContent>
      </Card>
    </div>
  )
}
