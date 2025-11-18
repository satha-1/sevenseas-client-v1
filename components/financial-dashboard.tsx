"use client"

import { useEffect, useState } from "react"
import axios from "axios"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { 
  TrendingUp, ArrowUpRight, ArrowDownRight, Calendar
} from "lucide-react"

const baseUrl = process.env.NEXT_PUBLIC_PAYMENT_URL;

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-LK', {
    style: 'currency',
    currency: 'LKR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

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

export function FinancialDashboard() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`${baseUrl}/payments/reports/financial-dashboard`);
        setData(res.data.data); // ensure backend returns { data: { ... } }
      } catch (err: any) {
        console.error("Error fetching dashboard:", err);
        setError("Failed to load financial data.");
      } finally {
        setLoading(false);
      }
    };
  
    fetchData();
  }, []);
  

  if (loading) return <div className="p-8 text-muted-foreground">Loading financial data...</div>
  if (error) return <div className="p-8 text-red-600">{error}</div>
  if (!data) return <div className="p-8 text-muted-foreground">No data available.</div>

  return (
    <div className="space-y-6 p-8 bg-gray-50 min-h-screen">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Financial Dashboard</h2>
        <p className="text-muted-foreground">Comprehensive financial analysis and cash flow management</p>
      </div>

      {/* Key Financial Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Net Cash Flow"
          value={formatCurrency(data.financial.cashFlow.netCashFlow)}
          subtitle="Current Month"
          icon={TrendingUp}
          trend="up"
          trendValue="12.3% increase"
          color="success"
        />
        <StatCard
          title="Total Inflow"
          value={formatCurrency(data.financial.cashFlow.inflow)}
          subtitle="Received Income"
          icon={ArrowUpRight}
          color="success"
        />
        <StatCard
          title="Total Outflow"
          value={formatCurrency(data.financial.cashFlow.outflow)}
          subtitle="Land Owner & Expenses"
          icon={ArrowDownRight}
          color="danger"
        />
        <StatCard
          title="Projected Inflow"
          value={formatCurrency(data.financial.cashFlow.projectedInflow)}
          subtitle="Next 6-12 Months"
          icon={Calendar}
          color="primary"
        />
      </div>

      {/* Land Owner Payments */}
      <Card>
        <CardHeader>
          <CardTitle>Land Owner & Contractor Payments</CardTitle>
          <CardDescription>Payable amounts and payment status</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <p className="text-sm text-muted-foreground mb-2">Total Amount Payable</p>
                <p className="text-2xl font-bold">{formatCurrency(data.financial.landOwnerPayments.totalAmount)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-2">Paid Amount</p>
                <p className="text-2xl font-bold text-green-600">{formatCurrency(data.financial.landOwnerPayments.paidAmount)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-2">Remaining Amount</p>
                <p className="text-2xl font-bold text-orange-600">{formatCurrency(data.financial.landOwnerPayments.remainingAmount)}</p>
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium">Payment Progress</span>
                <span className="text-sm font-bold">{((data.financial.landOwnerPayments.paidAmount / data.financial.landOwnerPayments.totalAmount) * 100).toFixed(1)}%</span>
              </div>
              <Progress value={(data.financial.landOwnerPayments.paidAmount / data.financial.landOwnerPayments.totalAmount) * 100} className="h-3" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Development Expenses */}
      <Card>
        <CardHeader>
          <CardTitle>Land Development Expenses</CardTitle>
          <CardDescription>Categorized development costs and status</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <p className="text-sm text-muted-foreground mb-2">Total Reserved</p>
                <p className="text-2xl font-bold">{formatCurrency(data.financial.developmentExpenses.totalReserved)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-2">Paid Amount</p>
                <p className="text-2xl font-bold text-green-600">{formatCurrency(data.financial.developmentExpenses.paidAmount)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-2">Remaining Amount</p>
                <p className="text-2xl font-bold text-orange-600">{formatCurrency(data.financial.developmentExpenses.remainingAmount)}</p>
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium">Expense Progress</span>
                <span className="text-sm font-bold">{((data.financial.developmentExpenses.paidAmount / data.financial.developmentExpenses.totalReserved) * 100).toFixed(1)}%</span>
              </div>
              <Progress value={(data.financial.developmentExpenses.paidAmount / data.financial.developmentExpenses.totalReserved) * 100} className="h-3" />
            </div>
            <div className="grid gap-3">
              <p className="font-semibold text-sm">Expense Breakdown</p>
              {Object.entries(data.financial.developmentExpenses.breakdown).map(([key, value]) => (
                <div key={key} className="flex justify-between items-center text-sm border-b pb-2">
                  <span className="capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                  <span className="font-semibold">{formatCurrency(value as number)}</span>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Income Analysis */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Received Income</CardTitle>
            <CardDescription>Income collected to date</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center border-b pb-3">
                <span className="text-sm font-medium">Sold Lands Income</span>
                <span className="font-bold">{formatCurrency(data.financial.projectIncome.soldLandsIncome)}</span>
              </div>
              <div className="flex justify-between items-center border-b pb-3">
                <span className="text-sm font-medium">Easy Payments Income</span>
                <span className="font-bold">{formatCurrency(data.financial.projectIncome.easyPaymentsIncome)}</span>
              </div>
              <div className="bg-green-50 p-3 rounded-lg">
                <p className="text-xs text-muted-foreground mb-1">Total Received</p>
                <p className="text-2xl font-bold text-green-600">{formatCurrency(data.financial.projectIncome.receivedIncome)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Receivable Income</CardTitle>
            <CardDescription>Income yet to be collected</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center border-b pb-3">
                <span className="text-sm font-medium">Easy Payments Receivable</span>
                <span className="font-bold">{formatCurrency(data.financial.projectIncome.easyPaymentsToReceive)}</span>
              </div>
              <div className="flex justify-between items-center border-b pb-3">
                <span className="text-sm font-medium">Remaining Lands Income</span>
                <span className="font-bold">{formatCurrency(data.financial.projectIncome.remainingLandsIncome)}</span>
              </div>
              <div className="bg-orange-50 p-3 rounded-lg">
                <p className="text-xs text-muted-foreground mb-1">Total Receivable</p>
                <p className="text-2xl font-bold text-orange-600">{formatCurrency(data.financial.projectIncome.receivableAmount)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Discounts */}
      <Card>
        <CardHeader>
          <CardTitle>Discount Scheme - Financial Impact</CardTitle>
          <CardDescription>Marketing impact and loss due to discounts</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <p className="text-sm text-muted-foreground mb-2">Reserved Discount</p>
              <p className="text-2xl font-bold">{formatCurrency(data.financial.discounts.reserved)}</p>
              <Badge className="mt-2">Total Budget</Badge>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-2">Used Discount</p>
              <p className="text-2xl font-bold text-red-600">{formatCurrency(data.financial.discounts.used)}</p>
              <p className="text-xs text-muted-foreground mt-1">{((data.financial.discounts.used / data.financial.discounts.reserved) * 100).toFixed(1)}% Utilized</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-2">Remaining Discount</p>
              <p className="text-2xl font-bold text-green-600">{formatCurrency(data.financial.discounts.remaining)}</p>
              <p className="text-xs text-muted-foreground mt-1">{((data.financial.discounts.remaining / data.financial.discounts.reserved) * 100).toFixed(1)}% Available</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Cash Flow Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Cash Flow Summary</CardTitle>
          <CardDescription>Overall financial health snapshot</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="p-4 border-2 border-blue-200 rounded-lg bg-blue-50">
              <p className="text-sm text-muted-foreground mb-2">Total Inflow</p>
              <p className="text-2xl font-bold text-blue-600">{formatCurrency(data.financial.cashFlow.inflow)}</p>
              <p className="text-xs text-muted-foreground mt-2">Received Income</p>
            </div>
            <div className="p-4 border-2 border-red-200 rounded-lg bg-red-50">
              <p className="text-sm text-muted-foreground mb-2">Total Outflow</p>
              <p className="text-2xl font-bold text-red-600">{formatCurrency(data.financial.cashFlow.outflow)}</p>
              <p className="text-xs text-muted-foreground mt-2">Payments & Expenses</p>
            </div>
            <div className="p-4 border-2 border-green-200 rounded-lg bg-green-50">
              <p className="text-sm text-muted-foreground mb-2">Net Cash Flow</p>
              <p className="text-2xl font-bold text-green-600">{formatCurrency(data.financial.cashFlow.netCashFlow)}</p>
              <p className="text-xs text-muted-foreground mt-2">Current Position</p>
            </div>
            <div className="p-4 border-2 border-purple-200 rounded-lg bg-purple-50">
              <p className="text-sm text-muted-foreground mb-2">Projected Inflow</p>
              <p className="text-2xl font-bold text-purple-600">{formatCurrency(data.financial.cashFlow.projectedInflow)}</p>
              <p className="text-xs text-muted-foreground mt-2">6-12 Months Forecast</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
