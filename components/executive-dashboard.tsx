"use client"

import { useEffect, useState } from "react"
import axios from "axios"
import { 
  DollarSign, TrendingUp, Target, ArrowUpRight, ArrowDownRight, 
  CheckCircle, AlertCircle, Users
} from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"

// -----------------------------
// Utility Functions
// -----------------------------
const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-LK", {
    style: "currency",
    currency: "LKR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)

const formatNumber = (num: number) => new Intl.NumberFormat("en-LK").format(num)

// -----------------------------
// Stat Card Component
// -----------------------------
interface StatCardProps {
  title: string
  value: string | number
  subtitle?: string
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>
  trend?: "up" | "down"
  trendValue?: string
  color?: "default" | "success" | "warning" | "danger" | "primary"
}

function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  trendValue,
  color = "default",
}: StatCardProps) {
  const colorClasses = {
    default: "text-muted-foreground",
    success: "text-green-600",
    warning: "text-orange-600",
    danger: "text-red-600",
    primary: "text-blue-600",
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className={`h-4 w-4 ${colorClasses[color]}`} />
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
            {trend === "up" ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
            <span>{trendValue}</span>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

// -----------------------------
// Main Component
// -----------------------------
export function ExecutiveDashboard() {
  const [data, setData] = useState<any>(null)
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
          axios.get(`${siteUrl}/lots/reports/dashboard`),
        ])

        const finance = financeRes.data?.data || {}
        const site = siteRes.data?.data || {}
        const lot = lotRes.data?.data || {}

        const mergedData = {
          executive: {
            netProfit: finance?.netProfit || 0,
            totalIncome: finance?.totalIncome || 0,
            roi: finance?.roi || 0,
            projectStatus: site?.projectStatus || { active: 0, completed: 0, upcoming: 0, totalProgress: 0 },
            cashFlowStatus: finance?.cashFlowStatus || { current: 0, trend: "up", percentage: 0 },
          },
          sales: {
            leads: lot?.leads || 0,
            customerVisits: lot?.customerVisits || 0,
            totalSales: lot?.totalSales || 0,
            conversionRate: lot?.conversionRate || 0,
            reservations: lot?.reservations || { active: 0, expired: 0 },
            paymentMethods: finance?.paymentMethods || {
              fullPayment: { amount: 0, percentage: 0 },
              paymentPlan: { amount: 0, percentage: 0 },
            },
          },
          projects: site?.projects || [],
          profitMargin: finance?.profitMargin || 0,
        }

        setData(mergedData)
      } catch (err: any) {
        console.error("Dashboard fetch error:", err)
        setError("Failed to load dashboard data")
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [siteUrl, paymentUrl])

  if (loading) return <div className="p-8 text-gray-500">Loading Executive Dashboard...</div>
  if (error) return <div className="p-8 text-red-500">{error}</div>
  if (!data) return null

  // -----------------------------
  // Render Dashboard
  // -----------------------------
  return (
    <div className="space-y-6 p-8 bg-gray-50 min-h-screen">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Executive Dashboard</h2>
        <p className="text-muted-foreground">High-level overview of business performance and key metrics</p>
      </div>

      {/* Executive Summary */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Net Profit"
          value={formatCurrency(data.executive.netProfit)}
          subtitle={`${data.profitMargin}% Margin`}
          icon={TrendingUp}
          trend="up"
          trendValue="8.3% increase"
          color="success"
        />
        <StatCard
          title="Total Income"
          value={formatCurrency(data.executive.totalIncome)}
          subtitle="YTD Revenue"
          icon={DollarSign}
          trend="up"
          trendValue="12.5% YoY"
          color="primary"
        />
        <StatCard
          title="ROI"
          value={`${data.executive.roi.toFixed(2)}%`}
          subtitle="Return on Investment"
          icon={Target}
          trend="up"
          trendValue="Strong"
          color="success"
        />
        <StatCard
          title="Cash Flow"
          value={formatCurrency(data.executive.cashFlowStatus.current)}
          subtitle="Current Month"
          icon={ArrowUpRight}
          trend={data.executive.cashFlowStatus.trend}
          trendValue={`${data.executive.cashFlowStatus.percentage}%`}
          color="success"
        />
      </div>

      {/* Project Portfolio */}
      <Card>
        <CardHeader>
          <CardTitle>Project Portfolio Status</CardTitle>
          <CardDescription>Overview of all active and completed projects</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            <div className="text-center p-4 border rounded-lg bg-blue-50">
              <div className="text-4xl font-bold text-blue-600">{data.executive.projectStatus.active}</div>
              <p className="text-sm text-muted-foreground mt-2">Active Projects</p>
            </div>
            <div className="text-center p-4 border rounded-lg bg-green-50">
              <div className="text-4xl font-bold text-green-600">{data.executive.projectStatus.completed}</div>
              <p className="text-sm text-muted-foreground mt-2">Completed</p>
            </div>
            <div className="text-center p-4 border rounded-lg bg-orange-50">
              <div className="text-4xl font-bold text-orange-600">{data.executive.projectStatus.upcoming}</div>
              <p className="text-sm text-muted-foreground mt-2">Upcoming</p>
            </div>
            <div className="text-center p-4 border rounded-lg bg-primary/5 border-primary border-2">
              <div className="text-4xl font-bold text-primary">
                {data.executive.projectStatus.totalProgress.toFixed(1)}%
              </div>
              <p className="text-sm text-muted-foreground mt-2">Portfolio Progress</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Top Performing Projects */}
      <Card>
        <CardHeader>
          <CardTitle>Top Performing Projects</CardTitle>
          <CardDescription>Revenue and completion status by project</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {data.projects.map((project: any, idx: number) => (
              <div key={idx} className="border-b pb-4 last:border-b-0">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <p className="font-semibold">{project.name}</p>
                    <p className="text-xs text-muted-foreground">
                      Revenue: {formatCurrency(project.revenue || 0)}
                    </p>
                  </div>
                  <Badge variant={project.status === "Active" ? "default" : "secondary"}>
                    {project.status}
                  </Badge>
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-xs text-muted-foreground">Completion</span>
                    <span className="text-xs font-semibold">{project.completion}%</span>
                  </div>
                  <Progress value={project.completion} className="h-2" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Sales & Payment Metrics */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Sales Metrics</CardTitle>
            <CardDescription>Sales funnel and conversion tracking</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                <span className="text-sm font-medium">Generated Leads</span>
                <span className="text-xl font-bold text-blue-600">{formatNumber(data.sales.leads)}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
                <span className="text-sm font-medium">Customer Visits</span>
                <span className="text-xl font-bold text-purple-600">{formatNumber(data.sales.customerVisits)}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                <span className="text-sm font-medium">Total Sales</span>
                <span className="text-xl font-bold text-green-600">{formatNumber(data.sales.totalSales)}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-orange-50 rounded-lg">
                <span className="text-sm font-medium">Conversion Rate</span>
                <span className="text-xl font-bold text-orange-600">{data.sales.conversionRate}%</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Payment Method Distribution</CardTitle>
            <CardDescription>Full payment vs payment plan breakdown</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium">Full Payment</span>
                  <span className="text-sm font-bold">
                    {data.sales.paymentMethods.fullPayment.percentage}%
                  </span>
                </div>
                <Progress value={data.sales.paymentMethods.fullPayment.percentage} className="h-3" />
                <p className="text-xs text-muted-foreground mt-1">
                  {formatCurrency(data.sales.paymentMethods.fullPayment.amount)}
                </p>
              </div>
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium">Payment Plan</span>
                  <span className="text-sm font-bold">
                    {data.sales.paymentMethods.paymentPlan.percentage}%
                  </span>
                </div>
                <Progress value={data.sales.paymentMethods.paymentPlan.percentage} className="h-3" />
                <p className="text-xs text-muted-foreground mt-1">
                  {formatCurrency(data.sales.paymentMethods.paymentPlan.amount)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Reservations */}
      <Card>
        <CardHeader>
          <CardTitle>Reservation Status</CardTitle>
          <CardDescription>Active and expired reservations</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="p-4 border-2 border-green-200 rounded-lg bg-green-50">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <p className="font-semibold">Active Reservations</p>
              </div>
              <p className="text-3xl font-bold text-green-600">{data.sales.reservations.active}</p>
            </div>
            <div className="p-4 border-2 border-red-200 rounded-lg bg-red-50">
              <div className="flex items-center gap-2 mb-2">
                <AlertCircle className="h-5 w-5 text-red-600" />
                <p className="font-semibold">Expired Reservations</p>
              </div>
              <p className="text-3xl font-bold text-red-600">{data.sales.reservations.expired}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Business Health */}
      <Card>
        <CardHeader>
          <CardTitle>Business Health Summary</CardTitle>
          <CardDescription>Overall company performance snapshot</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-200">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Financial Health</p>
                <p className="text-lg font-semibold mt-1">Strong Growth</p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-600" />
            </div>
            <div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg border border-blue-200">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Sales Performance</p>
                <p className="text-lg font-semibold mt-1">Above Target</p>
              </div>
              <Users className="h-8 w-8 text-blue-600" />
            </div>
            <div className="flex items-center justify-between p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg border border-purple-200">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Project Status</p>
                <p className="text-lg font-semibold mt-1">On Track</p>
              </div>
              <CheckCircle className="h-8 w-8 text-purple-600" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
/*"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { 
  DollarSign, TrendingUp, Target, ArrowUpRight, ArrowDownRight, 
  CheckCircle, AlertCircle, Users, TrendingDown
} from "lucide-react"

const mockData = {
  executive: {
    netProfit: 148000000,
    totalIncome: 425000000,
    roi: 42.5,
    projectStatus: {
      active: 3,
      completed: 7,
      upcoming: 2,
      totalProgress: 86.7
    },
    cashFlowStatus: {
      current: 100000000,
      trend: "up" as const,
      percentage: 15.2
    }
  },
  sales: {
    leads: 450,
    customerVisits: 280,
    totalSales: 85,
    conversionRate: 18.9,
    reservations: { active: 68, expired: 12 },
    paymentMethods: {
      fullPayment: { amount: 180000000, percentage: 52.4 },
      paymentPlan: { amount: 163000000, percentage: 47.6 }
    }
  },
  projects: [
    { name: "Sunrise Valley", completion: 92, revenue: 125000000, status: "Active" },
    { name: "Green Acres", completion: 78, revenue: 95000000, status: "Active" },
    { name: "Premium Heights", completion: 65, revenue: 105000000, status: "Active" }
  ],
  profitMargin: 34.82
}

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-LK', {
    style: 'currency',
    currency: 'LKR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

const formatNumber = (num: number) => new Intl.NumberFormat('en-LK').format(num)

interface StatCardProps {
  title: string
  value: string | number
  subtitle?: string
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>
  trend?: 'up' | 'down'
  trendValue?: string
  color?: 'default' | 'success' | 'warning' | 'danger' | 'primary'
}

function StatCard({ 
  title, 
  value, 
  subtitle, 
  icon: Icon, 
  trend, 
  trendValue,
  color = "default"
}: StatCardProps) {
  const colorClasses = {
    default: "text-muted-foreground",
    success: "text-green-600",
    warning: "text-orange-600",
    danger: "text-red-600",
    primary: "text-blue-600"
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className={`h-4 w-4 ${colorClasses[color]}`} />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
        {trend && trendValue && (
          <div className={`flex items-center gap-1 mt-2 text-xs ${trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
            {trend === 'up' ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
            <span>{trendValue}</span>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export function ExecutiveDashboard() {
  const data = mockData

  return (
    <div className="space-y-6 p-8 bg-gray-50 min-h-screen">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Executive Dashboard</h2>
        <p className="text-muted-foreground">High-level overview of business performance and key metrics</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Net Profit"
          value={formatCurrency(data.executive.netProfit)}
          subtitle={`${data.profitMargin}% Margin`}
          icon={TrendingUp}
          trend="up"
          trendValue="8.3% increase"
          color="success"
        />
        <StatCard
          title="Total Income"
          value={formatCurrency(data.executive.totalIncome)}
          subtitle="YTD Revenue"
          icon={DollarSign}
          trend="up"
          trendValue="12.5% YoY"
          color="primary"
        />
        <StatCard
          title="ROI"
          value={`${data.executive.roi.toFixed(2)}%`}
          subtitle="Return on Investment"
          icon={Target}
          trend="up"
          trendValue="Strong"
          color="success"
        />
        <StatCard
          title="Cash Flow"
          value={formatCurrency(data.executive.cashFlowStatus.current)}
          subtitle="Current Month"
          icon={ArrowUpRight}
          trend="up"
          trendValue={`${data.executive.cashFlowStatus.percentage}%`}
          color="success"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Project Portfolio Status</CardTitle>
          <CardDescription>Overview of all active and completed projects</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            <div className="text-center p-4 border rounded-lg bg-blue-50">
              <div className="text-4xl font-bold text-blue-600">{data.executive.projectStatus.active}</div>
              <p className="text-sm text-muted-foreground mt-2">Active Projects</p>
            </div>
            <div className="text-center p-4 border rounded-lg bg-green-50">
              <div className="text-4xl font-bold text-green-600">{data.executive.projectStatus.completed}</div>
              <p className="text-sm text-muted-foreground mt-2">Completed</p>
            </div>
            <div className="text-center p-4 border rounded-lg bg-orange-50">
              <div className="text-4xl font-bold text-orange-600">{data.executive.projectStatus.upcoming}</div>
              <p className="text-sm text-muted-foreground mt-2">Upcoming</p>
            </div>
            <div className="text-center p-4 border rounded-lg bg-primary/5 border-primary border-2">
              <div className="text-4xl font-bold text-primary">{data.executive.projectStatus.totalProgress.toFixed(1)}%</div>
              <p className="text-sm text-muted-foreground mt-2">Portfolio Progress</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Top Performing Projects</CardTitle>
          <CardDescription>Revenue and completion status by project</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {data.projects.map((project, idx) => (
              <div key={idx} className="border-b pb-4 last:border-b-0">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <p className="font-semibold">{project.name}</p>
                    <p className="text-xs text-muted-foreground">Revenue: {formatCurrency(project.revenue)}</p>
                  </div>
                  <Badge variant={project.status === "Active" ? "default" : "secondary"}>{project.status}</Badge>
                </div>
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-xs text-muted-foreground">Completion</span>
                    <span className="text-xs font-semibold">{project.completion}%</span>
                  </div>
                  <Progress value={project.completion} className="h-2" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Sales Metrics</CardTitle>
            <CardDescription>Sales funnel and conversion tracking</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                <span className="text-sm font-medium">Generated Leads</span>
                <span className="text-xl font-bold text-blue-600">{formatNumber(data.sales.leads)}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
                <span className="text-sm font-medium">Customer Visits</span>
                <span className="text-xl font-bold text-purple-600">{formatNumber(data.sales.customerVisits)}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                <span className="text-sm font-medium">Total Sales</span>
                <span className="text-xl font-bold text-green-600">{formatNumber(data.sales.totalSales)}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-orange-50 rounded-lg">
                <span className="text-sm font-medium">Conversion Rate</span>
                <span className="text-xl font-bold text-orange-600">{data.sales.conversionRate}%</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Payment Method Distribution</CardTitle>
            <CardDescription>Full payment vs payment plan breakdown</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium">Full Payment</span>
                  <span className="text-sm font-bold">{data.sales.paymentMethods.fullPayment.percentage}%</span>
                </div>
                <Progress value={data.sales.paymentMethods.fullPayment.percentage} className="h-3" />
                <p className="text-xs text-muted-foreground mt-1">{formatCurrency(data.sales.paymentMethods.fullPayment.amount)}</p>
              </div>
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium">Payment Plan</span>
                  <span className="text-sm font-bold">{data.sales.paymentMethods.paymentPlan.percentage}%</span>
                </div>
                <Progress value={data.sales.paymentMethods.paymentPlan.percentage} className="h-3" />
                <p className="text-xs text-muted-foreground mt-1">{formatCurrency(data.sales.paymentMethods.paymentPlan.amount)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Reservation Status</CardTitle>
          <CardDescription>Active and expired reservations</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="p-4 border-2 border-green-200 rounded-lg bg-green-50">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <p className="font-semibold">Active Reservations</p>
              </div>
              <p className="text-3xl font-bold text-green-600">{data.sales.reservations.active}</p>
            </div>
            <div className="p-4 border-2 border-red-200 rounded-lg bg-red-50">
              <div className="flex items-center gap-2 mb-2">
                <AlertCircle className="h-5 w-5 text-red-600" />
                <p className="font-semibold">Expired Reservations</p>
              </div>
              <p className="text-3xl font-bold text-red-600">{data.sales.reservations.expired}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Key Performance Indicators</CardTitle>
          <CardDescription>Summary of critical business metrics</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="p-4 border rounded-lg">
              <p className="text-sm text-muted-foreground mb-2">Conversion Rate</p>
              <p className="text-3xl font-bold text-blue-600">{data.sales.conversionRate}%</p>
              <p className="text-xs text-muted-foreground mt-2">{data.sales.totalSales} sales from {data.sales.leads} leads</p>
            </div>
            <div className="p-4 border rounded-lg">
              <p className="text-sm text-muted-foreground mb-2">Profit Margin</p>
              <p className="text-3xl font-bold text-green-600">{data.profitMargin}%</p>
              <p className="text-xs text-muted-foreground mt-2">Net profit margin achieved</p>
            </div>
            <div className="p-4 border rounded-lg">
              <p className="text-sm text-muted-foreground mb-2">Portfolio Health</p>
              <p className="text-3xl font-bold text-purple-600">{data.executive.projectStatus.totalProgress.toFixed(1)}%</p>
              <p className="text-xs text-muted-foreground mt-2">{data.executive.projectStatus.active} active projects</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Business Health Summary</CardTitle>
          <CardDescription>Overall company performance snapshot</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-200">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Financial Health</p>
                <p className="text-lg font-semibold mt-1">Strong Growth</p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-600" />
            </div>
            <div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg border border-blue-200">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Sales Performance</p>
                <p className="text-lg font-semibold mt-1">Above Target</p>
              </div>
              <Users className="h-8 w-8 text-blue-600" />
            </div>
            <div className="flex items-center justify-between p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg border border-purple-200">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Project Status</p>
                <p className="text-lg font-semibold mt-1">On Track</p>
              </div>
              <CheckCircle className="h-8 w-8 text-purple-600" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}*/