"use client"
import { useState, useEffect } from "react"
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
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import {
  CheckCircle,
  XCircle,
  Clock,
  User,
  Calendar,
  DollarSign,
  Filter,
  RefreshCw,
  Eye,
  AlertTriangle,
  MessageSquare,
  Search,
} from "lucide-react"
import { UserNav } from "@/components/user-nav"
import { MobileNav } from "@/components/mobile-nav"
import { toast } from "react-hot-toast"
import { commission_api } from "@/lib/swr-config"
import axios from "axios"
import { RoleGuard } from "@/components/role-guard"

// Types
interface WithdrawalRequest {
  _id: string
  user: {
    _id: string
    name: string
    email: string
  }
  amount: number
  message?: string
  status: 'pending' | 'approved' | 'rejected' | 'processed'
  createdAt: string
  updatedAt: string
  processedAt?: string
  processedBy?: {
    _id: string
    name: string
    email: string
  }
  rejectionReason?: string
}

interface WithdrawalStats {
  totalRequests: number
  pendingRequests: number
  approvedRequests: number
  rejectedRequests: number
  processedRequests: number
  totalAmount: number
  pendingAmount: number
  processedAmount: number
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

const getStatusColor = (status: string) => {
  switch (status) {
    case 'pending':
      return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
    case 'approved':
      return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
    case 'rejected':
      return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
    case 'processed':
      return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
    default:
      return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
  }
}

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'pending':
      return <Clock className="h-3 w-3" />
    case 'approved':
      return <CheckCircle className="h-3 w-3" />
    case 'rejected':
      return <XCircle className="h-3 w-3" />
    case 'processed':
      return <CheckCircle className="h-3 w-3" />
    default:
      return <Clock className="h-3 w-3" />
  }
}

export default function WithdrawalRequestsPage() {
  
  
  // State management
  const [withdrawalRequests, setWithdrawalRequests] = useState<WithdrawalRequest[]>([])
  const [filteredRequests, setFilteredRequests] = useState<WithdrawalRequest[]>([])
  const [stats, setStats] = useState<WithdrawalStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [activeTab, setActiveTab] = useState("all")
  const [searchQuery, setSearchQuery] = useState("")
  
  // Dialog states
  const [selectedRequest, setSelectedRequest] = useState<WithdrawalRequest | null>(null)
  const [showApproveDialog, setShowApproveDialog] = useState(false)
  const [showRejectDialog, setShowRejectDialog] = useState(false)
  const [showProcessDialog, setShowProcessDialog] = useState(false)
  const [showDetailsDialog, setShowDetailsDialog] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [rejectionReason, setRejectionReason] = useState("")

  // Calculate statistics from withdrawal data
  const calculateStats = (requests: WithdrawalRequest[]): WithdrawalStats => {
    const totalRequests = requests.length
    const pendingRequests = requests.filter(r => r.status === 'pending').length
    const approvedRequests = requests.filter(r => r.status === 'approved').length
    const rejectedRequests = requests.filter(r => r.status === 'rejected').length
    const processedRequests = requests.filter(r => r.status === 'processed').length
    
    const totalAmount = requests.reduce((sum, r) => sum + r.amount, 0)
    const pendingAmount = requests.filter(r => r.status === 'pending').reduce((sum, r) => sum + r.amount, 0)
    const processedAmount = requests.filter(r => r.status === 'processed').reduce((sum, r) => sum + r.amount, 0)

    return {
      totalRequests,
      pendingRequests,
      approvedRequests,
      rejectedRequests,
      processedRequests,
      totalAmount,
      pendingAmount,
      processedAmount,
    }
  }

  // Filter requests based on active tab and search query
  const filterRequests = (requests: WithdrawalRequest[], tab: string, query: string) => {
    let filtered = requests

    // Filter by tab
    if (tab !== "all") {
      filtered = filtered.filter(request => request.status === tab)
    }

    // Filter by search query
    if (query) {
      const lowerQuery = query.toLowerCase()
      filtered = filtered.filter(request => 
        request.user.name.toLowerCase().includes(lowerQuery) ||
        request.user.email.toLowerCase().includes(lowerQuery) ||
        request.amount.toString().includes(lowerQuery) ||
        (request.message && request.message.toLowerCase().includes(lowerQuery))
      )
    }

    return filtered
  }

  // Fetch withdrawal requests
  const fetchWithdrawalRequests = async (showRefreshIndicator = false) => {
    if (showRefreshIndicator) {
      setIsRefreshing(true)
    } else {
      setIsLoading(true)
    }

    try {
      const response = await commission_api.get("/withdrawals")
      const data = response.data

      if (data.success) {
        setWithdrawalRequests(data.data)
        setStats(calculateStats(data.data))
        
        if (showRefreshIndicator) {
          toast.success("Withdrawal requests refreshed")
        }
      } else {
        throw new Error(data.error || "Failed to fetch withdrawal requests")
      }
    } catch (error: any) {
      console.error("Error fetching withdrawal requests:", error)
      let errorMessage = "Failed to load withdrawal requests"
      
      if (axios.isAxiosError(error)) {
        errorMessage = error.response?.data?.message || error.message || errorMessage
        if (error.response?.status === 401) {
          errorMessage = "Not authorized to access withdrawal requests. Please log in again."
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

  // Handle status update
  const handleStatusUpdate = async (requestId: string, newStatus: string, rejectionReason?: string) => {
    setIsSubmitting(true)

    try {
      const payload: any = { status: newStatus }
      if (rejectionReason) {
        payload.rejectionReason = rejectionReason
      }

      const response = await commission_api.put(`/withdrawals/${requestId}/status`, payload)
      const data = response.data

      if (data.success) {
        // Update local state
        setWithdrawalRequests(prev => 
          prev.map(request => 
            request._id === requestId 
              ? { ...request, ...data.data }
              : request
          )
        )

        toast.success(`Withdrawal request ${newStatus}`)

        // Close dialogs
        setShowApproveDialog(false)
        setShowRejectDialog(false)
        setShowProcessDialog(false)
        setSelectedRequest(null)
        setRejectionReason("")
        
        // Refresh stats
        const updatedRequests = withdrawalRequests.map(request => 
          request._id === requestId 
            ? { ...request, ...data.data }
            : request
        )
        setStats(calculateStats(updatedRequests))
      } else {
        throw new Error(data.error || "Failed to update withdrawal status")
      }
    } catch (error: any) {
      console.error("Error updating withdrawal status:", error)
      let errorMessage = "Failed to update withdrawal status"
      
      if (axios.isAxiosError(error)) {
        errorMessage = error.response?.data?.message || error.message || errorMessage
      } else {
        errorMessage = error.message || errorMessage
      }
      
      toast.error(errorMessage)
    } finally {
      setIsSubmitting(false)
    }
  }

  // Handle approve
  const handleApprove = () => {
    if (!selectedRequest) return
    handleStatusUpdate(selectedRequest._id, 'approved')
  }

  // Handle reject
  const handleReject = () => {
    if (!selectedRequest || !rejectionReason.trim()) {
      toast.error("Please provide a reason for rejection")
      return
    }
    handleStatusUpdate(selectedRequest._id, 'rejected', rejectionReason)
  }

  // Handle process (mark as completed)
  const handleProcess = () => {
    if (!selectedRequest) return
    handleStatusUpdate(selectedRequest._id, 'processed')
  }

  // Update filtered requests when dependencies change
  useEffect(() => {
    const filtered = filterRequests(withdrawalRequests, activeTab, searchQuery)
    setFilteredRequests(filtered)
  }, [withdrawalRequests, activeTab, searchQuery])

  // Load data on component mount
  useEffect(() => {
    fetchWithdrawalRequests()
  }, [])

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="flex items-center space-x-2">
          <RefreshCw className="h-6 w-6 animate-spin" />
          <span>Loading withdrawal requests...</span>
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
              <h1 className="text-lg font-semibold">Withdrawal Requests</h1>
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
                onClick={() => fetchWithdrawalRequests(true)}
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
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 gap-4">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Requests</CardTitle>
                    <User className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{stats.totalRequests}</div>
                    <p className="text-xs text-muted-foreground">
                      {formatCurrency(stats.totalAmount)} total amount
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Pending</CardTitle>
                    <Clock className="h-4 w-4 text-yellow-600" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-yellow-600">{stats.pendingRequests}</div>
                    <p className="text-xs text-muted-foreground">
                      {formatCurrency(stats.pendingAmount)} awaiting approval
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Approved</CardTitle>
                    <CheckCircle className="h-4 w-4 text-blue-600" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-blue-600">{stats.approvedRequests}</div>
                    <p className="text-xs text-muted-foreground">
                      Ready for processing
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Processed</CardTitle>
                    <DollarSign className="h-4 w-4 text-green-600" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-green-600">{stats.processedRequests}</div>
                    <p className="text-xs text-muted-foreground">
                      {formatCurrency(stats.processedAmount)} completed
                    </p>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Search and Filters */}
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search by user name, email, or amount..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Withdrawal Requests Table */}
            <Card>
              <CardHeader>
                <CardTitle>Withdrawal Requests</CardTitle>
                <CardDescription>
                  Manage and approve withdrawal requests from users
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
                  <TabsList className="grid w-full grid-cols-5">
                    <TabsTrigger value="all">All ({stats?.totalRequests || 0})</TabsTrigger>
                    <TabsTrigger value="pending">Pending ({stats?.pendingRequests || 0})</TabsTrigger>
                    <TabsTrigger value="approved">Approved ({stats?.approvedRequests || 0})</TabsTrigger>
                    <TabsTrigger value="processed">Processed ({stats?.processedRequests || 0})</TabsTrigger>
                    <TabsTrigger value="rejected">Rejected ({stats?.rejectedRequests || 0})</TabsTrigger>
                  </TabsList>

                  <TabsContent value={activeTab} className="space-y-4">
                    {filteredRequests.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-12 text-center">
                        <DollarSign className="h-12 w-12 text-muted-foreground mb-4" />
                        <h3 className="text-lg font-medium">No Withdrawal Requests</h3>
                        <p className="text-muted-foreground mt-2">
                          {activeTab === "all" 
                            ? "No withdrawal requests found." 
                            : `No ${activeTab} withdrawal requests found.`}
                        </p>
                      </div>
                    ) : (
                      <div className="rounded-md border">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>User</TableHead>
                              <TableHead>Amount</TableHead>
                              <TableHead>Status</TableHead>
                              <TableHead>Requested</TableHead>
                              <TableHead>Message</TableHead>
                              <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {filteredRequests.map((request) => (
                              <TableRow key={request._id}>
                                <TableCell>
                                  <div className="flex flex-col">
                                    <span className="font-medium">{request.user.name}</span>
                                    <span className="text-sm text-muted-foreground">{request.user.email}</span>
                                  </div>
                                </TableCell>
                                <TableCell className="font-bold text-green-600">
                                  {formatCurrency(request.amount)}
                                </TableCell>
                                <TableCell>
                                  <Badge className={getStatusColor(request.status)}>
                                    {getStatusIcon(request.status)}
                                    <span className="ml-1 capitalize">{request.status}</span>
                                  </Badge>
                                </TableCell>
                                <TableCell className="text-sm text-muted-foreground">
                                  {formatDate(request.createdAt)}
                                </TableCell>
                                <TableCell>
                                  {request.message ? (
                                    <div className="flex items-center gap-2">
                                      <MessageSquare className="h-4 w-4 text-blue-500" />
                                      <span className="text-sm truncate max-w-[150px]">
                                        {request.message}
                                      </span>
                                    </div>
                                  ) : (
                                    <span className="text-muted-foreground text-sm">No message</span>
                                  )}
                                </TableCell>
                                <TableCell className="text-right">
                                  <div className="flex justify-end gap-2">
                                  <RoleGuard
  requiredPermission={[
    { module: "sales_management", submodule: "Withdrawal Requests", action: "view" }
  ]}
>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => {
                                        setSelectedRequest(request)
                                        setShowDetailsDialog(true)
                                      }}
                                    >
                                      <Eye className="h-4 w-4" />
                                    </Button>
                                    </RoleGuard>
                                    {request.status === 'pending' && (
                                      <>
                                      <RoleGuard
  requiredPermission={[
    { module: "sales_management", submodule: "Withdrawal Requests", action: "approve" }
  ]}
>
                                        <Button
                                          variant="ghost"
                                          size="sm"
                                          className="text-green-600 hover:text-green-700"
                                          onClick={() => {
                                            setSelectedRequest(request)
                                            setShowApproveDialog(true)
                                          }}
                                        >
                                          <CheckCircle className="h-4 w-4" />
                                        </Button>
                                        <Button
                                          variant="ghost"
                                          size="sm"
                                          className="text-red-600 hover:text-red-700"
                                          onClick={() => {
                                            setSelectedRequest(request)
                                            setShowRejectDialog(true)
                                          }}
                                        >
                                          <XCircle className="h-4 w-4" />
                                        </Button>
                                        </RoleGuard>
                                      </>
                                    )}
                                    
                                    {request.status === 'approved' && (
                                      <RoleGuard
                                      requiredPermission={[
                                        { module: "sales_management", submodule: "Withdrawal Requests", action: "update" }
                                      ]}
                                    >
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        className="text-blue-600 hover:text-blue-700"
                                        onClick={() => {
                                          setSelectedRequest(request)
                                          setShowProcessDialog(true)
                                        }}
                                      >
                                        <DollarSign className="h-4 w-4" />
                                      </Button>
                                      </RoleGuard>
                                    )}
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    )}
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>

      {/* Approve Dialog */}
      <Dialog open={showApproveDialog} onOpenChange={setShowApproveDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Approve Withdrawal Request</DialogTitle>
            <DialogDescription>
              Are you sure you want to approve this withdrawal request?
            </DialogDescription>
          </DialogHeader>
          
          {selectedRequest && (
            <div className="space-y-4">
              <div className="bg-green-50 dark:bg-green-950/50 p-4 rounded-lg border border-green-200 dark:border-green-800/50">
                <div className="flex items-center gap-2 text-green-800 dark:text-green-200 mb-2">
                  <CheckCircle className="h-4 w-4" />
                  <span className="font-semibold">Approval Summary</span>
                </div>
                <div className="space-y-1 text-sm">
                  <p><strong>User:</strong> {selectedRequest.user.name}</p>
                  <p><strong>Amount:</strong> {formatCurrency(selectedRequest.amount)}</p>
                  <p><strong>Requested:</strong> {formatDate(selectedRequest.createdAt)}</p>
                  {selectedRequest.message && (
                    <p><strong>Message:</strong> {selectedRequest.message}</p>
                  )}
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowApproveDialog(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleApprove}
              disabled={isSubmitting}
              className="bg-green-600 hover:bg-green-700"
            >
              {isSubmitting ? (
                <>
                  <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                  Approving...
                </>
              ) : (
                <>
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Approve Request
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject Dialog */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Withdrawal Request</DialogTitle>
            <DialogDescription>
              Please provide a reason for rejecting this withdrawal request.
            </DialogDescription>
          </DialogHeader>
          
          {selectedRequest && (
            <div className="space-y-4">
              <div className="bg-red-50 dark:bg-red-950/50 p-4 rounded-lg border border-red-200 dark:border-red-800/50">
                <div className="flex items-center gap-2 text-red-800 dark:text-red-200 mb-2">
                  <XCircle className="h-4 w-4" />
                  <span className="font-semibold">Rejection Summary</span>
                </div>
                <div className="space-y-1 text-sm">
                  <p><strong>User:</strong> {selectedRequest.user.name}</p>
                  <p><strong>Amount:</strong> {formatCurrency(selectedRequest.amount)}</p>
                  <p><strong>Requested:</strong> {formatDate(selectedRequest.createdAt)}</p>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="rejection-reason">Rejection Reason *</Label>
                <Textarea
                  id="rejection-reason"
                  placeholder="Please provide a clear reason for rejection..."
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  rows={3}
                  required
                />
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setShowRejectDialog(false)
              setRejectionReason("")
            }}>
              Cancel
            </Button>
            <Button 
              onClick={handleReject}
              disabled={isSubmitting || !rejectionReason.trim()}
              variant="destructive"
            >
              {isSubmitting ? (
                <>
                  <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                  Rejecting...
                </>
              ) : (
                <>
                  <XCircle className="mr-2 h-4 w-4" />
                  Reject Request
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Process Dialog */}
      <Dialog open={showProcessDialog} onOpenChange={setShowProcessDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Mark as Processed</DialogTitle>
            <DialogDescription>
              Mark this approved withdrawal request as processed (payment completed).
            </DialogDescription>
          </DialogHeader>
          
          {selectedRequest && (
            <div className="space-y-4">
              <div className="bg-blue-50 dark:bg-blue-950/50 p-4 rounded-lg border border-blue-200 dark:border-blue-800/50">
                <div className="flex items-center gap-2 text-blue-800 dark:text-blue-200 mb-2">
                  <DollarSign className="h-4 w-4" />
                  <span className="font-semibold">Processing Summary</span>
                </div>
                <div className="space-y-1 text-sm">
                  <p><strong>User:</strong> {selectedRequest.user.name}</p>
                  <p><strong>Amount:</strong> {formatCurrency(selectedRequest.amount)}</p>
                  <div><strong>Status:</strong> <Badge className="bg-blue-100 text-blue-800">Approved</Badge></div>
                </div>
              </div>
              
              <div className="bg-amber-50 dark:bg-amber-950/50 p-3 rounded-lg border border-amber-200 dark:border-amber-800/50">
                <div className="flex items-start gap-2 text-amber-800 dark:text-amber-200">
                  <AlertTriangle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                  <div className="text-sm">
                    <p className="font-semibold">Important:</p>
                    <p>Only mark as processed after the payment has been successfully completed and transferred to the user.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowProcessDialog(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleProcess}
              disabled={isSubmitting}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {isSubmitting ? (
                <>
                  <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <DollarSign className="mr-2 h-4 w-4" />
                  Mark as Processed
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Details Dialog */}
      <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Withdrawal Request Details</DialogTitle>
            <DialogDescription>
              Complete information about this withdrawal request.
            </DialogDescription>
          </DialogHeader>
          
          {selectedRequest && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <Label className="font-semibold">User</Label>
                  <p>{selectedRequest.user.name}</p>
                  <p className="text-muted-foreground">{selectedRequest.user.email}</p>
                </div>
                <div>
                  <Label className="font-semibold">Amount</Label>
                  <p className="text-lg font-bold text-green-600">
                    {formatCurrency(selectedRequest.amount)}
                  </p>
                </div>
                <div>
                  <Label className="font-semibold">Status</Label>
                  <Badge className={getStatusColor(selectedRequest.status)}>
                    {getStatusIcon(selectedRequest.status)}
                    <span className="ml-1 capitalize">{selectedRequest.status}</span>
                  </Badge>
                </div>
                <div>
                  <Label className="font-semibold">Requested On</Label>
                  <p>{formatDate(selectedRequest.createdAt)}</p>
                </div>
              </div>
              
              {selectedRequest.message && (
                <div>
                  <Label className="font-semibold">Message</Label>
                  <p className="mt-1 p-2 bg-muted rounded text-sm">{selectedRequest.message}</p>
                </div>
              )}
              
              {selectedRequest.rejectionReason && (
                <div>
                  <Label className="font-semibold text-red-600">Rejection Reason</Label>
                  <p className="mt-1 p-2 bg-red-50 dark:bg-red-950/50 rounded text-sm text-red-800 dark:text-red-200">
                    {selectedRequest.rejectionReason}
                  </p>
                </div>
              )}
              
              {selectedRequest.processedAt && selectedRequest.processedBy && (
                <div>
                  <Label className="font-semibold">Processed</Label>
                  <p className="text-sm">
                    On {formatDate(selectedRequest.processedAt)} by {selectedRequest.processedBy.name}
                  </p>
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            <Button onClick={() => setShowDetailsDialog(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}