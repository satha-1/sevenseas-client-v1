"use client"

import { LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/contexts/auth-context"
import { LogoutDialog } from "@/components/logout-dialog"

interface LogoutButtonProps {
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link"
  size?: "default" | "sm" | "lg" | "icon"
  className?: string
  showIcon?: boolean
  showText?: boolean
  useDialog?: boolean
}

export function LogoutButton({
  variant = "outline",
  size = "default",
  className = "",
  showIcon = true,
  showText = true,
  useDialog = true,
}: LogoutButtonProps) {
  const { logout } = useAuth()

  if (useDialog) {
    return <LogoutDialog variant={variant} size={size} className={className} showIcon={showIcon} showText={showText} />
  }

  return (
    <Button variant={variant} size={size} className={className} onClick={logout}>
      {showIcon && <LogOut className={`h-4 w-4 ${showText ? "mr-2" : ""}`} />}
      {showText && <span>Log out</span>}
    </Button>
  )
}
