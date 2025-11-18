"use client"

import { useCommission } from "@/hooks/use-commission"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { CalendarDays, DollarSign, TrendingUp, FileText, Clock } from "lucide-react"
import { formatCurrency } from "@/lib/utils"
import { format } from "date-fns"
import { CommissionChart } from "./commission-chart"
import { RecentCommissions } from "./recent-commissions"

export function CommissionAnalytics() {
  const { commissions, pagination, isLoading, isError } = useCommission({
    limit: 50,
  })

  if (isLoading) {
    return <CommissionAnalyticsSkeleton />
  }

  if (isError) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <p className="text-muted-foreground">Failed to load commission data</p>
        </CardContent>
      </Card>
    )
  }

  // Calculate analytics
  const totalEarnings = pagination.totalAmount
  const totalCommissions = pagination.total
  const averageCommission = totalCommissions > 0 ? totalEarnings / totalCommissions : 0

  // Get current month commissions
  const currentMonth = new Date().getMonth()
  const currentYear = new Date().getFullYear()
  const currentMonthCommissions = commissions.filter((commission) => {
    const commissionDate = new Date(commission.createdAt || "")
    return commissionDate.getMonth() === currentMonth && commissionDate.getFullYear() === currentYear
  })

  const currentMonthEarnings = currentMonthCommissions.reduce((sum, commission) => sum + commission.amount, 0)

  // Get unique agreements count
  const uniqueAgreements = new Set(commissions.map((c) => c.agreementId?.id)).size

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Earnings</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalEarnings)}</div>
            <p className="text-xs text-muted-foreground">
              From {totalCommissions} commission{totalCommissions !== 1 ? "s" : ""}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">This Month</CardTitle>
            <CalendarDays className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(currentMonthEarnings)}</div>
            <p className="text-xs text-muted-foreground">
              {currentMonthCommissions.length} commission{currentMonthCommissions.length !== 1 ? "s" : ""} this month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Commission</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(averageCommission)}</div>
            <p className="text-xs text-muted-foreground">Per agreement</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Agreements</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{uniqueAgreements}</div>
            <p className="text-xs text-muted-foreground">Generating commissions</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts and Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        <CommissionChart commissions={commissions} />
        <RecentCommissions commissions={commissions.slice(0, 5)} />
      </div>

      {/* Commission Details Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Commissions</CardTitle>
          <CardDescription>Complete list of your commission earnings</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {commissions.map((commission) => (
              <div key={commission._id} className="flex items-center justify-between border-b pb-4 last:border-b-0">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <p className="font-medium">Agreement #{commission.agreementId?.id?.slice(-8)}</p>
                    <Badge variant="secondary">{commission.agreementId?.status || "Unknown"}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {commission.user?.name} • {commission.agreementId?.lotIds?.length || 0} lot
                    {(commission.agreementId?.lotIds?.length || 0) !== 1 ? "s" : ""}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Total Agreement: {formatCurrency(commission.agreementId?.totalPayment || 0)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-lg">{formatCurrency(commission.amount)}</p>
                  <p className="text-xs text-muted-foreground">
                    {commission.createdAt ? format(new Date(commission.createdAt), "MMM dd, yyyy") : "Unknown date"}
                  </p>
                </div>
              </div>
            ))}
            {commissions.length === 0 && (
              <div className="text-center py-8">
                <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No commissions found</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function CommissionAnalyticsSkeleton() {
  return (
    <div className="space-y-6">
      {/* Key Metrics Skeleton */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-4" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-20 mb-2" />
              <Skeleton className="h-3 w-32" />
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Skeleton */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-4 w-48" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-64 w-full" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-4 w-48" />
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center justify-between">
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                  <Skeleton className="h-6 w-16" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
