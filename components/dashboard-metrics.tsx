"use client"

import { useDashboardMetrics } from "@/hooks/use-dashboard-metrics"
import { DashboardMetricCard } from "@/components/dashboard-metric-card"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Building2, Users, FileText, BarChart3, RefreshCw } from "lucide-react"
import { formatDistanceToNow } from "date-fns"

export function DashboardMetrics() {
  const metrics = useDashboardMetrics()

  // Format the revenue value
  const formattedRevenue = `${metrics.revenue.currency} ${metrics.revenue.amount.toFixed(1)}M`

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg font-medium">Dashboard Metrics</h3>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          {metrics.lastUpdated && !metrics.isLoading ? (
            <span>Updated {formatDistanceToNow(metrics.lastUpdated, { addSuffix: true })}</span>
          ) : null}
          <Button
            variant="outline"
            size="sm"
            onClick={metrics.refreshMetrics}
            disabled={metrics.isLoading}
            className="h-8"
          >
            <RefreshCw className={`mr-1 h-3.5 w-3.5 ${metrics.isLoading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>
      </div>

      {metrics.error ? (
        <Alert variant="destructive">
          <AlertDescription>{metrics.error} - Please try refreshing the data.</AlertDescription>
        </Alert>
      ) : (
        <div className="grid gap-4 md:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
          <DashboardMetricCard
            title="Total Sites"
            value={metrics.totalSites.count}
            isLoading={metrics.isLoading}
            icon={<Building2 className="h-4 w-4" />}
            changeValue={metrics.totalSites.change}
            changeType={metrics.totalSites.changeType}
            changePeriod={metrics.totalSites.period}
          />

          <DashboardMetricCard
            title="Active Agreements"
            value={metrics.activeAgreements.count}
            isLoading={metrics.isLoading}
            icon={<FileText className="h-4 w-4" />}
            changeValue={metrics.activeAgreements.change}
            changeType={metrics.activeAgreements.changeType}
            changePeriod={metrics.activeAgreements.period}
          />

          <DashboardMetricCard
            title="Sales Teams"
            value={metrics.salesTeams.count}
            subtitle={`Across ${metrics.salesTeams.regions} regions`}
            isLoading={metrics.isLoading}
            icon={<Users className="h-4 w-4" />}
          />

          <DashboardMetricCard
            title="Revenue (MTD)"
            value={formattedRevenue}
            isLoading={metrics.isLoading}
            icon={<BarChart3 className="h-4 w-4" />}
            changeValue={metrics.revenue.change}
            changeType={metrics.revenue.changeType}
            changePeriod={metrics.revenue.period}
          />
        </div>
      )}
    </div>
  )
}
