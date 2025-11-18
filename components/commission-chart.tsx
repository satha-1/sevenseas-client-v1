"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer } from "recharts"
import { format, eachMonthOfInterval, subMonths } from "date-fns"
import type { Commission } from "@/types/Commission"

interface CommissionChartProps {
  commissions: Commission[]
}

export function CommissionChart({ commissions }: CommissionChartProps) {
  // Generate last 6 months data
  const endDate = new Date()
  const startDate = subMonths(endDate, 5)

  const months = eachMonthOfInterval({ start: startDate, end: endDate })

  const chartData = months.map((month) => {
    const monthCommissions = commissions.filter((commission) => {
      const commissionDate = new Date(commission.createdAt || "")
      return commissionDate.getMonth() === month.getMonth() && commissionDate.getFullYear() === month.getFullYear()
    })

    const totalAmount = monthCommissions.reduce((sum, commission) => sum + commission.amount, 0)

    return {
      month: format(month, "MMM yyyy"),
      amount: totalAmount,
      count: monthCommissions.length,
    }
  })

  const chartConfig = {
    amount: {
      label: "Commission Amount",
      color: "hsl(var(--primary))",
    },
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Commission Trends</CardTitle>
        <CardDescription>Monthly commission earnings over the last 6 months</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig}>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <XAxis dataKey="month" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
              <YAxis
                tick={{ fontSize: 12 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `LKR ${(value / 1000).toFixed(0)}k`}
              />
              <ChartTooltip
                content={<ChartTooltipContent />}
                formatter={(value: number, name: string) => [`LKR ${value.toLocaleString()}`, "Commission"]}
                labelFormatter={(label) => `Month: ${label}`}
              />
              <Bar dataKey="amount" fill="var(--color-amount)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
