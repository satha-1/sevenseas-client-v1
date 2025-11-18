"use client"

import { useState, useEffect } from "react"
import { Trash2, AlertTriangle } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { toast } from "react-hot-toast"
import { useAuth } from "@/contexts/auth-context"
import { Badge } from "@/components/ui/badge"

interface DeleteUserDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  userId: string
}

export function DeleteUserDialog({ open, onOpenChange, userId }: DeleteUserDialogProps) {
  const { getUserById, deleteUser } = useAuth()
  
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [currentUser, setCurrentUser] = useState<ReturnType<typeof getUserById>>(undefined)

  useEffect(() => {
    if (open && userId) {
      const user = getUserById(userId)
      if (user) {
        setCurrentUser(user)
      }
    }
  }, [open, userId, getUserById])

  const handleDelete = () => {
    setIsSubmitting(true)

    try {
      if (!currentUser) {
        toast.error("User not found.")
        setIsSubmitting(false)
        return
      }

      // Delete user
      const success = deleteUser(userId)

      if (success) {
        toast.success("User deleted successfully.")
        onOpenChange(false)
      } else {
        toast.error("Failed to delete user.")
      }
    } catch (error) {
      toast.error("An unexpected error occurred.")
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!currentUser) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-red-600">
            <AlertTriangle className="h-5 w-5" />
            Delete User
          </DialogTitle>
          <DialogDescription>
            This action cannot be undone. The user will be permanently removed from the system.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <div className="flex items-center gap-3 p-3 border rounded-md mb-4">
            <div className="flex-1">
              <p className="font-medium">{currentUser.name}</p>
              <p className="text-sm text-muted-foreground">{currentUser.email}</p>
              {currentUser.position && <p className="text-sm text-muted-foreground">{currentUser.position}</p>}
            </div>
            <Badge variant="outline">{currentUser.role}</Badge>
          </div>

          <div className="bg-red-50 border border-red-200 rounded-md p-3 text-sm text-red-800">
            <p className="font-medium mb-1">Warning:</p>
            <ul className="list-disc list-inside space-y-1 text-xs">
              <li>All user data will be permanently deleted</li>
              <li>Any assigned sites or teams may need reassignment</li>
              <li>Historical data related to this user will be maintained</li>
              <li>This action cannot be reversed</li>
            </ul>
          </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={handleDelete} disabled={isSubmitting}>
            <Trash2 className="mr-2 h-4 w-4" />
            {isSubmitting ? "Deleting..." : "Delete User"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
