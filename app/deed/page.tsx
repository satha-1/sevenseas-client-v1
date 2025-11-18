"use client"

import type React from "react"
import { useState, useMemo, useCallback } from "react"
import Link from "next/link"
import {
  Download,
  Search,
  FileText,
  Calendar,
  CheckCircle2,
  Clock,
  XCircle,
  Plus,
  BarChart3,
  DollarSign,
  TrendingUp,
  TrendingDown,
  MoreHorizontal,
  CalendarIcon,
  FileSignature,
  BookmarkIcon,
  Gavel,
  Play,
  AlertCircle,
  Settings,
} from "lucide-react"
import { format, subMonths } from "date-fns"
import type { DateRange } from "react-day-picker"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { toast } from "react-hot-toast"
import { useMediaQuery } from "@/hooks/use-media-query"
import { MobileNav } from "@/components/mobile-nav"
import { UserNav } from "@/components/user-nav"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { useAgreements } from "@/contexts/agreement-context"
import { usePrefetchAgreement } from "@/hooks/use-agreements"
import type { Agreement, AgreementStatus } from "@/types/Agreement"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import { Calendar as CalendarComponent } from "@/components/ui/calendar"
import { DeedProcessDialog } from "@/components/deed-process-dialog" // Import the new component

// No need to import useDeedByAgreementId here, as DeedProcessDialog handles it internally
// import { useDeedByAgreementId } from "@/hooks/use-deed"
import { RoleGuard } from "@/components/role-guard"
import { useDeed, useDeeds } from "@/hooks/use-deed"
import type { Deed } from "@/types/Deed"

const StatusBadge = ({ status }: { status: AgreementStatus }) => {
  switch (status) {
    case "Completed":
      return (
        <Badge className="bg-green-500 hover:bg-green-600">
          <CheckCircle2 className="mr-1 h-3 w-3" /> Completed
        </Badge>
      )
    case "Signed":
      return (
        <Badge className="bg-blue-500 hover:bg-blue-600">
          <FileSignature className="mr-1 h-3 w-3" /> Signed
        </Badge>
      )
    case "Reserved":
      return (
        <Badge className="bg-yellow-500 hover:bg-yellow-600">
          <BookmarkIcon className="mr-1 h-3 w-3" /> Reserved
        </Badge>
      )
    case "Pending":
      return (
        <Badge className="bg-orange-500 hover:bg-orange-600">
          <Clock className="mr-1 h-3 w-3" /> Pending
        </Badge>
      )
    case "Cancelled":
      return (
        <Badge className="bg-red-500 hover:bg-red-600">
          <XCircle className="mr-1 h-3 w-3" /> Cancelled
        </Badge>
      )
    default:
      return <Badge>{status}</Badge>
  }
}

const DeedStatusBadge = ({ status }: { status: string }) => {
  switch (status) {
    case "Completed":
      return (
        <Badge className="bg-green-500 hover:bg-green-600">
          <CheckCircle2 className="mr-1 h-3 w-3" /> Completed
        </Badge>
      )
    case "Processing":
      return (
        <Badge className="bg-blue-500 hover:bg-blue-600">
          <Clock className="mr-1 h-3 w-3" /> Processing
        </Badge>
      )
    case "Started":
      return (
        <Badge className="bg-yellow-500 hover:bg-yellow-600">
          <Play className="mr-1 h-3 w-3" /> Started
        </Badge>
      )
    case "Pending":
      return (
        <Badge className="bg-orange-500 hover:bg-orange-600">
          <AlertCircle className="mr-1 h-3 w-3" /> Pending
        </Badge>
      )
    default:
      return <Badge variant="outline">No Deed</Badge>
  }
}

const AgreementDetail = ({ agreement }: { agreement: Agreement }) => {
  return (
    <div className="space-y-6">
      {/* Header with status and ID */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold">Agreement #{agreement.id.slice(-6)}</h2>
        </div>
        <StatusBadge status={agreement.status} />
      </div>

      {/* Main info cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="overflow-hidden border-l-4" style={{ borderLeftColor: "var(--primary)" }}>
          <CardHeader className="pb-2 pt-4">
            <CardTitle className="text-sm font-medium text-muted-foreground">Buyer Information</CardTitle>
          </CardHeader>
          <CardContent className="pb-4 pt-0">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="text-xs font-medium text-primary">
                    {typeof agreement.buyerId === "object" &&
                    agreement.buyerId !== null &&
                    "fullName" in agreement.buyerId
                      ? ((agreement.buyerId as { fullName?: string }).fullName || "U")[0]
                      : "U"}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-medium">
                    {typeof agreement.buyerId === "object" && agreement.buyerId !== null
                      ? `${(agreement.buyerId as { fullName?: string; email?: string }).fullName || "Unknown"}`
                      : String(agreement.buyerId)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {typeof agreement.buyerId === "object" && agreement.buyerId !== null
                      ? (agreement.buyerId as { email?: string }).email || "No email"
                      : ""}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="overflow-hidden border-l-4" style={{ borderLeftColor: "var(--primary)" }}>
          <CardHeader className="pb-2 pt-4">
            <CardTitle className="text-sm font-medium text-muted-foreground">Project & Lots Information</CardTitle>
          </CardHeader>
          <CardContent className="pb-4 pt-0">
            <div className="space-y-2">
              <div className="flex items-start gap-2">
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center mt-0.5">
                  <span className="text-primary">
                    <FileText className="h-4 w-4" />
                  </span>
                </div>
                <div>
                  <p className="text-sm font-medium">
                    {typeof agreement.siteId === "object" && agreement.siteId !== null && "name" in agreement.siteId
                      ? (agreement.siteId as { name?: string; address?: string }).name
                      : String(agreement.siteId)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {typeof agreement.siteId === "object" && agreement.siteId !== null && "address" in agreement.siteId
                      ? (agreement.siteId as { address?: string }).address
                      : ""}
                  </p>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {Array.isArray(agreement.lotIds) &&
                      agreement.lotIds.map((lot, idx) => (
                        <Badge key={idx} variant="outline" className="text-xs">
                          Lot{" "}
                          {typeof lot === "object" && lot !== null && "lotNumber" in lot
                            ? (lot as { lotNumber?: string }).lotNumber
                            : String(lot)}
                        </Badge>
                      ))}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Payment summary */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Payment Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-muted/30 p-3 rounded-lg">
              <p className="text-xs text-muted-foreground">Total Amount</p>
              <p className="text-lg font-semibold">LKR{agreement.totalPayment.toLocaleString()}</p>
            </div>
            <div className="bg-muted/30 p-3 rounded-lg">
              <p className="text-xs text-muted-foreground">Down Payment</p>
              <p className="text-lg font-semibold">LKR{agreement.downPayment.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground mt-1">
                ({Math.round((agreement.downPayment / agreement.totalPayment) * 100)}% of total)
              </p>
              <p className="text-xs font-medium mt-1">
                {(() => {
                  // Check if advance payment installments are paid
                  const advanceInstallments = agreement.installments.filter(
                    (installment) =>
                      installment.type?.toLowerCase() === "advance payment" ||
                      installment.type?.toLowerCase() === "advancedpayment",
                  )

                  // Check if downpayment installments are paid
                  const downpaymentInstallments = agreement.installments.filter(
                    (installment) => installment.type?.toLowerCase() === "downpayment",
                  )

                  const allAdvancesPaid =
                    advanceInstallments.length > 0
                      ? advanceInstallments.every((installment) => installment.paid)
                      : agreement.advancePaid

                  const allDownpaymentsPaid =
                    downpaymentInstallments.length > 0
                      ? downpaymentInstallments.every((installment) => installment.paid)
                      : false

                  // If both advance and downpayments are paid, show as paid
                  // If only checking advance payments and no downpayment installments exist, use advancePaid flag
                  const isFullyPaid =
                    (allAdvancesPaid && allDownpaymentsPaid) ||
                    (allAdvancesPaid && downpaymentInstallments.length === 0)

                  return isFullyPaid ? (
                    <span className="text-green-600 flex items-center">
                      <CheckCircle2 className="mr-1 h-3 w-3" /> Advance Paid
                    </span>
                  ) : (
                    <span className="text-yellow-600 flex items-center">
                      <Clock className="mr-1 h-3 w-3" /> Advance Pending
                    </span>
                  )
                })()}
              </p>
            </div>
            <div className="bg-muted/30 p-3 rounded-lg">
              <p className="text-xs text-muted-foreground">Team</p>
              <p className="text-lg font-semibold">
                {typeof agreement.teamId === "object" && agreement.teamId !== null && "name" in agreement.teamId
                  ? (agreement.teamId as { name?: string }).name
                  : String(agreement.teamId)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Installments */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium text-muted-foreground">Installment Schedule</CardTitle>
            <div className="text-xs text-muted-foreground">
              {agreement.installments.filter((i) => i.paid).length} of {agreement.installments.length} paid
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {agreement.installments.map((installment, index) => (
              <div
                key={index}
                className={`flex items-center justify-between p-3 rounded-lg border ${
                  installment.paid ? "bg-green-50 border-green-100" : "bg-yellow-50 border-yellow-100"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`h-8 w-8 rounded-full flex items-center justify-center ${
                      installment.paid ? "bg-green-100" : "bg-yellow-100"
                    }`}
                  >
                    {installment.paid ? (
                      <CheckCircle2 className="h-4 w-4 text-green-600" />
                    ) : (
                      <Clock className="h-4 w-4 text-yellow-600" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium">
                      Installment #{index + 1}{" "}
                      {installment.type && (
                        <Badge variant="outline" className="text-xs capitalize">
                          {installment.type}
                        </Badge>
                      )}
                    </p>

                    <div className="flex gap-2 items-center">
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(installment.date), "MMMM d, yyyy")}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col items-end">
                  <p className="text-sm font-semibold">LKR{installment.amount.toLocaleString()}</p>
                  <Badge variant="outline" className={installment.paid ? "text-green-600" : "text-yellow-600"}>
                    {installment.paid ? "Paid" : "Pending"}
                  </Badge>
                </div>
              </div>
            ))}
          </div>

          {/* Payment progress */}
          <div className="mt-4">
            <div className="flex justify-between text-xs text-muted-foreground mb-1">
              <span>Payment Progress</span>
              <span>
                {Math.round(
                  (agreement.installments.filter((i) => i.paid).reduce((sum, i) => sum + i.amount, 0) /
                    agreement.installments.reduce((sum, i) => sum + i.amount, 0)) *
                    100,
                )}
                %
              </span>
            </div>
            <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-primary rounded-full"
                style={{
                  width: `${
                    (agreement.installments.filter((i) => i.paid).reduce((sum, i) => sum + i.amount, 0) /
                      agreement.installments.reduce((sum, i) => sum + i.amount, 0)) *
                    100
                  }%`,
                }}
              ></div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

const AgreementCard = ({
  agreement,
  onView,
  onMouseEnter,
  deed,
  onDeedAction,
}: {
  agreement: Agreement
  onView: () => void
  onMouseEnter?: () => void
  deed?: Deed
  onDeedAction?: () => void
}) => {
  return (
    <Card className="mb-4" onMouseEnter={onMouseEnter}>
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-base">{agreement.buyerId._id}</CardTitle>
            <CardDescription>{agreement.id}</CardDescription>
          </div>
          <StatusBadge status={agreement.status} />
        </div>
      </CardHeader>
      <CardContent className="pb-2">
        <div className="space-y-2 text-sm">
          <div className="flex items-center">
            <Calendar className="mr-2 h-4 w-4 text-muted-foreground" />
            {agreement.createdAt ? format(new Date(agreement.createdAt), "MMM d, yyyy") : "N/A"}
          </div>
          <div className="flex items-center">
            <FileText className="mr-2 h-4 w-4 text-muted-foreground" />
            Site Name:{" "}
            {typeof agreement.siteId === "object" && agreement.siteId !== null && "name" in agreement.siteId
              ? (agreement.siteId as { name?: string }).name
              : typeof agreement.siteId === "string"
                ? agreement.siteId
                : "Unknown"}
          </div>
          <div className="font-medium">LKR{agreement.totalPayment.toLocaleString()}</div>
          {deed && (
            <div className="flex items-center justify-between mt-2 pt-2 border-t">
              <div>
                <div className="text-xs text-muted-foreground">Deed Stage</div>
                <div className="text-sm font-medium">{deed.stage}</div>
              </div>
              <DeedStatusBadge status={deed.status} />
            </div>
          )}
        </div>
      </CardContent>
      <CardFooter className="flex gap-2">
        <RoleGuard
          requiredPermission={[
            { module: "main_navigation", submodule: "Deed Process", action: "view" }
          ]}
        >
          <Button variant="outline" size="sm" className="flex-1 bg-transparent" onClick={onView}>
            View Details
          </Button>
        </RoleGuard>
        {onDeedAction && (
          <RoleGuard
            requiredPermission={[
              { module: "main_navigation", submodule: "Deed Process", action: deed ? "view" : "create" }
            ]}
          >
            <Button variant="outline" size="sm" className="flex-1 bg-transparent" onClick={onDeedAction}>
              {deed ? (
                <>
                  <Settings className="mr-1 h-3 w-3" />
                  Manage
                </>
              ) : (
                <>
                  <Gavel className="mr-1 h-3 w-3" />
                  Start Deed
                </>
              )}
            </Button>
          </RoleGuard>
        )}
      </CardFooter>
    </Card>
  )
}

const AnalyticsSummaryCard = ({
  title,
  value,
  icon,
  change,
  changeType,
}: {
  title: string
  value: string | number
  icon: React.ReactNode
  change?: number
  changeType?: "increase" | "decrease" | "neutral"
}) => {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center">{icon}</div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {change !== undefined && (
          <p className="text-xs text-muted-foreground flex items-center mt-1">
            {changeType === "increase" ? (
              <TrendingUp className="mr-1 h-3 w-3 text-green-500" />
            ) : changeType === "decrease" ? (
              <TrendingDown className="mr-1 h-3 w-3 text-red-500" />
            ) : (
              <span className="mr-1">→</span>
            )}
            <span
              className={changeType === "increase" ? "text-green-500" : changeType === "decrease" ? "text-red-500" : ""}
            >
              {change > 0 ? "+" : ""}
              {change}% from last month
            </span>
          </p>
        )}
      </CardContent>
    </Card>
  )
}

export default function CompletedAgreementsPage() {
  const { getAgreementsByStatus, isLoading, isError, refresh } = useAgreements()
  const prefetchAgreement = usePrefetchAgreement()
  
  const isMobile = useMediaQuery("(max-width: 768px)")

  const [searchTerm, setSearchTerm] = useState("")
  const [sortBy, setSortBy] = useState<"date" | "buyer" | "amount">("date")
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc")
  const [selectedAgreement, setSelectedAgreement] = useState<Agreement | null>(null)
  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const [isDeedProcessOpen, setIsDeedProcessOpen] = useState(false)
  const [timeRange, setTimeRange] = useState("all")
  const [showAnalytics, setShowAnalytics] = useState(true)
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined)
  const { deeds, isLoading: deedsLoading, isError: deedsError } = useDeeds()
  console.log(deeds, "deeds");
  
  // Create a map of agreementId to deed for easy lookup
  const deedsByAgreementId = useMemo(() => {
    const map = new Map<string, Deed>()

    // Normalize deeds to an array to support multiple shapes returned by the hook (e.g. Deed[] or { items: Deed[] })
    if (!deeds) return map

    const list: Deed[] = Array.isArray(deeds)
      ? deeds
      : Array.isArray((deeds as any).items)
      ? (deeds as any).items
      : []

    list.forEach((deed) => {
      if (deed && (deed as any).agreementId) {
        map.set((deed as any).agreementId, deed)
      }
    })

    return map
  }, [deeds])

  // Memoize the completed agreements to prevent infinite re-renders
  const completedAgreements = useMemo(() => {
    return getAgreementsByStatus("Completed")
  }, [getAgreementsByStatus])

  // Memoize the filtering logic to prevent infinite loops
  const filteredAgreements = useMemo(() => {
    if (!completedAgreements) {
      return []
    }

    let result = [...completedAgreements]

    if (timeRange !== "all") {
      const now = new Date()
      let startDate: Date

      switch (timeRange) {
        case "month":
          startDate = new Date(now.getFullYear(), now.getMonth(), 1)
          break
        case "quarter":
          startDate = new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 1)
          break
        case "year":
          startDate = new Date(now.getFullYear(), 0, 1)
          break
        default:
          startDate = new Date(0)
      }

      result = result.filter((a) => a.createdAt !== undefined && new Date(a.createdAt) >= startDate)
    }

    // Apply date range filter
    if (dateRange?.from) {
      result = result.filter((a) => {
        if (!a.createdAt) return false
        const createdDate = new Date(a.createdAt)
        const fromDate = dateRange.from ? new Date(dateRange.from) : new Date()
        fromDate.setHours(0, 0, 0, 0)

        if (dateRange.to) {
          const toDate = new Date(dateRange.to)
          toDate.setHours(23, 59, 59, 999)
          return createdDate >= fromDate && createdDate <= toDate
        }

        return createdDate >= fromDate
      })
    }

    if (searchTerm) {
      const term = searchTerm.toLowerCase()
      result = result.filter(
        (a) =>
          a.id.toLowerCase().includes(term) ||
          String(a.siteId).toLowerCase().includes(term) ||
          String(a.buyerId).toLowerCase().includes(term),
      )
    }

    result.sort((a, b) => {
      let comparison = 0

      if (sortBy === "date") {
        comparison = new Date(a.createdAt ?? 0).getTime() - new Date(b.createdAt ?? 0).getTime()
      } else if (sortBy === "buyer") {
        comparison = String(a.buyerId).localeCompare(String(b.buyerId))
      } else if (sortBy === "amount") {
        comparison = a.totalPayment - b.totalPayment
      }

      return sortOrder === "asc" ? comparison : -comparison
    })

    return result
  }, [completedAgreements, searchTerm, sortBy, sortOrder, timeRange, dateRange])

  const analytics = useMemo(() => {
    if (!completedAgreements || completedAgreements.length === 0) {
      return {
        totalAgreements: 0,
        totalValue: 0,
        countChange: 0,
        valueChange: 0,
        currentMonthValue: 0,
      }
    }

    // Calculate total value from paid installments only
    const totalValue = completedAgreements.reduce((sum, agreement) => {
      const paidInstallmentsValue = agreement.installments
        .filter((installment) => installment.paid)
        .reduce((installmentSum, installment) => installmentSum + installment.amount, 0)
      return sum + paidInstallmentsValue
    }, 0)

    // Calculate current month paid installments value
    const currentMonthValue = completedAgreements.reduce((sum, agreement) => {
      const now = new Date()
      const paidInstallmentsValue = agreement.installments
        .filter((installment) => {
          if (!installment.paid) return false
          const installmentDate = new Date(installment.date)
          return installmentDate.getMonth() === now.getMonth() && installmentDate.getFullYear() === now.getFullYear()
        })
        .reduce((installmentSum, installment) => installmentSum + installment.amount, 0)
      return sum + paidInstallmentsValue
    }, 0)

    const previousMonth = subMonths(new Date(), 1)
    // Calculate previous month paid installments value
    const previousMonthValue = completedAgreements.reduce((sum, agreement) => {
      const paidInstallmentsValue = agreement.installments
        .filter((installment) => {
          if (!installment.paid) return false
          const installmentDate = new Date(installment.date)
          return (
            installmentDate.getMonth() === previousMonth.getMonth() &&
            installmentDate.getFullYear() === previousMonth.getFullYear()
          )
        })
        .reduce((installmentSum, installment) => installmentSum + installment.amount, 0)
      return sum + paidInstallmentsValue
    }, 0)

    const valueChange =
      previousMonthValue === 0 ? 100 : Math.round(((currentMonthValue - previousMonthValue) / previousMonthValue) * 100)

    const currentMonthCount = completedAgreements.filter((a) => {
      const now = new Date()
      return (
        a.createdAt !== undefined &&
        new Date(a.createdAt).getMonth() === now.getMonth() &&
        new Date(a.createdAt).getFullYear() === now.getFullYear()
      )
    }).length

    const previousMonthCount = completedAgreements.filter((a) => {
      return (
        a.createdAt !== undefined &&
        new Date(a.createdAt).getMonth() === previousMonth.getMonth() &&
        new Date(a.createdAt).getFullYear() === previousMonth.getFullYear()
      )
    }).length

    const countChange =
      previousMonthCount === 0 ? 100 : Math.round(((currentMonthCount - previousMonthCount) / previousMonthCount) * 100)

    return {
      totalAgreements: completedAgreements.length,
      totalValue,
      countChange,
      valueChange,
      currentMonthValue,
    }
  }, [completedAgreements])

  const handleAgreementHover = useCallback(
    (agreementId: string) => {
      prefetchAgreement(agreementId)
    },
    [prefetchAgreement],
  )

  const handleDownload = useCallback(
    (agreementId: string) => {
      toast.success("Download feature coming soon!")
    },
    [toast],
  )

  const viewAgreementDetails = useCallback((agreement: Agreement) => {
    setSelectedAgreement(agreement)
    setIsDetailOpen(true)
  }, [])

  const openDeedProcess = useCallback((agreement: Agreement) => {
    // console.log("Opening deed process for agreement:", agreement.id) 
    setSelectedAgreement(agreement)
    setIsDeedProcessOpen(true)
  }, [])

  const handleViewFullAgreement = async () => {
    if (!selectedAgreement) {
      toast.error("No agreement selected")
      return
    }

    toast.loading("Loading agreement...", { id: "view-agreement" })

    try {
      const response = await fetch("/agreement-template.html")
      if (!response.ok) {
        throw new Error(`Failed to load agreement template: ${response.statusText}`)
      }
      let htmlTemplate = await response.text()

      const buyer = selectedAgreement.buyerId || {}
      const site = selectedAgreement.siteId || {}
      const lots = Array.isArray(selectedAgreement.lotIds) ? selectedAgreement.lotIds : []
      const installments = Array.isArray(selectedAgreement.installments) ? selectedAgreement.installments : []

      htmlTemplate = htmlTemplate.replace(/\{\{ProjectName\}\}/g, site.name || "N/A")
      htmlTemplate = htmlTemplate.replace(/\{\{CustomerName\}\}/g, buyer.fullName || "N/A")
      htmlTemplate = htmlTemplate.replace(/\{\{CustomerAddress\}\}/g, buyer.address || "N/A")
      htmlTemplate = htmlTemplate.replace(/\{\{CustomerNIC\}\}/g, buyer.nic || "N/A")
      htmlTemplate = htmlTemplate.replace(/\{\{CustomerContact\}\}/g, buyer.mobile || "N/A")
      htmlTemplate = htmlTemplate.replace(/\{\{CustomerEmail\}\}/g, buyer.email || "N/A")
      htmlTemplate = htmlTemplate.replace(/\{\{DeedNumber\}\}/g, site.deedNumber || "1637")
      htmlTemplate = htmlTemplate.replace(/\{\{DeedLawyer\}\}/g, site.lawyerName || "W P I P Wicramasooriya")
      htmlTemplate = htmlTemplate.replace(
        /\{\{DeedDate\}\}/g,
        site.deedDate ? format(new Date(site.deedDate), "dd MMMM yyyy") : "19 March 2023",
      )
      htmlTemplate = htmlTemplate.replace(/\{\{PlanNumber\}\}/g, site.planNumber || "9728")
      htmlTemplate = htmlTemplate.replace(/\{\{PlanSurveyor\}\}/g, site.surveyorName || "J A W Carvalho")
      htmlTemplate = htmlTemplate.replace(
        /\{\{PlanDate\}\}/g,
        site.planDate ? format(new Date(site.planDate), "dd MMMM yyyy") : "24 March 2023",
      )
      htmlTemplate = htmlTemplate.replace(
        /\{\{DateOfIssue\}\}/g,
        format(new Date(selectedAgreement.createdAt || Date.now()), "dd MMMM yyyy"),
      )
      htmlTemplate = htmlTemplate.replace(
        /\{\{QuotationID\}\}/g,
        selectedAgreement.id ? selectedAgreement.id.slice(-6) : "N/A",
      )

      const newWindow = window.open("", "_blank")
      if (newWindow) {
        newWindow.document.write(htmlTemplate)
        newWindow.document.close()
      } else {
        toast.error("Could not open new window", { id: "view-agreement" })
      }
    } catch (error) {
      console.error("Error viewing full agreement:", error)
      toast.error("Failed to load agreement template", { id: "view-agreement" })
    }
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
          <div className="flex h-16 items-center justify-between px-4 md:px-6">
            <div className="flex items-center gap-2 md:gap-4">
              <div className="flex items-center">
                <MobileNav />
              </div>
            </div>
            <div className="flex items-center gap-2 md:gap-4">
              <div className="relative w-full max-w-[180px] md:max-w-[240px]">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search completed agreements..."
                  className="w-full pl-8"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Link href="/sites">
                <Button size="sm" className="hidden md:flex">
                  <Plus className="mr-2 h-4 w-4" />
                  New Agreement
                </Button>
              </Link>
              <UserNav />
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          <div className="container py-6 md:py-8">
            <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Completed Agreements</h2>
                <p className="text-muted-foreground">View all completed customer agreements</p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      className={cn("justify-start text-left font-normal", !dateRange && "text-muted-foreground")}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {dateRange?.from ? (
                        dateRange.to ? (
                          <>
                            {format(dateRange.from, "LLL dd, y")} - {format(dateRange.to, "LLL dd, y")}
                          </>
                        ) : (
                          format(dateRange.from, "LLL dd, y")
                        )
                      ) : (
                        <span>Filter by date</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <CalendarComponent
                      mode="range"
                      defaultMonth={dateRange?.from}
                      selected={dateRange}
                      onSelect={(date) => {
                        if (date instanceof Date) {
                          setDateRange({ from: date, to: undefined })
                        } else if (date) {
                          setDateRange({ from: date.from, to: date.to })
                        }
                      }}
                      numberOfMonths={2}
                    />
                    {dateRange && (
                      <div className="p-3 border-t">
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full bg-transparent"
                          onClick={() => setDateRange(undefined)}
                        >
                          Clear dates
                        </Button>
                      </div>
                    )}
                  </PopoverContent>
                </Popover>

                <div className="flex gap-2 ml-auto">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowAnalytics(!showAnalytics)}
                    className="hidden md:flex"
                  >
                    <BarChart3 className="mr-2 h-4 w-4" />
                    {showAnalytics ? "Hide Analytics" : "Show Analytics"}
                  </Button>
                  <Link href="/agreements/new" className="md:hidden">
                    <Button size="sm">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>

            {showAnalytics && (
              <div className="mb-8">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium">Completed Agreements Analytics</h3>
                  <Select value={timeRange} onValueChange={setTimeRange}>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Select time range" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Time</SelectItem>
                      <SelectItem value="year">This Year</SelectItem>
                      <SelectItem value="quarter">This Quarter</SelectItem>
                      <SelectItem value="month">This Month</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <AnalyticsSummaryCard
                    title="Total Completed Agreements"
                    value={analytics.totalAgreements}
                    icon={<CheckCircle2 className="h-4 w-4 text-green-500" />}
                    change={analytics.countChange}
                    changeType={
                      analytics.countChange > 0 ? "increase" : analytics.countChange < 0 ? "decrease" : "neutral"
                    }
                  />
                  <AnalyticsSummaryCard
                    title="Total Completed Value"
                    value={`LKR${analytics.totalValue.toLocaleString()}`}
                    icon={<DollarSign className="h-4 w-4 text-green-500" />}
                    change={analytics.valueChange}
                    changeType={
                      analytics.valueChange > 0 ? "increase" : analytics.valueChange < 0 ? "decrease" : "neutral"
                    }
                  />
                </div>
              </div>
            )}

            <div className="mt-4">
              {isMobile ? (
                <div className="space-y-4">
                  {isLoading ? (
                    <div className="text-center py-8">
                      <p className="text-muted-foreground">Loading completed agreements...</p>
                    </div>
                  ) : isError ? (
                    <div className="text-center py-8">
                      <p className="text-destructive mb-2">Failed to load completed agreements</p>
                      <Button variant="outline" size="sm" onClick={refresh}>
                        Try again
                      </Button>
                    </div>
                  ) : filteredAgreements.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-muted-foreground">No completed agreements found</p>
                    </div>
                  ) : (
                    filteredAgreements.map((agreement) => {
                      const deed = deedsByAgreementId.get(agreement.id)
                      return (
                        <AgreementCard
                          key={agreement.id}
                          agreement={agreement}
                          deed={deed}
                          onView={() => viewAgreementDetails(agreement)}
                          onDeedAction={() => openDeedProcess(agreement)}
                          onMouseEnter={() => handleAgreementHover(agreement.id)}
                        />
                      )
                    })
                  )}
                </div>
              ) : (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Agreement ID</TableHead>
                        <TableHead>Buyer</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Project & Lots</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Agreement Status</TableHead>
                        <TableHead>Deed Stage</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {isLoading || deedsLoading ? (
                        <TableRow>
                          <TableCell colSpan={8} className="h-24 text-center">
                            Loading completed agreements and deeds...
                          </TableCell>
                        </TableRow>
                      ) : isError || deedsError ? (
                        <TableRow>
                          <TableCell colSpan={8} className="h-24 text-center">
                            <div className="flex flex-col items-center justify-center">
                              <p className="text-destructive mb-2">Failed to load completed agreements or deeds</p>
                              <Button variant="outline" size="sm" onClick={refresh}>
                                Try again
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : filteredAgreements.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={8} className="h-24 text-center">
                            No completed agreements found
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredAgreements.map((agreement: Agreement) => {
                          const deed = deedsByAgreementId.get(agreement.id)
                          return (
                            <TableRow key={agreement.id} onMouseEnter={() => handleAgreementHover(agreement.id)}>
                              <TableCell className="font-medium">{agreement.id}</TableCell>
                              <TableCell>
                                {typeof agreement.buyerId === "object" &&
                                agreement.buyerId !== null &&
                                "fullName" in agreement.buyerId
                                  ? (agreement.buyerId as { fullName?: string; email?: string }).fullName || "Unknown"
                                  : typeof agreement.buyerId === "string"
                                    ? agreement.buyerId
                                    : "Unknown"}
                              </TableCell>
                              <TableCell>
                                {agreement.createdAt ? format(new Date(agreement.createdAt), "MMM d, yyyy") : "N/A"}
                              </TableCell>
                              <TableCell>
                                Site Name:{" "}
                                {typeof agreement.siteId === "object" &&
                                agreement.siteId !== null &&
                                "name" in agreement.siteId
                                  ? (agreement.siteId as { name?: string }).name
                                  : typeof agreement.siteId === "string"
                                    ? agreement.siteId
                                    : "Unknown"}
                                <br />
                                <span className="text-xs text-muted-foreground">
                                  Lots:{" "}
                                  {Array.isArray(agreement.lotIds)
                                    ? agreement.lotIds
                                        .map((lot) =>
                                          typeof lot === "object" && lot !== null && "lotNumber" in lot
                                            ? (lot as { lotNumber?: string }).lotNumber
                                            : String(lot),
                                        )
                                        .join(", ")
                                    : ""}
                                </span>
                              </TableCell>
                              <TableCell>LKR{agreement.totalPayment.toLocaleString()}</TableCell>
                              <TableCell>
                                <StatusBadge status={agreement.status} />
                              </TableCell>
                              <TableCell>
                                {deed ? (
                                  <div className="space-y-1">
                                    <div className="text-sm font-medium">{deed.stage}</div>
                                    <DeedStatusBadge status={deed.status} />
                                  </div>
                                ) : (
                                  <div className="space-y-1">
                                    <div className="text-sm text-muted-foreground">No Deed Created</div>
                                    <DeedStatusBadge status="No Deed" />
                                  </div>
                                )}
                              </TableCell>
                              <TableCell className="text-right">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="icon" className="h-8 w-8">
                                    <MoreHorizontal className="h-4 w-4" />
                                    <span className="sr-only">Open menu</span>
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                <RoleGuard
                  requiredPermission={[
                    { module: "main_navigation", submodule: "Deed Process", action: "view" }
                  ]}
                >
                                  <DropdownMenuItem onClick={() => viewAgreementDetails(agreement)}>
                                    <FileText className="mr-2 h-4 w-4" />
                                    View Details
                                  </DropdownMenuItem>
                                  </RoleGuard>
                                  <RoleGuard
                  requiredPermission={[
                    { module: "main_navigation", submodule: "Deed Process", action: deed ? "view" : "create" }
                  ]}
                >
                                  <DropdownMenuItem onClick={() => openDeedProcess(agreement)}>
                                    {deed ? <Settings className="mr-2 h-4 w-4" /> : <Gavel className="mr-2 h-4 w-4" />}
                                    {deed ? "Manage Deed Process" : "Start Deed Process"}
                                  </DropdownMenuItem>
                                  </RoleGuard>
                                  <DropdownMenuItem onClick={() => handleDownload(agreement.id)}>
                                    <Download className="mr-2 h-4 w-4" />
                                    Download
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                          )
                        })
                      )}
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="sm:max-w-[700px]">
          <DialogHeader>
            <DialogTitle>Completed Agreement {selectedAgreement?.id}</DialogTitle>
            <DialogDescription>
              Created on{" "}
              {selectedAgreement?.createdAt ? format(new Date(selectedAgreement.createdAt), "MMMM d, yyyy") : "N/A"}
            </DialogDescription>
          </DialogHeader>
          {selectedAgreement && (
            <ScrollArea type="auto" className="max-h-[70vh]">
              <AgreementDetail agreement={selectedAgreement} />
            </ScrollArea>
          )}
          <DialogFooter className="flex-col sm:flex-row sm:justify-between">
            <Button variant="outline" className="mb-2 sm:mb-0 bg-transparent" onClick={handleViewFullAgreement}>
              <FileText className="mr-2 h-4 w-4" />
              View Full Agreement
            </Button>
            <div className="flex gap-2 w-full sm:w-auto">
              <Button variant="outline" onClick={() => setIsDetailOpen(false)} className="flex-1 sm:flex-initial">
                Close
              </Button>
              <Button
                onClick={() => selectedAgreement?.id && handleDownload(selectedAgreement.id)}
                disabled={!selectedAgreement?.id}
                className="flex-1 sm:flex-initial"
              >
                <Download className="mr-2 h-4 w-4" />
                Download
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <DeedProcessDialog
        agreement={selectedAgreement}
        isOpen={isDeedProcessOpen}
        onClose={() => {
          console.log("Closing deed process dialog")
          setIsDeedProcessOpen(false)
        }}
      />
    </div>
  )
}
