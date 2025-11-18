"use client"

import { useEffect, useState } from "react"
import axios from "axios"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { 
  Building2, CheckCircle2, Calendar, AlertCircle, ArrowUpRight, TrendingUp 
} from "lucide-react"

// -----------------------------
// Helper Functions
// -----------------------------
const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-LK", { style: "currency", currency: "LKR", minimumFractionDigits: 0 }).format(amount)

const formatNumber = (num: number) => new Intl.NumberFormat("en-LK").format(num)

// -----------------------------
// Metric Card
// -----------------------------
function MetricCard({ title, value, subtitle, icon: Icon, trend, trendValue }: { 
  title: string
  value: string | number
  subtitle?: string
  icon: any
  trend?: 'up' | 'down'
  trendValue?: string
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
        {trend && trendValue && (
          <div className={`flex items-center gap-1 mt-2 text-xs ${trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
            <ArrowUpRight className="h-3 w-3" />
            <span>{trendValue}</span>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

// -----------------------------
// Main Sales Dashboard
// -----------------------------
export function SalesDashboard() {
  const [projectStatus, setProjectStatus] = useState<any>(null)
  const [financialData, setFinancialData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL
  const paymentUrl = process.env.NEXT_PUBLIC_PAYMENT_URL

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [financeRes, siteRes, lotRes] = await Promise.all([
          axios.get(`${paymentUrl}/payments/reports/financial-dashboard`),
          axios.get(`${siteUrl}/sites/reports/executive-dashboard`),
          axios.get(`${siteUrl}/lots/reports/dashboard`)
        ])

        setFinancialData(financeRes.data)
        setProjectStatus({
          ...siteRes.data,
          ...lotRes.data
        })
        setLoading(false)
      } catch (err) {
        console.error(err)
        setError("Failed to fetch dashboard data")
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  if (loading) return <div className="p-8 text-center">Loading dashboard...</div>
  if (error) return <div className="p-8 text-center text-red-600">{error}</div>

  // Fallbacks to prevent TypeError
  const totalLandPlots = projectStatus?.totalLandPlots ?? { count: 0, perches: 0 }
  const soldLandPlots = projectStatus?.soldLandPlots ?? { count: 0, perches: 0 }
  const paymentPlanPlots = projectStatus?.paymentPlanPlots ?? { count: 0, perches: 0 }
  const remainingPlots = projectStatus?.remainingPlots ?? { count: 0, perches: 0 }

  return (
    <div className="space-y-6 p-8 bg-gray-50 min-h-screen">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Sales Dashboard</h2>
          <p className="text-muted-foreground">Land plots and project status overview</p>
        </div>
        <Select defaultValue="current">
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Select Period" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="current">Current Month</SelectItem>
            <SelectItem value="last">Last Month</SelectItem>
            <SelectItem value="quarter">This Quarter</SelectItem>
            <SelectItem value="year">This Year</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Land Plots Status */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Total Land Plots"
          value={`${totalLandPlots.count} Plots`}
          subtitle={`${formatNumber(totalLandPlots.perches)} Perches`}
          icon={Building2}
        />
        <MetricCard
          title="Sold Land Plots"
          value={`${soldLandPlots.count} Plots`}
          subtitle={`${formatNumber(soldLandPlots.perches)} Perches`}
          icon={CheckCircle2}
          trend="up"
          trendValue="from last period"
        />
        <MetricCard
          title="Payment Plan Plots"
          value={`${paymentPlanPlots.count} Plots`}
          subtitle={`${formatNumber(paymentPlanPlots.perches)} Perches`}
          icon={Calendar}
        />
        <MetricCard
          title="Remaining Plots"
          value={`${remainingPlots.count} Plots`}
          subtitle={`${formatNumber(remainingPlots.perches)} Perches`}
          icon={AlertCircle}
        />
      </div>

      {/* Financial Overview */}
      {financialData && (
        <Card>
          <CardHeader>
            <CardTitle>Financial Overview</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <MetricCard
              title="Total Revenue"
              value={formatCurrency(financialData.totalRevenue ?? 0)}
              subtitle="Year to Date"
              icon={Building2}
              trend="up"
              trendValue="from last period"
            />
            <MetricCard
              title="Net Profit"
              value={formatCurrency(financialData.netProfit ?? 0)}
              subtitle={`${financialData.profitMargin?.toFixed(2) ?? 0}% Margin`}
              icon={CheckCircle2}
              trend="up"
              trendValue="from last period"
            />
            <MetricCard
              title="ROI"
              value={`${financialData.roi?.toFixed(2) ?? 0}%`}
              subtitle="Return on Investment"
              icon={TrendingUp}
            />
            <MetricCard
              title="Received Revenue"
              value={formatCurrency(financialData.receivedRevenue ?? 0)}
              subtitle=""
              icon={ArrowUpRight}
            />
          </CardContent>
        </Card>
      )}

      {/* You can add additional sections here for Discounts, Commission Payouts, Top Performers, etc. */}
    </div>
  )
}