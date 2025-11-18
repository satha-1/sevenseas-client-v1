"use client"

import { LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/contexts/auth-context"
import { usePathname, useRouter } from "next/navigation"
import { LogoutDialog } from "@/components/logout-dialog"

export function MobileLogoutButton() {
  const { user } = useAuth()
  const pathname = usePathname()
  const router = useRouter()

  // Don't show on login page or if user is not logged in
  if (!user || pathname === "/login") {
    return null
  }

  const handleClick = () => {
    router.push("/logout")
  }

  return (
    <LogoutDialog>
      <Button variant="secondary" size="icon" className="h-12 w-12 rounded-full shadow-lg border border-border">
        <LogOut className="h-5 w-5" />
        <span className="sr-only">Log out</span>
      </Button>
    </LogoutDialog>
  )
}
