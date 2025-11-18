import AnnualReportDashboard from '@/components/dashboard/annual-report-dashboard'
import MonthlyPaymentDashboard from '@/components/dashboard/monthly-payment-dashboard'
import MonthlyReportDashboard from '@/components/dashboard/monthly-report-dashboard'
import TotalSummaryDashboard from '@/components/dashboard/total-summary-dashboard'
import React from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { MobileNav } from "@/components/mobile-nav"
import { UserNav } from "@/components/user-nav"
import { BarChart3 } from "lucide-react"

const page = () => {
  return (
    <div className="flex h-screen overflow-hidden">
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Header */}
        <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
          <div className="flex h-16 items-center justify-between px-4 md:px-6">
            <div className="flex items-center gap-2 md:gap-4">
              <div className="flex items-center">
                <MobileNav />
              </div>
            </div>
            <div className="flex items-center gap-2 md:gap-4">
              <UserNav />
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto">
          <div className="container py-6 md:py-8">
            <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold tracking-tight flex items-center gap-2">
                  <BarChart3 className="h-6 w-6 text-primary" />
                  Analytics
                </h2>
                <p className="text-muted-foreground">View comprehensive reports and analytics</p>
              </div>
            </div>

            <div className="bg-[#e2f7f0] p-2 sm:p-4 flex flex-col">
              <Tabs defaultValue="annual" className="w-full">
                <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4 gap-1 h-auto p-1 bg-white/80 backdrop-blur-sm rounded-lg shadow-sm">
                  <TabsTrigger
                    value="annual"
                    className="text-xs sm:text-sm py-2 px-2 sm:px-4 transition-all duration-300 ease-in-out data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md rounded-md whitespace-nowrap"
                  >
                    Annual Report
                  </TabsTrigger>
                  <TabsTrigger
                    value="monthly"
                    className="text-xs sm:text-sm py-2 px-2 sm:px-4 transition-all duration-300 ease-in-out data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md rounded-md whitespace-nowrap"
                  >
                    Monthly Report
                  </TabsTrigger>
                  <TabsTrigger
                    value="payment"
                    className="text-xs sm:text-sm py-2 px-2 sm:px-4 transition-all duration-300 ease-in-out data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md rounded-md whitespace-nowrap"
                  >
                    Monthly Payment
                  </TabsTrigger>
                  <TabsTrigger
                    value="summary"
                    className="text-xs sm:text-sm py-2 px-2 sm:px-4 transition-all duration-300 ease-in-out data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md rounded-md whitespace-nowrap"
                  >
                    Total Summary
                  </TabsTrigger>
                </TabsList>
                <TabsContent
                  value="annual"
                  className="mt-4 transition-all duration-500 ease-in-out data-[state=active]:animate-in data-[state=active]:fade-in-0 data-[state=active]:slide-in-from-bottom-2"
                >
                  <AnnualReportDashboard />
                </TabsContent>
                <TabsContent
                  value="monthly"
                  className="mt-4 transition-all duration-500 ease-in-out data-[state=active]:animate-in data-[state=active]:fade-in-0 data-[state=active]:slide-in-from-bottom-2"
                >
                  <MonthlyReportDashboard />
                </TabsContent>
                <TabsContent
                  value="payment"
                  className="mt-4 transition-all duration-500 ease-in-out data-[state=active]:animate-in data-[state=active]:fade-in-0 data-[state=active]:slide-in-from-bottom-2"
                >
                  <MonthlyPaymentDashboard />
                </TabsContent>
                <TabsContent
                  value="summary"
                  className="mt-4 transition-all duration-500 ease-in-out data-[state=active]:animate-in data-[state=active]:fade-in-0 data-[state=active]:slide-in-from-bottom-2"
                >
                  <TotalSummaryDashboard />
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default page