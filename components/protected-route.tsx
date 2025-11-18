"use client"

import type React from "react"
import { useEffect } from "react"
import { useRouter, usePathname } from "next/navigation"
import { useAuth } from "@/contexts/auth-context"

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth()
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    if (isLoading) return

    // Redirect unauthenticated users away from protected pages
    if (!user && pathname !== "/login") {
      router.replace("/login")
      return
    }

    // Force password/profile update if required
    if (user?.mustChangePassword==true && pathname !== "/profile") {
      router.replace("/profile")
      return
    }
  }, [user, isLoading, pathname, router])

  // Show loading spinner while auth is loading
  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    )
  }

  // Render login page freely
  if (pathname === "/login") return <>{children}</>

  // **Render children if the user is logged in**
  if (user) return <>{children}</>

  // Default fallback (while redirecting)
  return null
}