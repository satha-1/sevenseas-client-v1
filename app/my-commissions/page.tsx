"use client"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import {
  DollarSign,
  TrendingUp,
  Calendar,
  MapPin,
  Building,
  Download,
  RefreshCw,
  Wallet,
  AlertCircle,
  CheckCircle,
  Clock,
} from "lucide-react"
import { UserNav } from "@/components/user-nav"
import { MobileNav } from "@/components/mobile-nav"
import { toast } from "react-hot-toast"
import { safeLocalStorage } from "@/lib/safeLocalStorage"
import { commission_api } from "@/lib/swr-config"
import axios from "axios"

// Types
interface Commission {
  _id: string
  amount: number
  createdAt: string
  siteName: string
  lotNames: string[]
}

interface CommissionStats {
  totalCommissions: number
  totalAmount: number
  averageCommission: number
  commissionsThisMonth: number
  amountThisMonth: number
  availableForWithdrawal: number
}

interface WithdrawalRecord {
  _id: string
  amount: number
  message?: string
  status: "pending" | "approved" | "rejected" | "processed"
  createdAt: string
  updatedAt: string
  processedAt?: string
  processedBy?: {
    name: string
    email: string
  }
  rejectionReason?: string
}

interface WithdrawalRequest {
  amount: number
  message?: string
}

// Helper functions
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "LKR",
  }).format(amount)
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

const getCurrentUserId = (): string | null => {
  if (typeof window !== "undefined") {
    const userData = safeLocalStorage.getItem("sevenseas_user")
    if (userData) {
      try {
        const parsedUser = JSON.parse(userData)
        return parsedUser?.id || null
      } catch (e) {
        console.error("Failed to parse user data from local storage", e)
        return null
      }
    }
  }
  return null
}

const getWithdrawalStatusBadge = (status: string) => {
  switch (status) {
    case "pending":
      return {
        variant: "default" as const,
        className: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
        icon: <Clock className="h-3 w-3 mr-1" />,
        text: "Pending"
      }
    case "approved":
      return {
        variant: "default" as const,
        className: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
        icon: <CheckCircle className="h-3 w-3 mr-1" />,
        text: "Approved"
      }
    case "processed":
      return {
        variant: "default" as const,
        className: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
        icon: <CheckCircle className="h-3 w-3 mr-1" />,
        text: "Processed"
      }
    case "rejected":
      return {
        variant: "destructive" as const,
        className: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
        icon: <AlertCircle className="h-3 w-3 mr-1" />,
        text: "Rejected"
      }
    default:
      return {
        variant: "secondary" as const,
        className: "",
        icon: <Clock className="h-3 w-3 mr-1" />,
        text: status
      }
  }
}

export default function MyCommissionsPage() {
  const router = useRouter()
  
  
  // State management
  const [commissions, setCommissions] = useState<Commission[]>([])
  const [withdrawalRecords, setWithdrawalRecords] = useState<WithdrawalRecord[]>([])
  const [stats, setStats] = useState<CommissionStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [showWithdrawalDialog, setShowWithdrawalDialog] = useState(false)
  const [isSubmittingWithdrawal, setIsSubmittingWithdrawal] = useState(false)

  // Pagination
  const itemsPerPage = 8
  const [commissionsPage, setCommissionsPage] = useState(1)
  const [withdrawalsPage, setWithdrawalsPage] = useState(1)
  
  // Withdrawal form state
  const [withdrawalForm, setWithdrawalForm] = useState<WithdrawalRequest>({
    amount: 0,
    message: "",
  })

  // Calculate statistics from commission data
  const calculateStats = (commissionData: Commission[], availableBalance: number): CommissionStats => {
    const totalAmount = commissionData.reduce((sum, commission) => sum + commission.amount, 0)
    const totalCommissions = commissionData.length
    const averageCommission = totalCommissions > 0 ? totalAmount / totalCommissions : 0

    // Calculate this month's data
    const currentDate = new Date()
    const currentMonth = currentDate.getMonth()
    const currentYear = currentDate.getFullYear()
    
    const thisMonthCommissions = commissionData.filter((commission) => {
      const commissionDate = new Date(commission.createdAt)
      return (
        commissionDate.getMonth() === currentMonth &&
        commissionDate.getFullYear() === currentYear
      )
    })
    
    const commissionsThisMonth = thisMonthCommissions.length
    const amountThisMonth = thisMonthCommissions.reduce((sum, commission) => sum + commission.amount, 0)
    
    // Use the available commission from the API response instead of calculating it
    const availableForWithdrawal = availableBalance

    return {
      totalCommissions,
      totalAmount,
      averageCommission,
      commissionsThisMonth,
      amountThisMonth,
      availableForWithdrawal,
    }
  }

  // Fetch withdrawal records
  const fetchWithdrawalRecords = async (userId: string) => {
    try {
      const response = await commission_api.get(`/withdrawals/user/${userId}`)
      const data = response.data

      if (data.success) {
        setWithdrawalRecords(data.data || [])
      } else {
        throw new Error(data.error || "Failed to fetch withdrawal records")
      }
    } catch (error: any) {
      console.error("Error fetching withdrawal records:", error)
      // Don't show error toast for withdrawal records as they're optional
      setWithdrawalRecords([])
    }
  }

  // Fetch commissions data
  const fetchCommissions = async (showRefreshIndicator = false) => {
    const userId = getCurrentUserId()
    if (!userId) {
      toast.error("You must be logged in to view your commissions.")
      router.push("/login")
      return
    }

    if (showRefreshIndicator) {
      setIsRefreshing(true)
    } else {
      setIsLoading(true)
    }

    try {
      const response = await commission_api.get(`/commission-summery/commisions/${userId}`)
      const data = response.data

      if (data.success) {
        const commissionsData = data.data.transformedCommissions || []
        const availableBalance = data.data.availableCommission || 0
        
        setCommissions(commissionsData)
        setStats(calculateStats(commissionsData, availableBalance))
        
        // Also fetch withdrawal records
        await fetchWithdrawalRecords(userId)
        
        if (showRefreshIndicator) {
          toast.success("Commission data refreshed.")
        }
      } else {
        throw new Error(data.error || "Failed to fetch commissions")
      }
    } catch (error: any) {
      console.error("Error fetching commissions:", error)
      let errorMessage = "Failed to load commission data"
      
      if (axios.isAxiosError(error)) {
        errorMessage = error.response?.data?.message || error.message || errorMessage
        // Handle 401 specifically
        if (error.response?.status === 401) {
          errorMessage = "Not authorized to access this route. Please log in again."
        }
      } else {
        errorMessage = error.message || errorMessage
      }
      
      toast.error(errorMessage)
    } finally {
      setIsLoading(false)
      setIsRefreshing(false)
    }
  }

  // Handle withdrawal request submission
  const handleWithdrawalSubmit = async () => {
    if (!stats) return

    // Validation
    if (withdrawalForm.amount <= 0) {
      toast.error("Please enter a valid withdrawal amount.")
      return
    }

    if (withdrawalForm.amount > stats.availableForWithdrawal) {
      toast.error("Withdrawal amount exceeds available balance.")
      return
    }



    setIsSubmittingWithdrawal(true)

    try {
      const response = await commission_api.post("/withdrawals", {
        userId: getCurrentUserId(),
        amount: withdrawalForm.amount,
        message: withdrawalForm.message || '',
      })

      const data = response.data

      if (data.success) {
        toast.success("Withdrawal request submitted successfully.")
        
        setShowWithdrawalDialog(false)
        setWithdrawalForm({
          amount: 0,
          message: "",
        })
        
        // Refresh commission data (this will also refresh withdrawal records)
        fetchCommissions(true)
      } else {
        throw new Error(data.error || "Failed to submit withdrawal request")
      }
    } catch (error: any) {
      console.error("Error submitting withdrawal:", error)
      let errorMessage = "Failed to submit withdrawal request. Please try again."
      
      if (axios.isAxiosError(error)) {
        errorMessage = error.response?.data?.message || error.message || errorMessage
        // Handle 401 specifically
        if (error.response?.status === 401) {
          errorMessage = "Not authorized to submit withdrawal requests. Please log in again."
        }
      } else {
        errorMessage = error.message || errorMessage
      }
      
      toast.error(errorMessage)
    } finally {
      setIsSubmittingWithdrawal(false)
    }
  }

  // Load data on component mount
  useEffect(() => {
    fetchCommissions()
  }, [])

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="flex items-center space-x-2">
          <RefreshCw className="h-6 w-6 animate-spin" />
          <span>Loading your commissions...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen overflow-hidden bg-muted/40">
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Header */}
        <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur">
          <div className="flex h-16 items-center justify-between px-4 md:px-6">
            <div className="flex items-center gap-2 md:gap-4">
              <MobileNav />
              <h1 className="text-lg font-semibold">My Commissions</h1>
            </div>
            <div className="flex items-center gap-2 md:gap-4">
              {isRefreshing && (
                <div className="flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400">
                  <RefreshCw className="h-3 w-3 animate-spin" />
                  <span>Refreshing...</span>
                </div>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={() => fetchCommissions(true)}
                disabled={isRefreshing}
                className="flex items-center gap-2"
              >
                <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
              <UserNav />
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto">
          <div className="container py-6 md:py-8 space-y-6">
            {/* Statistics Cards */}
            {stats && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Earnings</CardTitle>
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{formatCurrency(stats.totalAmount)}</div>
                    <p className="text-xs text-muted-foreground">
                      From {stats.totalCommissions} commission{stats.totalCommissions !== 1 ? 's' : ''}
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">This Month</CardTitle>
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{formatCurrency(stats.amountThisMonth)}</div>
                    <p className="text-xs text-muted-foreground">
                      {stats.commissionsThisMonth} commission{stats.commissionsThisMonth !== 1 ? 's' : ''} this month
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Average Commission</CardTitle>
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{formatCurrency(stats.averageCommission)}</div>
                    <p className="text-xs text-muted-foreground">
                      Per commission earned
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Available Balance</CardTitle>
                    <Wallet className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-green-600">{formatCurrency(stats.availableForWithdrawal)}</div>
                    <p className="text-xs text-muted-foreground">
                      Ready for withdrawal
                    </p>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <Dialog open={showWithdrawalDialog} onOpenChange={setShowWithdrawalDialog}>
                <DialogTrigger asChild>
                  <Button 
                    className="bg-green-600 hover:bg-green-700"
                    disabled={!stats || stats.availableForWithdrawal <= 0}
                  >
                    <Download className="mr-2 h-4 w-4" />
                    Request Withdrawal
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>Request Withdrawal</DialogTitle>
                    <DialogDescription>
                      Submit a withdrawal request for your available commission balance.
                    </DialogDescription>
                  </DialogHeader>
                  
                  <div className="space-y-4">
                    {/* Available Balance Info */}
                    <div className="bg-green-50 dark:bg-green-950/50 p-3 rounded-lg border border-green-200 dark:border-green-800/50">
                      <div className="flex items-center gap-2 text-green-800 dark:text-green-200">
                        <Wallet className="h-4 w-4" />
                        <span className="font-semibold">Available Balance: {stats && formatCurrency(stats.availableForWithdrawal)}</span>
                      </div>
                    </div>

                    {/* Withdrawal Amount */}
                    <div className="space-y-2">
                      <Label htmlFor="withdrawal-amount">Withdrawal Amount</Label>
                      <Input
                        id="withdrawal-amount"
                        type="number"
                        placeholder="Enter amount"
                        value={withdrawalForm.amount || ''}
                        onChange={(e) => setWithdrawalForm(prev => ({
                          ...prev,
                          amount: parseFloat(e.target.value) || 0
                        }))}
                        max={stats?.availableForWithdrawal || 0}
                        min="0"
                        step="0.01"
                      />
                    </div>

                    {/* Message */}
                    <div className="space-y-2">
                      <Label htmlFor="withdrawal-message">Message (Optional)</Label>
                      <Textarea
                        id="withdrawal-message"
                        placeholder="Optional message for withdrawal..."
                        value={withdrawalForm.message || ''}
                        onChange={(e) => setWithdrawalForm(prev => ({
                          ...prev,
                          message: e.target.value
                        }))}
                        rows={2}
                      />
                    </div>


                  </div>

                  <DialogFooter className="flex flex-col gap-2">
                    {/* Show warning if amount exceeds available balance */}
                    {stats && withdrawalForm.amount > stats.availableForWithdrawal && (
                      <div className="flex items-center gap-2 text-red-600 text-sm">
                        <AlertCircle className="h-4 w-4" />
                        <span>Amount exceeds available balance of {formatCurrency(stats.availableForWithdrawal)}</span>
                      </div>
                    )}
                    
                    <div className="flex gap-2 w-full">
                      <Button variant="outline" onClick={() => setShowWithdrawalDialog(false)}>
                        Cancel
                      </Button>
                      <Button 
                        onClick={handleWithdrawalSubmit} 
                        disabled={isSubmittingWithdrawal || !stats || withdrawalForm.amount > stats.availableForWithdrawal || withdrawalForm.amount <= 0}
                        className="bg-green-600 hover:bg-green-700 disabled:opacity-50"
                      >
                        {isSubmittingWithdrawal ? (
                          <>
                            <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                            Submitting...
                          </>
                        ) : (
                          <>
                            <Download className="mr-2 h-4 w-4" />
                            Submit Request
                          </>
                        )}
                      </Button>
                    </div>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>

            {/* Commissions Table */}
            <Card>
              <CardHeader>
                <CardTitle>Commission History</CardTitle>
                <CardDescription>
                  All your commission earnings and details
                </CardDescription>
              </CardHeader>
              <CardContent>
                {commissions.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <DollarSign className="h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium">No Commissions Yet</h3>
                    <p className="text-muted-foreground mt-2">
                      Your commission earnings will appear here once you start making sales.
                    </p>
                  </div>
                ) : (
                  (() => {
                    // Sort commissions with latest updated/created first
                    const sortedCommissions = [...commissions].sort((a, b) => {
                      const aTime = new Date((a as any).updatedAt || a.createdAt).getTime()
                      const bTime = new Date((b as any).updatedAt || b.createdAt).getTime()
                      return bTime - aTime
                    })

                    const totalCommissions = sortedCommissions.length
                    const commissionsStart = (commissionsPage - 1) * itemsPerPage
                    const commissionsEnd = commissionsStart + itemsPerPage
                    const paginatedCommissions = sortedCommissions.slice(commissionsStart, commissionsEnd)

                    return (
                      <>
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Date</TableHead>
                              <TableHead>Site</TableHead>
                              <TableHead>Lots</TableHead>
                              <TableHead className="text-right">Amount</TableHead>
                              <TableHead>Status</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {paginatedCommissions.map((commission) => (
                              <TableRow key={commission._id}>
                                <TableCell className="font-medium">
                                  {formatDate((commission as any).updatedAt || commission.createdAt)}
                                </TableCell>
                                <TableCell>
                                  <div className="flex items-center gap-2">
                                    <Building className="h-4 w-4 text-muted-foreground" />
                                    <span>{commission.siteName}</span>
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <div className="flex flex-wrap gap-1">
                                    {commission.lotNames.map((lotName, index) => (
                                      <Badge key={index} variant="secondary" className="text-xs">
                                        <MapPin className="h-3 w-3 mr-1" />
                                        {lotName}
                                      </Badge>
                                    ))}
                                  </div>
                                </TableCell>
                                <TableCell className="text-right font-bold text-green-600">
                                  {formatCurrency(commission.amount)}
                                </TableCell>
                                <TableCell>
                                  <Badge variant="default" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                                    <CheckCircle className="h-3 w-3 mr-1" />
                                    Paid
                                  </Badge>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>

                        {totalCommissions > itemsPerPage && (
                          <div className="mt-4 flex items-center justify-between">
                            <p className="text-sm text-muted-foreground">
                              Showing {commissionsStart + 1} to {Math.min(commissionsEnd, totalCommissions)} of {totalCommissions} commissions
                            </p>
                            <div className="flex items-center gap-2">
                              <Button variant="outline" size="sm" onClick={() => setCommissionsPage(Math.max(1, commissionsPage - 1))} disabled={commissionsPage === 1}>
                                Previous
                              </Button>
                              <Button variant="outline" size="sm" onClick={() => setCommissionsPage(Math.min(Math.ceil(totalCommissions / itemsPerPage), commissionsPage + 1))} disabled={commissionsPage >= Math.ceil(totalCommissions / itemsPerPage)}>
                                Next
                              </Button>
                            </div>
                          </div>
                        )}
                      </>
                    )
                  })()
                )}
              </CardContent>
            </Card>

            {/* Withdrawal Requests Table */}
            <Card>
              <CardHeader>
                <CardTitle>Withdrawal Requests</CardTitle>
                <CardDescription>
                  Your withdrawal requests and their current status
                </CardDescription>
              </CardHeader>
              <CardContent>
                {withdrawalRecords.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <Wallet className="h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium">No Withdrawal Requests</h3>
                    <p className="text-muted-foreground mt-2">
                      You haven't made any withdrawal requests yet. Click "Request Withdrawal" to submit your first request.
                    </p>
                  </div>
                ) : (
                  (() => {
                    // Sort withdrawals by updatedAt (fallback to createdAt) desc so latest updated appear first
                    const sortedWithdrawals = [...withdrawalRecords].sort((a, b) => {
                      const aTime = new Date(a.updatedAt || a.createdAt).getTime()
                      const bTime = new Date(b.updatedAt || b.createdAt).getTime()
                      return bTime - aTime
                    })

                    const totalWithdrawals = sortedWithdrawals.length
                    const withdrawalsStart = (withdrawalsPage - 1) * itemsPerPage
                    const withdrawalsEnd = withdrawalsStart + itemsPerPage
                    const paginatedWithdrawals = sortedWithdrawals.slice(withdrawalsStart, withdrawalsEnd)

                    return (
                      <>
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Date Requested</TableHead>
                              <TableHead className="text-right">Amount</TableHead>
                              <TableHead>Status</TableHead>
                              <TableHead>Message</TableHead>
                              <TableHead>Processed By</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {paginatedWithdrawals.map((withdrawal) => {
                              const statusBadge = getWithdrawalStatusBadge(withdrawal.status)
                              return (
                                <TableRow key={withdrawal._id}>
                                  <TableCell className="font-medium">
                                    {formatDate(withdrawal.createdAt)}
                                  </TableCell>
                                  <TableCell className="text-right font-bold text-blue-600">
                                    {formatCurrency(withdrawal.amount)}
                                  </TableCell>
                                  <TableCell>
                                    <Badge variant={statusBadge.variant} className={statusBadge.className}>
                                      {statusBadge.icon}
                                      {statusBadge.text}
                                    </Badge>
                                  </TableCell>
                                  <TableCell>
                                    <div className="max-w-xs">
                                      {withdrawal.message ? (
                                        <span className="text-sm">{withdrawal.message}</span>
                                      ) : (
                                        <span className="text-sm text-muted-foreground">No message</span>
                                      )}
                                      {withdrawal.rejectionReason && (
                                        <div className="mt-1 p-2 bg-red-50 dark:bg-red-950/50 rounded text-xs text-red-700 dark:text-red-300">
                                          <strong>Rejection Reason:</strong> {withdrawal.rejectionReason}
                                        </div>
                                      )}
                                    </div>
                                  </TableCell>
                                  <TableCell>
                                    {withdrawal.processedBy ? (
                                      <div className="text-sm">
                                        <div className="font-medium">{withdrawal.processedBy.name}</div>
                                        <div className="text-muted-foreground">{withdrawal.processedBy.email}</div>
                                        {withdrawal.processedAt && (
                                          <div className="text-xs text-muted-foreground mt-1">
                                            {formatDate(withdrawal.processedAt)}
                                          </div>
                                        )}
                                      </div>
                                    ) : (
                                      <span className="text-sm text-muted-foreground">Not processed</span>
                                    )}
                                  </TableCell>
                                </TableRow>
                              )
                            })}
                          </TableBody>
                        </Table>

                        {totalWithdrawals > itemsPerPage && (
                          <div className="mt-4 flex items-center justify-between">
                            <p className="text-sm text-muted-foreground">
                              Showing {withdrawalsStart + 1} to {Math.min(withdrawalsEnd, totalWithdrawals)} of {totalWithdrawals} withdrawal requests
                            </p>
                            <div className="flex items-center gap-2">
                              <Button variant="outline" size="sm" onClick={() => setWithdrawalsPage(Math.max(1, withdrawalsPage - 1))} disabled={withdrawalsPage === 1}>
                                Previous
                              </Button>
                              <Button variant="outline" size="sm" onClick={() => setWithdrawalsPage(Math.min(Math.ceil(totalWithdrawals / itemsPerPage), withdrawalsPage + 1))} disabled={withdrawalsPage >= Math.ceil(totalWithdrawals / itemsPerPage)}>
                                Next
                              </Button>
                            </div>
                          </div>
                        )}
                      </>
                    )
                  })()
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  )
}