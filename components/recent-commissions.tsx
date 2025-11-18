"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { formatCurrency } from "@/lib/utils"
import { format } from "date-fns"
import { Clock } from "lucide-react"
import type { Commission } from "@/types/Commission"

interface RecentCommissionsProps {
  commissions: Commission[]
}

export function RecentCommissions({ commissions }: RecentCommissionsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Commissions</CardTitle>
        <CardDescription>Your latest commission earnings</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {commissions.map((commission) => (
            <div key={commission._id} className="flex items-center justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <p className="font-medium text-sm">Agreement #{commission.agreementId?.id?.slice(-8)}</p>
                  <Badge variant="outline" className="text-xs">
                    {commission.agreementId?.status || "Unknown"}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  {commission.agreementId?.lotIds?.length || 0} lot
                  {(commission.agreementId?.lotIds?.length || 0) !== 1 ? "s" : ""}
                </p>
                <p className="text-xs text-muted-foreground">
                  {commission.createdAt ? format(new Date(commission.createdAt), "MMM dd, yyyy") : "Unknown date"}
                </p>
              </div>
              <div className="text-right">
                <p className="font-bold">{formatCurrency(commission.amount)}</p>
              </div>
            </div>
          ))}
          {commissions.length === 0 && (
            <div className="text-center py-8">
              <Clock className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No recent commissions</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
