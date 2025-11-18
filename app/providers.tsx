"use client"

import type React from "react"

import { AuthProvider } from "@/contexts/auth-context"
import { UserProvider } from "@/contexts/user-context"
import { AgreementProvider } from "@/contexts/agreement-context"
import { ThemeProvider } from "@/components/theme-provider"

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <AuthProvider>
        <UserProvider>
          <AgreementProvider>{children}</AgreementProvider>
        </UserProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}
