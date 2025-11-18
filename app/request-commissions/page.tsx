"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { FileText, Search, Filter, Download, User, CheckCircle, MapPin, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Separator } from "@/components/ui/separator"
import { UserNav } from "@/components/user-nav"
import { MobileNav } from "@/components/mobile-nav"
import { useSignedAgreementsByCurrentUser } from "@/hooks/use-agreements"
import { useCommissionRequests } from "@/hooks/use-commission-requests"
import { toast } from "react-hot-toast"
import type { Agreement } from "@/types/Agreement"
import { CommissionRequestDialog } from "@/components/commission-request-dialog"

// Helper functions
const formatCurrency = (amount?: number) => {
  if (amount === undefined || amount === null) return "N/A"
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "LKR",
  }).format(amount)
}

const formatDate = (dateString?: string) => {
  if (!dateString) return "N/A"
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

const AgreementCard = ({ agreement }: { agreement: Agreement }) => {
  
  const [showCommissionDialog, setShowCommissionDialog] = useState(false)

  const {
    requests: commissionRequests,
    isLoading: isLoadingRequests,
    createCommissionRequest,
  } = useCommissionRequests({
    agreementId: agreement.id,
    limit: 1000,
  })

  const calculateTotalLandValue = (lotIds: any[]) => {
    return lotIds.reduce((total, lot) => total + (lot.listingPrice || 0), 0)
  }

  const calculateCommissionEligibility = () => {
    const totalLandValue = agreement.totalBeforeDiscount || calculateTotalLandValue(agreement.lotIds)
    if (totalLandValue === 0) {
      return { canRequestCommission: false, remainingCommission: 0, reason: "Total land value is zero." }
    }

    const maxCommissionRate = 0.0125
    const paymentTargetRate = 0.4

    const maxCommissionAmount = totalLandValue * maxCommissionRate
    const fortyPercentTarget = totalLandValue * paymentTargetRate

    const createdDate = new Date(agreement.createdAt || "")
    const threeMonthsLater = new Date(createdDate)
    threeMonthsLater.setMonth(threeMonthsLater.getMonth() + 3)

    const currentDate = new Date()
    const isWithinThreeMonths = currentDate <= threeMonthsLater

    const paidWithinThreeMonths = agreement.installments
      .filter((inst) => {
        const instDate = new Date(inst.date)
        return inst.paid && instDate <= threeMonthsLater
      })
      .reduce((total, inst) => total + inst.amount, 0)

    const paymentProgress = fortyPercentTarget > 0 ? Math.min(paidWithinThreeMonths / fortyPercentTarget, 1) : 0
    const earnedCommission = maxCommissionAmount * paymentProgress

    const previouslyRequestedCommission = (
      Array.isArray(commissionRequests) ? commissionRequests : commissionRequests?.data || []
    ).reduce((total, request) => {
      // Only count non-rejected requests as previously requested
      if (request.status === "rejected") {
        return total
      }
      const requestTotalPercentage = request.commission.reduce((sum, c) => sum + c.commissionPercentage, 0)
      return total + totalLandValue * (requestTotalPercentage / 100)
    }, 0)

    const remainingCommission = earnedCommission - previouslyRequestedCommission

    const canRequestCommission = isWithinThreeMonths && remainingCommission > 1

    let reason = ""
    if (!canRequestCommission) {
      if (!isWithinThreeMonths) reason = `Commission period expired on ${formatDate(threeMonthsLater.toISOString())}.`
      else if (remainingCommission <= 1)
        reason = "All earned commission has been requested or the remaining amount is too small."
      else reason = "No payments made towards the 40% target yet."
    }

    return {
      totalLandValue,
      fortyPercentTarget,
      maxCommissionAmount,
      paidWithinThreeMonths,
      paymentProgress,
      earnedCommission,
      previouslyRequestedCommission,
      remainingCommission,
      isWithinThreeMonths,
      deadline: threeMonthsLater,
      canRequestCommission,
      reason,
    }
  }

  const eligibility = calculateCommissionEligibility()

  const handleDownloadAgreement = () => {
    toast.success(`Download Initiated - Downloading agreement ${agreement.id.slice(-8)}.`, {
      id: "download"
    })
  }

  const handleCommissionRequestSuccess = () => {
    // toast(
    //   id: "success",
    //   title: "Success",
    //   description: "Commission request created successfully!",
    // })
    setShowCommissionDialog(false)
  }

  const handleRequestCommission = () => {
    if (eligibility.canRequestCommission) {
      setShowCommissionDialog(true)
    }
  }

  return (
    <>
      <Card key={agreement.id} className="overflow-hidden flex flex-col">
        <CardHeader className="pb-3">
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-xl">Agreement {agreement.id.slice(-8)}</CardTitle>
              <CardDescription className="mt-1">Site: {agreement.siteId?.name || "Unknown Site"}</CardDescription>
            </div>
            <div className="flex flex-col gap-2 items-end">
              <Badge variant="secondary">
                <CheckCircle className="h-3 w-3 mr-1 text-green-600" />
                Signed
              </Badge>
              {!eligibility.isWithinThreeMonths && (
                <Badge variant="destructive">
                  <Clock className="h-3 w-3 mr-1" />
                  Expired
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="pb-4 space-y-4 flex-grow">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex items-start gap-2">
              <User className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
              <div>
                <p className="font-medium leading-tight">{agreement.buyerId?.fullName || "N/A"}</p>
                <p className="text-muted-foreground text-xs">Team: {agreement.teamId?.name || "N/A"}</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <MapPin className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
              <div>
                <p className="font-medium leading-tight">
                  Lots: {agreement.lotIds.map((lot) => lot.lotNumber).join(", ") || "N/A"}
                </p>
                <p className="text-muted-foreground text-xs">Created: {formatDate(agreement.createdAt)}</p>
              </div>
            </div>
          </div>

          <Separator />

          {/* Commission Calculation Details */}
          <div className="bg-muted/40 p-3 rounded-lg space-y-2">
            <h4 className="font-semibold text-sm">Commission Status</h4>
            <div className="w-full bg-muted rounded-full h-2.5">
              <div
                className="bg-blue-600 h-2.5 rounded-full"
                style={{ width: `${(eligibility.paymentProgress ?? 0) * 100}%` }}
              />
            </div>
            <div className="flex justify-between items-center text-xs text-muted-foreground">
              <span>Paid (3mo): {formatCurrency(eligibility.paidWithinThreeMonths)}</span>
              <span>Target: {formatCurrency(eligibility.fortyPercentTarget)}</span>
            </div>
            <div className="space-y-1 pt-1">
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Total Land Value</span>
                <span className="font-medium">{formatCurrency(eligibility.totalLandValue)}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Max Commission (1.25%)</span>
                <span className="font-medium">{formatCurrency(eligibility.maxCommissionAmount)}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Earned Commission</span>
                <span className="font-medium text-green-600">{formatCurrency(eligibility.earnedCommission)}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Previously Requested</span>
                <span className="font-medium text-orange-600">
                  -{formatCurrency(eligibility.previouslyRequestedCommission)}
                </span>
              </div>
            </div>
          </div>

          {/* Commission Action Area */}
          {eligibility.canRequestCommission ? (
            <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded-lg text-center">
              <p className="text-sm font-medium text-green-800 dark:text-green-200">Available to Request</p>
              <p className="text-2xl font-bold text-green-700 dark:text-green-300">
                {formatCurrency(eligibility.remainingCommission)}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Deadline: {eligibility.deadline ? formatDate(eligibility.deadline.toISOString()) : "N/A"}
              </p>
            </div>
          ) : (
            <div className="bg-gray-50 dark:bg-gray-800/20 p-3 rounded-lg text-center">
              <p className="text-sm font-medium text-gray-800 dark:text-gray-200">No Commission Available</p>
              <p className="text-xs text-muted-foreground mt-1">{eligibility.reason}</p>
            </div>
          )}
        </CardContent>
        <CardFooter className="flex justify-between pt-4 bg-muted/20">
          <Button variant="outline" size="sm" onClick={handleDownloadAgreement}>
            <Download className="mr-2 h-4 w-4" />
            Download
          </Button>
          <Button
            size="sm"
            onClick={handleRequestCommission}
            disabled={!eligibility.canRequestCommission || isLoadingRequests}
          >
            {isLoadingRequests ? "Loading..." : "Request Commission"}
          </Button>
        </CardFooter>
      </Card>
      {showCommissionDialog && (
        <CommissionRequestDialog
          open={showCommissionDialog}
          onOpenChange={setShowCommissionDialog}
          agreement={agreement}
          availableCommissionAmount={eligibility.remainingCommission}
          onSuccess={handleCommissionRequestSuccess}
          createCommissionRequest={createCommissionRequest}
        />
      )}
    </>
  )
}

// --- Main Page Component ---
export default function CommissionRequestPage() {
  const router = useRouter()
  const { agreements, isLoading, isError, error, refresh } = useSignedAgreementsByCurrentUser()
  const [searchQuery, setSearchQuery] = useState("")
  const [activeTab, setActiveTab] = useState("all")
  const [siteFilter, setSiteFilter] = useState<string | null>(null)

  // Filter agreements based on search query, active tab, and site filter
  const filteredAgreements = (agreements || []).filter((agreement) => {
    const matchesSearch =
      agreement.siteId?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      agreement.buyerId?.fullName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      agreement.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      agreement.teamId?.name?.toLowerCase().includes(searchQuery.toLowerCase())

    const totalPayment = agreement.totalPayment || 0
    const matchesTab =
      activeTab === "all" || (activeTab === "high-value" ? totalPayment > 100000 : totalPayment <= 100000)

    const matchesSite = siteFilter === null || agreement.siteId?.name === siteFilter

    return matchesSearch && matchesTab && matchesSite
  })

  // Get unique sites for filter
  const uniqueSites = Array.from(new Set((agreements || []).map((agreement) => agreement.siteId?.name).filter(Boolean)))

  if (isError) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <FileText className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium">Error loading agreements</h3>
            <p className="text-muted-foreground mt-2 mb-6">
              {error?.message || "Failed to load your signed agreements"}
            </p>
            <Button onClick={refresh}>Try Again</Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const renderContent = () => {
    if (isLoading) {
      return <div className="text-center py-12">Loading commission eligible agreements...</div>
    }
    if (filteredAgreements.length === 0) {
      return (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <FileText className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium">No agreements found</h3>
            <p className="text-muted-foreground mt-2 mb-6">
              {searchQuery || siteFilter
                ? "Try adjusting your search or filters"
                : "You don't have any signed agreements yet"}
            </p>
            <Button onClick={() => router.push("/agreements")}>
              <FileText className="mr-2 h-4 w-4" />
              View All Agreements
            </Button>
          </CardContent>
        </Card>
      )
    }
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredAgreements.map((agreement) => (
          <AgreementCard key={agreement.id} agreement={agreement} />
        ))}
      </div>
    )
  }

  return (
    <div className="flex h-screen overflow-hidden bg-muted/40">
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur">
          <div className="flex h-16 items-center justify-between px-4 md:px-6">
            <div className="flex items-center gap-2 md:gap-4">
              <MobileNav />
              {/* <div className="flex items-center gap-2">
                <FileText className="h-6 w-6 text-primary" />
                <h1 className="text-xl font-bold">Commission Request</h1>
              </div> */}
            </div>
            <div className="flex items-center gap-2 md:gap-4">
              <div className="relative w-full max-w-[180px] md:max-w-[240px]">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search agreements..."
                  className="w-full rounded-full pl-8"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <UserNav />
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          <div className="container py-6 md:py-8">
            <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Eligible Agreements</h2>
                <p className="text-muted-foreground">
                  Request proportional commissions based on payments made within 3 months.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline">
                      <Filter className="mr-2 h-4 w-4" />
                      {siteFilter ? `Site: ${siteFilter}` : "Filter by Site"}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-[200px]">
                    <DropdownMenuItem onClick={() => setSiteFilter(null)}>All Sites</DropdownMenuItem>
                    <DropdownMenuSeparator />
                    {uniqueSites.map((site) => (
                      <DropdownMenuItem key={site} onClick={() => setSiteFilter(site)}>
                        {site}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab} className="space-y-4">
              <TabsList>
                <TabsTrigger value="all">All Agreements</TabsTrigger>
                <TabsTrigger value="high-value">High Value (LKR 100K+)</TabsTrigger>
                <TabsTrigger value="standard">Standard</TabsTrigger>
              </TabsList>
              <TabsContent value="all">{renderContent()}</TabsContent>
              <TabsContent value="high-value">{renderContent()}</TabsContent>
              <TabsContent value="standard">{renderContent()}</TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  )
}
