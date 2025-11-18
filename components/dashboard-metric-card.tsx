import type React from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { ArrowDown, ArrowUp, Minus } from "lucide-react"
import { cn } from "@/lib/utils"

interface DashboardMetricCardProps {
  title: string
  value: string | number
  subtitle?: React.ReactNode
  isLoading?: boolean
  icon?: React.ReactNode
  changeValue?: number
  changeType?: "increase" | "decrease" | "neutral"
  changePeriod?: string
}

export function DashboardMetricCard({
  title,
  value,
  subtitle,
  isLoading = false,
  icon,
  changeValue,
  changeType = "neutral",
  changePeriod,
}: DashboardMetricCardProps) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">{title}</p>
            {icon && <div className="text-muted-foreground">{icon}</div>}
          </div>

          {isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-8 w-24" />
              <Skeleton className="h-4 w-16" />
            </div>
          ) : (
            <>
              <h3 className="text-2xl font-bold">{value}</h3>

              {(changeValue !== undefined || subtitle) && (
                <div className="flex items-center gap-1.5">
                  {changeValue !== undefined && changeType !== "neutral" ? (
                    <>
                      <span
                        className={cn(
                          "flex items-center text-xs font-medium",
                          changeType === "increase" ? "text-green-600" : "text-red-600",
                        )}
                      >
                        {changeType === "increase" ? (
                          <ArrowUp className="mr-0.5 h-3 w-3" />
                        ) : (
                          <ArrowDown className="mr-0.5 h-3 w-3" />
                        )}
                        {changeValue > 0 && "+"}
                        {changeValue}
                        {changePeriod && typeof changeValue === "number" && changeValue !== 0 && (
                          <span className="ml-0.5">{changePeriod}</span>
                        )}
                      </span>
                    </>
                  ) : subtitle ? (
                    <span className="text-xs text-muted-foreground">{subtitle}</span>
                  ) : (
                    <span className="flex items-center text-xs text-muted-foreground">
                      <Minus className="mr-0.5 h-3 w-3" />
                      No change
                    </span>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
