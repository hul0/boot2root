"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { apiFetch } from "@/lib/client/api"

export function ParticipantStatusButton({
  userId,
  fullName,
  isActive,
}: {
  userId: string
  fullName: string
  isActive: boolean
}) {
  const router = useRouter()
  const [reason, setReason] = React.useState("")
  const [pending, setPending] = React.useState(false)

  async function handleConfirm() {
    if (reason.trim().length < 3) return
    setPending(true)
    const res = await apiFetch(`/api/admin/participants/${userId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ isActive: !isActive, reason }),
    })
    setPending(false)
    if (res.ok) {
      setReason("")
      router.refresh()
    }
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger
        render={
          <Button
            variant={isActive ? "destructive" : "outline"}
            size="xs"
            disabled={pending}
          />
        }
      >
        {isActive ? "Suspend" : "Reactivate"}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {isActive ? `Suspend ${fullName}?` : `Reactivate ${fullName}?`}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {isActive
              ? "Suspended participants cannot sign in or submit flags. This action is recorded in the audit log."
              : "Reactivating restores participant access and leaderboard visibility."}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <Input
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Reason for audit log (required)"
        />
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            disabled={pending || reason.trim().length < 3}
            onClick={handleConfirm}
          >
            Confirm
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
