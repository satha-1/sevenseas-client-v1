"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { LogOut } from "lucide-react"
import { useAuth } from "@/contexts/auth-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

export default function LogoutPage() {
  const { user, logout } = useAuth()
  const router = useRouter()
  const [countdown, setCountdown] = useState(5)
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  // Redirect to login if not logged in
  useEffect(() => {
    if (!user) {
      router.push("/login")
      window.location.reload()
    }
  }, [user, router])

  // Handle countdown for automatic logout
  useEffect(() => {
    if (countdown > 0 && !isLoggingOut) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000)
      return () => clearTimeout(timer)
    } else if (countdown === 0 && !isLoggingOut) {
      handleLogout()
    }
  }, [countdown, isLoggingOut])

  const handleLogout = () => {
    setIsLoggingOut(true)
    // Small delay to show loading state
    setTimeout(() => {
      logout()
    }, 800)
  }

  const handleCancel = () => {
    router.back()
  }

  if (!user) {
    return null
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-background p-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="space-y-1">
          <div className="flex items-center justify-center w-12 h-12 mx-auto mb-4 rounded-full bg-primary/10">
            <LogOut className="w-6 h-6 text-primary" />
          </div>
          <CardTitle className="text-2xl text-center">Log Out</CardTitle>
          <CardDescription className="text-center">
            Are you sure you want to log out of SevenSeas Lands?
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-center text-muted-foreground">
            <p>You are currently logged in as:</p>
            <div className="flex items-center justify-center mt-2 space-x-2">
              <span className="font-medium text-foreground">{user.name}</span>
              <span className="px-2 py-0.5 text-xs rounded-full bg-primary/10 text-primary">
                {user.role.replace("_", " ").toUpperCase()}
              </span>
            </div>
          </div>

          <div className="text-center text-sm text-muted-foreground">
            Automatically logging out in <span className="font-bold">{countdown}</span> seconds...
          </div>
        </CardContent>
        <CardFooter className="flex flex-col space-y-2 sm:flex-row sm:space-y-0 sm:space-x-2">
          <Button variant="outline" className="w-full sm:w-1/2" onClick={handleCancel} disabled={isLoggingOut}>
            Cancel
          </Button>
          <Button variant="destructive" className="w-full sm:w-1/2" onClick={handleLogout} disabled={isLoggingOut}>
            {isLoggingOut ? (
              <>
                <svg
                  className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                Logging out...
              </>
            ) : (
              <>
                <LogOut className="mr-2 h-4 w-4" />
                Log out now
              </>
            )}
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
