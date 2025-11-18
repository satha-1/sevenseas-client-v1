"use client"

import { useAuth } from "@/contexts/auth-context";
import { Layers, Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { UserNav } from "@/components/user-nav";
import { MobileNav } from "@/components/mobile-nav";
import { AdministrativeDashboard } from "@/components/administrative-dashboard";
import { SalesDashboard } from "@/components/sales-dashboard";
import { ExecutiveDashboard } from "@/components/executive-dashboard";
import { FinancialDashboard } from "@/components/financial-dashboard";
import { useFirstLoginRedirect } from "@/hooks/use-first-login-redirect";

export default function HomePage() {
  const { user, isLoading } = useAuth();
  // centralized first-login redirect
useFirstLoginRedirect();
   

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <Layers className="h-10 w-10 animate-pulse text-primary" />
          <p className="text-lg font-medium">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  // Mapping roles to dashboards
  const roleDashboardMap = {
    recovery_officer: <ExecutiveDashboard />,
    sales_executive: <SalesDashboard />,
    assistant_sales_manager: <SalesDashboard />,
    super_admin: <AdministrativeDashboard />,
    legal_officer:  <FinancialDashboard />,
    development_officer: <ExecutiveDashboard />,
    sales_manager: <SalesDashboard />,
    assistant_accountant: <FinancialDashboard />,
    accountant: <FinancialDashboard />
  };

  const Dashboard = roleDashboardMap[user.role as keyof typeof roleDashboardMap] || null;

  return (
    <div className="flex h-screen overflow-hidden">
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
          <div className="flex h-16 items-center justify-between px-6">
            <div className="flex items-center gap-2 lg:hidden">
              <MobileNav />
              <Layers className="h-6 w-6 text-primary" />
              <h1 className="text-xl font-bold">SevenSeas Lands</h1>
            </div>
            <div className="flex w-full justify-end items-center gap-8">
              <Button variant="outline" size="icon" className="relative bg-transparent">
                <Bell className="h-5 w-5" />
                <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground">
                  3
                </span>
              </Button>
              <UserNav />
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          <div className="container py-6 md:py-8">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Welcome back, {user.name}!</p>
              </div>
            </div>

            {/* Render the appropriate dashboard */}
            {Dashboard}
          </div>
        </main>
      </div>
    </div>
  );
}
