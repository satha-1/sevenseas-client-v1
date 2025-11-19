"use client"

import { useEffect, useState } from "react"
import axios from "axios"
import { 
  DollarSign, TrendingUp, Target, ArrowUpRight, Building2 
} from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const formatCurrency = (amount: number = 0) =>
  new Intl.NumberFormat("en-LK", {
    style: "currency",
    currency: "LKR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount)

const formatNumber = (num: number = 0) => new Intl.NumberFormat("en-LK").format(num)

interface MetricCardProps {
  title: string
  value: string | number
  subtitle?: string
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>
  trend?: "up" | "down"
  trendValue?: string
}

function MetricCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  trendValue
}: MetricCardProps) {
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
          <div
            className={`flex items-center gap-1 mt-2 text-xs ${
              trend === "up" ? "text-green-600" : "text-red-600"
            }`}
          >
            <ArrowUpRight className="h-3 w-3" />
            <span>{trendValue}</span>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export function AdministrativeDashboard() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL
  const paymentUrl = process.env.NEXT_PUBLIC_PAYMENT_URL

  const [range, setRange] = useState<'mtd' | 'qtd' | 'ytd'>('ytd')

  useEffect(() => {
    async function fetchDashboardData() {
      setLoading(true)
      try {
        const [financeRes, siteRes, lotRes] = await Promise.all([
          axios.get(`${paymentUrl}/payments/reports/financial-dashboard`, { params: { range } }),
          axios.get(`${siteUrl}/sites/reports/executive-dashboard`, { params: { range } }),
          axios.get(`${siteUrl}/lots/reports/dashboard`, { params: { range } })
        ])
  
        const finance = financeRes.data?.data?.financial || {}
        const site = siteRes.data?.data || {}
        const lot = lotRes.data?.data || {}
  
        setData({
          financial: finance,
          executive: site.executive || {},
          projects: site.projects || [],
          profitMargin: site.profitMargin || 0,
          sales: site.sales || {},
          lots: lot,
          discounts: finance.discounts || {},
        })
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error)
      } finally {
        setLoading(false)
      }
    }
  
    fetchDashboardData()
  }, [range])  

  if (loading || !data) {
    return (
      <div className="p-8 text-center text-muted-foreground">Loading dashboard data...</div>
    )
  }

  const { financial, executive, projects, profitMargin, sales, lots, discounts } = data

  return (
    <div className="space-y-6 p-8 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Administrative Dashboard</h2>
          <p className="text-muted-foreground">Overall business performance and metrics</p>
        </div>
        <Select value={range} onValueChange={(val: 'mtd' | 'qtd' | 'ytd') => setRange(val)}>
  <SelectTrigger className="w-[180px]">
    <SelectValue placeholder="Select Period" />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="mtd">Month to Date</SelectItem>
    <SelectItem value="qtd">Quarter to Date</SelectItem>
    <SelectItem value="ytd">Year to Date</SelectItem>
  </SelectContent>
</Select>
      </div>

      {/* Financial Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Total Cash Inflow"
          value={formatCurrency(financial.cashFlow?.inflow)}
          subtitle="Project Cash Flow"
          icon={DollarSign}
          trend="up"
          trendValue={`${executive?.cashFlowStatus?.percentage || 0}%`}
        />
        <MetricCard
          title="Net Cash Flow"
          value={formatCurrency(financial.cashFlow?.netCashFlow)}
          subtitle="Inflow - Outflow"
          icon={TrendingUp}
        />
        {/* <MetricCard
          title="Development Expenses"
          value={formatCurrency(financial.developmentExpenses?.totalReserved)}
          subtitle="Reserved Budget"
          icon={Target}
        /> */}
        <MetricCard
          title="Active Projects"
          value={executive?.projectStatus?.active || 0}
          subtitle={`${projects.length} Total Projects`}
          icon={Building2}
        />
      </div>

      {/* Lot Status */}
      <Card>
        <CardHeader>
          <CardTitle>Lot Inventory Status</CardTitle>
          <CardDescription>Overview of total, reserved, and sold lots</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            <div className="border rounded-lg p-4 bg-blue-50">
              <p className="text-sm font-medium text-muted-foreground">Total Lots</p>
              <p className="text-2xl font-bold mt-2">{lots.totalLots}</p>
            </div>
            <div className="border rounded-lg p-4 bg-green-50">
              <p className="text-sm font-medium text-muted-foreground">Available Lots</p>
              <p className="text-2xl font-bold mt-2">{lots.availableLots}</p>
            </div>
            <div className="border rounded-lg p-4 bg-orange-50">
              <p className="text-sm font-medium text-muted-foreground">Reserved Lots</p>
              <p className="text-2xl font-bold mt-2">{lots.reservedLots}</p>
            </div>
            <div className="border rounded-lg p-4 bg-red-50">
              <p className="text-sm font-medium text-muted-foreground">Sold Lots</p>
              <p className="text-2xl font-bold mt-2">{lots.soldLots}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Discounts */}
      {/* <Card>
        <CardHeader>
          <CardTitle>Discount Overview</CardTitle>
          <CardDescription>Marketing discount utilization summary</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <p className="text-sm text-muted-foreground">Reserved Discount</p>
              <p className="text-2xl font-bold">{formatCurrency(discounts.reserved)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Used Discount</p>
              <p className="text-2xl font-bold text-red-600">{formatCurrency(discounts.used)}</p>
              <p className="text-xs text-muted-foreground">
                {((discounts.used / discounts.reserved) * 100 || 0).toFixed(2)}% Utilized
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Remaining Discount</p>
              <p className="text-2xl font-bold text-green-600">{formatCurrency(discounts.remaining)}</p>
              <p className="text-xs text-muted-foreground">
                {((discounts.remaining / discounts.reserved) * 100 || 0).toFixed(2)}% Available
              </p>
            </div>
          </div>
        </CardContent>
      </Card> */}
    </div>
  )
}
