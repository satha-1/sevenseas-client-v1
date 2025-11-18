"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Shield } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { toast } from "react-hot-toast"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useAuth } from "@/contexts/auth-context"
import { UserRole } from "@/types/User"
import { Badge } from "@/components/ui/badge"

interface ChangeRoleDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  userId: string
}

export function ChangeRoleDialog({ open, onOpenChange, userId }: ChangeRoleDialogProps) {
  const { getUserById, updateUser } = useAuth()
  
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [selectedRole, setSelectedRole] = useState<UserRole | "">("")
  const [currentUser, setCurrentUser] = useState<React.SetStateAction<null | { id: string; name: string; email: string; role: UserRole }>>(null)

  useEffect(() => {
    if (open && userId) {
      const user = getUserById(userId)
      if (user) {
        setCurrentUser(user)
        setSelectedRole(user.role)
      }
    }
  }, [open, userId, getUserById])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      // Validate form
      if (!selectedRole) {
        toast.error("Please select a role.")
        setIsSubmitting(false)
        return
      }

      if (!currentUser) {
        toast.error("User not found.")
        setIsSubmitting(false)
        return
      }

      // If role hasn't changed
      if (selectedRole === currentUser.role) {
        toast.error("Selected role is the same as the current role.")
        setIsSubmitting(false)
        return
      }

      // Update user role
      const success = updateUser({ id: currentUser.id, role: selectedRole })

      if (success) {
        toast.success("User role updated successfully.")
        onOpenChange(false)
      } else {
        toast.error("Failed to update user role.")
      }
    } catch (error) {
      toast.error("An unexpected error occurred.")
    } finally {
      setIsSubmitting(false)
    }
  }

  // Role display names
  const getRoleDisplayName = (role: UserRole) => {
    switch (role) {
      case "super_admin":
        return "Super Admin"
      case "admin":
        return "Admin"
      case "sales_manager":
        return "Sales Manager"
      case "assistant_sales_manager":
        return "Assistant Sales Manager"
      case "sales_executive":
        return "Sales Executive"
      default:
        return role
    }
  }

  // Role badge styling
  const getRoleBadgeStyle = (role: UserRole) => {
    switch (role) {
      case "super_admin":
        return "bg-red-100 text-red-800 border-red-200"
      case "admin":
        return "bg-orange-100 text-orange-800 border-orange-200"
      case "sales_manager":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "assistant_sales_manager":
        return "bg-green-100 text-green-800 border-green-200"
      case "sales_executive":
        return "bg-purple-100 text-purple-800 border-purple-200"
      default:
        return ""
    }
  }

  if (!currentUser) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Change User Role</DialogTitle>
          <DialogDescription>Update the role and permissions for {currentUser.name}.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="flex items-center gap-3 p-3 border rounded-md">
              <div className="flex-1">
                <p className="font-medium">{currentUser.name}</p>
                <p className="text-sm text-muted-foreground">{currentUser.email}</p>
              </div>
              <Badge variant="outline" className={getRoleBadgeStyle(currentUser.role)}>
                {getRoleDisplayName(currentUser.role)}
              </Badge>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="role">New Role</Label>
              <Select value={selectedRole} onValueChange={(value) => setSelectedRole(value as UserRole)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="super_admin">Super Admin</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="sales_manager">Sales Manager</SelectItem>
                  <SelectItem value="assistant_sales_manager">Assistant Sales Manager</SelectItem>
                  <SelectItem value="sales_executive">Sales Executive</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="mt-2 text-sm">
              <p className="font-medium mb-1">Role permissions:</p>
              {selectedRole && (
                <div className="p-3 bg-muted rounded-md text-xs space-y-1">
                  {selectedRole === "super_admin" && (
                    <>
                      <p>• Full system access and control</p>
                      <p>• Manage all users and roles</p>
                      <p>• Configure system settings</p>
                      <p>• Access all reports and data</p>
                      <p>• Manage all sites and agreements</p>
                    </>
                  )}
                  {selectedRole === "admin" && (
                    <>
                      <p>• Administrative access to most features</p>
                      <p>• Manage users (except Super Admins)</p>
                      <p>• Access all sites and agreements</p>
                      <p>• View all reports</p>
                      <p>• Configure most settings</p>
                    </>
                  )}
                  {selectedRole === "sales_manager" && (
                    <>
                      <p>• Manage sales teams</p>
                      <p>• Approve agreements</p>
                      <p>• Access team performance reports</p>
                      <p>• View all sites</p>
                      <p>• Limited administrative access</p>
                    </>
                  )}
                  {selectedRole === "assistant_sales_manager" && (
                    <>
                      <p>• View team performance</p>
                      <p>• Create and edit agreements</p>
                      <p>• View all sites</p>
                      <p>• Basic reporting access</p>
                    </>
                  )}
                  {selectedRole === "sales_executive" && (
                    <>
                      <p>• View assigned sites only</p>
                      <p>• Create agreements</p>
                      <p>• View personal performance</p>
                      <p>• Limited system access</p>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              <Shield className="mr-2 h-4 w-4" />
              {isSubmitting ? "Updating..." : "Update Role"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
