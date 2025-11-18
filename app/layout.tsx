import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { AuthProvider } from "@/contexts/auth-context"
import { UserProvider } from "@/contexts/user-context"
import { SWRProvider } from "@/providers/swr-provider"
import { AgreementProvider } from "@/contexts/agreement-context"
import { DiscountsProvider } from "@/contexts/discount-context"
import { QuotationProvider } from "@/contexts/quotation-context"
import { Toaster } from "react-hot-toast";
import { RoleGuard } from "@/components/role-guard"
import { MobileLogoutButton } from "@/components/mobile-logout-button"
import { MainNav } from "@/components/main-nav"
import { ProtectedRoute } from "@/components/protected-route"
import { ThemeProvider } from "@/components/theme-provider"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "",
  description: "",
  icons: { icon: "/logo.png" },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>
      <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
        <AuthProvider>
          <UserProvider>
            <ProtectedRoute>
              <QuotationProvider>
                <DiscountsProvider initialOptions={{ limit: 20 }}>
                  <AgreementProvider>
                    <div className="flex h-screen overflow-hidden">
                      <MainNav />
                      <div className="flex flex-1 flex-col overflow-auto">
                        <RoleGuard>
                          <SWRProvider>
                            {children}
                            <Toaster
  position="top-right"
  toastOptions={{
    duration: 4000,
    style: {
      borderRadius: "12px",
      background: "#ffffff",
      color: "#333333",
      fontSize: "14px",
      padding: "14px 18px",
      boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
      border: "1px solid #e5e7eb",
    },
    success: {
      iconTheme: {
        primary: "#16a34a", // green-600
        secondary: "#ffffff",
      },
    },
    error: {
      iconTheme: {
        primary: "#dc2626", // red-600
        secondary: "#ffffff",
      },
    },
  }}
/>
                            </SWRProvider>
                        </RoleGuard>
                        <div className="fixed bottom-4 right-4 md:hidden">
                          <MobileLogoutButton />
                        </div>
                      </div>
                    </div>
                  </AgreementProvider>
                </DiscountsProvider>
              </QuotationProvider>
            </ProtectedRoute>
          </UserProvider>
        </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}