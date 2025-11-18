"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Save } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "react-hot-toast"
import { useAuth } from "@/contexts/auth-context"
import type { User } from "@/types/User"

interface EditUserDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  userId: string
}

export function EditUserDialog({ open, onOpenChange, userId }: EditUserDialogProps) {
  const { getUserById, updateUser } = useAuth()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [userData, setUserData] = useState<Partial<User>>({
    name: "",
    email: "",
    role: "customer",
    contactNumber: "",
  });
  

  useEffect(() => {
    if (!open || !userId) return;
  
    const fetchUser = async () => {
      const user = await getUserById(userId);
      if (user) {
        setUserData({
          name: user.name,
          email: user.email,
          role: user.role,
          contactNumber: user.contactNumber || "",
        });
      }
    };
  
    fetchUser();
  }, [open, userId, getUserById]);  

  const handleChange = (field: string, value: string) => {
    setUserData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
  
    try {
      // Validate form
      if (!userData.name || !userData.email) {
        toast.error("Name and Email are required.");
        setIsSubmitting(false);
        return;
      }
  
      // Get current user data
      const currentUser = await getUserById(userId);
      if (!currentUser) {
        toast
        setIsSubmitting(false);
        return;
      }
  
      // Update user
      await updateUser({
        ...currentUser,
        name: userData.name || currentUser.name,
        email: userData.email || currentUser.email,
        role: userData.role, // <-- use `role` here
        contactNumber: userData.contactNumber,
      });
  
      toast.success("User updated successfully.");
      onOpenChange(false);
    } catch (error) {
      toast.error("An unexpected error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };
  

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Edit User</DialogTitle>
          <DialogDescription>Update user information. Role changes must be done separately.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                value={userData.name || ""}
                onChange={(e) => handleChange("name", e.target.value)}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={userData.email || ""}
                onChange={(e) => handleChange("email", e.target.value)}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="position">Position</Label>
              <Input
                id="position"
                value={userData.role || ""}
                onChange={(e) => handleChange("position", e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="contactNumber">Contact Number</Label>
              <Input
                id="contactNumber"
                value={userData.contactNumber || ""}
                onChange={(e) => handleChange("contactNumber", e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              <Save className="mr-2 h-4 w-4" />
              {isSubmitting ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
