"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import {
  FileText,
  Search,
  Filter,
  UserIcon,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  Eye,
  Check,
  X,
  ChevronLeft,
  ChevronRight,
  Grid3X3,
  List,
  RefreshCw,
} from "lucide-react"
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Separator } from "@/components/ui/separator"
import { UserNav } from "@/components/user-nav"
import { MobileNav } from "@/components/mobile-nav"
import { useCommissionRequests } from "@/hooks/use-commission-requests"
import { toast } from "react-hot-toast"
import type { CommissionRequest, CommissionEntry } from "@/types/CommissionRequest"
import type { Agreement, Installment } from "@/types/Agreement"
import { Textarea } from "@/components/ui/textarea"
import { RoleGuard } from "@/components/role-guard"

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
    hour: "2-digit",
    minute: "2-digit",
  })
}

const formatPercentage = (percentage: number) => {
  return `${(percentage).toFixed(2)}%`
}

const getStatusBadge = (status: string) => {
  switch (status) {
    case "approvedManager":
      return (
        <Badge variant="default" className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
          <CheckCircle className="h-3 w-3 mr-1" />
          Approved by Manager
        </Badge>
      )
    case "approvedAdmin":
      return (
        <Badge variant="default" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
          <CheckCircle className="h-3 w-3 mr-1" />
          Approved by Admin
        </Badge>
      )
    case "rejected":
      return (
        <Badge variant="destructive">
          <XCircle className="h-3 w-3 mr-1" />
          Rejected
        </Badge>
      )
    case "pending":
    default:
      return (
        <Badge variant="secondary">
          <Clock className="h-3 w-3 mr-1" />
          Pending
        </Badge>
      )
  }
}

const CommissionRequestCard = ({
  request,
  onApproveByManager,
  onApproveByAdmin,
  onReject,
  isUpdating,
  isValidating = false,
  isCompact = false,
}: {
  request: CommissionRequest
  onApproveByManager: (id: string) => void
  onApproveByAdmin: (id: string) => void
  onReject: (id: string, message: string) => void
  isUpdating: boolean
  isValidating?: boolean
  isCompact?: boolean
}) => {
  const [showDetails, setShowDetails] = useState(false)
  const [showManagerApprovalDialog, setShowManagerApprovalDialog] = useState(false)
  const [showAdminApprovalDialog, setShowAdminApprovalDialog] = useState(false)
  const [showRejectionDialog, setShowRejectionDialog] = useState(false)
  const [rejectionMessage, setRejectionMessage] = useState("")
  const [justUpdated, setJustUpdated] = useState(false)

  const agreement = typeof request.agreementId === "string" ? null : (request.agreementId as Agreement)
  const totalCommissionAmount = agreement?.totalBeforeDiscount
    ? agreement.totalBeforeDiscount * (request.commissionTotalPercentageInRequest / 100)
    : 0

  const creator = typeof request.createdBy === "string" ? null : request.createdBy

  const handleApproveByManager = () => {
    onApproveByManager(request._id)
    setShowManagerApprovalDialog(false)
    setJustUpdated(true)
    setTimeout(() => setJustUpdated(false), 2000)
  }

  const handleApproveByAdmin = () => {
    onApproveByAdmin(request._id)
    setShowAdminApprovalDialog(false)
    setJustUpdated(true)
    setTimeout(() => setJustUpdated(false), 2000)
  }

  const handleReject = () => {
    onReject(request._id, rejectionMessage.trim() || "No reason provided")
    setShowRejectionDialog(false)
    setRejectionMessage("")
  }

  const handleCloseRejectionDialog = (open: boolean) => {
    setShowRejectionDialog(open)
    if (!open) {
      setRejectionMessage("")
    }
  }

  if (isCompact) {
    return (
      <>
        {/* <Card className="hover:shadow-md transition-shadow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="flex flex-col">
                  <span className="font-medium text-sm">#{request._id.slice(-8)}</span>
                  <span className="text-xs text-muted-foreground">{creator?.name || "N/A"}</span>
                </div>
              </div>
              {getStatusBadge(request.status)}
            </div>

            {request.status === "rejected" && request.message && (
              <div className="mb-3 p-3 bg-red-50 dark:bg-red-950/50 rounded-lg border border-red-200 dark:border-red-800/50">
                <div className="flex items-start gap-3">
                  <div className="p-1 bg-red-100 dark:bg-red-900/50 rounded-full flex-shrink-0">
                    <XCircle className="h-3 w-3 text-red-600 dark:text-red-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-red-700 dark:text-red-300 mb-1">Rejection Reason</p>
                    <p className="text-xs text-red-600 dark:text-red-400 leading-relaxed">{request.message}</p>
                  </div>
                </div>
              </div>
            )}

            {request.status === "approved" && (
              <div className="mb-3 p-3 bg-green-50 dark:bg-green-950/50 rounded-lg border border-green-200 dark:border-green-800/50">
                <div className="flex items-center gap-3">
                  <div className="p-1 bg-green-100 dark:bg-green-900/50 rounded-full flex-shrink-0">
                    <CheckCircle className="h-3 w-3 text-green-600 dark:text-green-400" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-green-700 dark:text-green-300 mb-1">Request Approved</p>
                    <p className="text-xs text-green-600 dark:text-green-400">
                      Commission request has been successfully approved and processed.
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between mb-3">
              <div className="text-sm">
                <span className="text-muted-foreground">Commission: </span>
                <span className="font-medium text-blue-600">
                  {formatPercentage(request.commissionTotalPercentageInRequest)}
                </span>
              </div>
              <div className="text-sm font-medium text-green-600">{formatCurrency(totalCommissionAmount)}</div>
            </div>

            <div className="flex items-center justify-between">
              <Button variant="ghost" size="sm" onClick={() => setShowDetails(true)}>
                <Eye className="mr-1 h-3 w-3" />
                Details
              </Button>

              {request.status === "pending" && (
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowRejectionDialog(true)}
                    disabled={isUpdating}
                    className="text-red-600 hover:text-red-700 h-8 px-2"
                  >
                    <X className="h-3 w-3" />
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => setShowApprovalDialog(true)}
                    disabled={isUpdating}
                    className="bg-green-600 hover:bg-green-700 h-8 px-2"
                  >
                    <Check className="h-3 w-3" />
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card> */}
        <Card className={`hover:shadow-md transition-all duration-300 h-full flex flex-col ${
          isValidating ? 'ring-1 ring-blue-200 dark:ring-blue-800 animate-pulse' : ''
        } ${
          justUpdated ? 'ring-2 ring-green-400 shadow-lg scale-[1.02]' : ''
        }`}>
          <CardContent className="p-4 flex flex-col flex-1">
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="flex flex-col">
                    <span className="font-medium text-sm">#{request._id.slice(-8)}</span>
                    <span className="text-xs text-muted-foreground">{creator?.name || "N/A"}</span>
                  </div>
                </div>
                {getStatusBadge(request.status)}
              </div>

              {request.status === "rejected" && request.message && (
                <div className="mb-3 p-3 bg-red-50 dark:bg-red-950/50 rounded-lg border border-red-200 dark:border-red-800/50">
                  <div className="flex items-start gap-3">
                    <div className="p-1 bg-red-100 dark:bg-red-900/50 rounded-full flex-shrink-0">
                      <XCircle className="h-3 w-3 text-red-600 dark:text-red-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-red-700 dark:text-red-300 mb-1">Rejection Reason</p>
                      <p className="text-xs text-red-600 dark:text-red-400 leading-relaxed">{request.message}</p>
                    </div>
                  </div>
                </div>
              )}

              {request.status === "approvedManager" && (
                <div className="mb-3 p-3 bg-blue-50 dark:bg-blue-950/50 rounded-lg border border-blue-200 dark:border-blue-800/50">
                  <div className="flex items-center gap-3">
                    <div className="p-1 bg-blue-100 dark:bg-blue-900/50 rounded-full flex-shrink-0">
                      <CheckCircle className="h-3 w-3 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-semibold text-blue-700 dark:text-blue-300 mb-1">Approved by Sales Manager</p>
                      <p className="text-xs text-blue-600 dark:text-blue-400">
                        Commission request has been approved by the sales manager.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {request.status === "approvedAdmin" && (
                <div className="mb-3 p-3 bg-green-50 dark:bg-green-950/50 rounded-lg border border-green-200 dark:border-green-800/50">
                  <div className="flex items-center gap-3">
                    <div className="p-1 bg-green-100 dark:bg-green-900/50 rounded-full flex-shrink-0">
                      <CheckCircle className="h-3 w-3 text-green-600 dark:text-green-400" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-semibold text-green-700 dark:text-green-300 mb-1">Approved by Admin</p>
                      <p className="text-xs text-green-600 dark:text-green-400">
                        Commission request has been approved by the admin and is fully processed.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between mb-3">
                <div className="text-sm">
                  <span className="text-muted-foreground">Commission: </span>
                  <span className="font-medium text-blue-600">
                    {formatPercentage(request.commissionTotalPercentageInRequest)}
                  </span>
                </div>
                <div className="text-sm font-medium text-green-600">{formatCurrency(totalCommissionAmount)}</div>
              </div>
            </div>

            {/* This div will push the buttons to the bottom */}
            <div className="mt-auto">
              <div className="flex items-center justify-between">
              <RoleGuard
                  requiredPermission={[
                    { module: "sales_management", submodule: "Commission Requests", action: "view" }
                  ]}
                >
                <Button variant="ghost" size="sm" onClick={() => setShowDetails(true)}>
                  <Eye className="mr-1 h-3 w-3" />
                  Details
                </Button>
                </RoleGuard>
                <RoleGuard
                  requiredPermission={[
                    { module: "sales_management", submodule: "Commission Requests", action: "approve" }
                  ]}
                >
                {(request.status === "pending" || request.status === "approvedManager") && (
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowRejectionDialog(true)}
                      disabled={isUpdating}
                      className="text-red-600 hover:text-red-700 h-8 px-2"
                    >
                      <X className="h-3 w-3" />
                    </Button>
                    {request.status === "pending" && (
                      <Button
                        size="sm"
                        onClick={() => setShowManagerApprovalDialog(true)}
                        disabled={isUpdating}
                        className="bg-blue-600 hover:bg-blue-700 h-8 px-2"
                        title="Approve by Manager"
                      >
                        <Check className="h-3 w-3" />
                      </Button>
                    )}
                    {request.status === "approvedManager" && (
                      <Button
                        size="sm"
                        onClick={() => setShowAdminApprovalDialog(true)}
                        disabled={isUpdating}
                        className="bg-green-600 hover:bg-green-700 h-8 px-2"
                        title="Approve by Admin"
                      >
                        <Check className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                )}
                </RoleGuard>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Details Dialog */}
        <Dialog open={showDetails} onOpenChange={setShowDetails}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Commission Request Details</DialogTitle>
              <DialogDescription>Request ID: {request._id}</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              {/* Creator Info */}
              <div className="bg-muted/40 p-3 rounded-lg">
                <h4 className="font-semibold text-sm mb-2">Request Information</h4>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Created by:</span>
                    <span>{creator?.name || "N/A"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Email:</span>
                    <span>{creator?.email || "N/A"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Role:</span>
                    <span>{creator?.role || "N/A"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Created:</span>
                    <span>{formatDate(request.createdAt)}</span>
                  </div>
                  {request.status === "approved" && (
                    <div className="flex flex-col pt-2 border-t border-muted">
                      <span className="text-muted-foreground">Status:</span>
                      <div className="flex items-center gap-2 mt-1">
                        <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
                        <span className="text-green-600 dark:text-green-400 font-medium">Approved & Processing</span>
                      </div>
                      {formatDate(request.updatedAt) && (
                        <span className="text-xs text-green-500 dark:text-green-400 mt-1">
                          Approved on {formatDate(request.updatedAt)}
                        </span>
                      )}
                    </div>
                  )}

                  {request.status === "rejected" && request.message && (
                    <div className="flex flex-col pt-2 border-t border-muted">
                      <span className="text-muted-foreground">Rejection Reason:</span>
                      <div className="bg-red-50 dark:bg-red-950/50 p-3 rounded-md border border-red-200 dark:border-red-800/50 mt-1">
                        <div className="flex items-start gap-2">
                          <XCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                          <p className="text-sm text-red-600 dark:text-red-400 leading-relaxed">{request.message}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Agreement Details */}
              <div className="bg-muted/40 p-3 rounded-lg">
                <h4 className="font-semibold text-sm mb-2">Agreement Details</h4>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total Payment:</span>
                    <span className="font-medium">{formatCurrency(agreement?.totalPayment)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Before Discount:</span>
                    <span className="font-medium">{formatCurrency(agreement?.totalBeforeDiscount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Discount:</span>
                    <span className="font-medium text-orange-600">-{formatCurrency(agreement?.discountAmount)}</span>
                  </div>
                </div>
              </div>

              {/* Commission Breakdown */}
              <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
                <h4 className="font-semibold text-sm mb-2">Commission Breakdown</h4>
                <div className="space-y-2">
                  {request.commission.map((comm: CommissionEntry, index: number) => {
                    const user = typeof comm.user === "string" ? null : comm.user
                    return (
                      <div
                        key={`${typeof comm.user === "string" ? comm.user : user?.id}-${index}`}
                        className="flex justify-between items-center text-sm"
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                          <div className="flex flex-col">
                            <span className="font-medium">{user?.name || "N/A"}</span>
                            <Badge variant="outline" className="text-xs w-fit">
                              {user?.role || "N/A"}
                            </Badge>
                          </div>
                        </div>
                        <span className="font-medium">{formatPercentage(comm.commissionPercentage)}</span>
                      </div>
                    )
                  })}
                  <Separator />
                  <div className="flex justify-between items-center text-sm font-semibold">
                    <span>Total Commission</span>
                    <span className="text-blue-600">
                      {formatPercentage(request.commissionTotalPercentageInRequest)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">Commission Amount</span>
                    <span className="font-bold text-green-600">{formatCurrency(totalCommissionAmount)}</span>
                  </div>
                </div>
              </div>

              {/* Agreement Installments */}
              <div>
                <h4 className="font-semibold mb-2">Payment Schedule</h4>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {agreement?.installments?.map((installment: Installment, index: number) => (
                    <div
                      key={`${installment.date}-${index}`}
                      className="flex justify-between items-center text-sm p-2 bg-muted/40 rounded"
                    >
                      <div>
                        <span className="font-medium">{installment.type || "regular"}</span>
                        <span className="text-muted-foreground ml-2">{formatDate(installment.date.toString())}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{formatCurrency(installment.amount)}</span>
                        {installment.paid ? (
                          <Badge variant="default" className="bg-green-100 text-green-800">
                            Paid
                          </Badge>
                        ) : (
                          <Badge variant="secondary">Unpaid</Badge>
                        )}
                      </div>
                    </div>
                  )) || []}
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowDetails(false)}>
                Close
              </Button>
              {(request.status === "pending" || request.status === "approvedManager") && (
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowDetails(false)
                      setShowRejectionDialog(true)
                    }}
                    disabled={isUpdating}
                    className="text-red-600 hover:text-red-700"
                  >
                    <X className="mr-2 h-4 w-4" />
                    Reject
                  </Button>
                  {request.status === "pending" && (
                    <Button
                      onClick={() => {
                        setShowDetails(false)
                        setShowManagerApprovalDialog(true)
                      }}
                      disabled={isUpdating}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      <Check className="mr-2 h-4 w-4" />
                      Approve by Manager
                    </Button>
                  )}
                  {request.status === "approvedManager" && (
                    <Button
                      onClick={() => {
                        setShowDetails(false)
                        setShowAdminApprovalDialog(true)
                      }}
                      disabled={isUpdating}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      <Check className="mr-2 h-4 w-4" />
                      Approve by Admin
                    </Button>
                  )}
                </div>
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Approval Dialog */}
        {/* Manager Approval Dialog */}
        <Dialog open={showManagerApprovalDialog} onOpenChange={setShowManagerApprovalDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Manager Approval Required</DialogTitle>
              <DialogDescription>
                Are you sure you want to approve this commission request as a sales manager? 
                This will move the request to the next approval stage.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="p-4 bg-blue-50 dark:bg-blue-950/50 rounded-lg border border-blue-200 dark:border-blue-800/50">
                <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">Commission Summary</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-blue-700 dark:text-blue-300">Total Commission Amount:</span>
                    <span className="font-bold text-blue-800 dark:text-blue-200">{formatCurrency(totalCommissionAmount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-blue-700 dark:text-blue-300">Commission Percentage:</span>
                    <span className="font-medium text-blue-800 dark:text-blue-200">{formatPercentage(request.commissionTotalPercentageInRequest)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-blue-700 dark:text-blue-300">Requested by:</span>
                    <span className="font-medium text-blue-800 dark:text-blue-200">{creator?.name || "N/A"}</span>
                  </div>
                </div>
              </div>
              <div className="text-xs text-muted-foreground">
                ⚠️ After manager approval, this request will require final admin approval to process payments.
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowManagerApprovalDialog(false)}>
                Cancel
              </Button>
              <Button onClick={handleApproveByManager} disabled={isUpdating} className="bg-blue-600 hover:bg-blue-700">
                {isUpdating ? "Approving..." : "Approve as Manager"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Admin Approval Dialog */}
        <Dialog open={showAdminApprovalDialog} onOpenChange={setShowAdminApprovalDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Final Admin Approval</DialogTitle>
              <DialogDescription>
                Are you sure you want to give final admin approval? This will immediately process 
                the commission payments and complete the request.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="p-4 bg-green-50 dark:bg-green-950/50 rounded-lg border border-green-200 dark:border-green-800/50">
                <h4 className="font-semibold text-green-800 dark:text-green-200 mb-2">Final Commission Processing</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-green-700 dark:text-green-300">Total Commission Amount:</span>
                    <span className="font-bold text-green-800 dark:text-green-200">{formatCurrency(totalCommissionAmount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-green-700 dark:text-green-300">Commission Percentage:</span>
                    <span className="font-medium text-green-800 dark:text-green-200">{formatPercentage(request.commissionTotalPercentageInRequest)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-green-700 dark:text-green-300">Status:</span>
                    <span className="font-medium text-green-800 dark:text-green-200">Manager Approved ✓</span>
                  </div>
                </div>
              </div>
              <div className="text-xs text-red-600 dark:text-red-400 font-medium">
                ⚠️ This action cannot be undone. Commission entries will be created and processed immediately.
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowAdminApprovalDialog(false)}>
                Cancel
              </Button>
              <Button onClick={handleApproveByAdmin} disabled={isUpdating} className="bg-green-600 hover:bg-green-700">
                {isUpdating ? "Processing..." : "Final Admin Approval"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Rejection Dialog */}
        <Dialog open={showRejectionDialog} onOpenChange={handleCloseRejectionDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Reject Commission Request</DialogTitle>
              <DialogDescription>
                Are you sure you want to reject this commission request? This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label htmlFor="rejection-message" className="text-sm font-medium">
                  Rejection Reason
                </label>
                <Textarea
                  id="rejection-message"
                  placeholder="Please provide a reason for rejecting this commission request..."
                  value={rejectionMessage}
                  onChange={(e) => setRejectionMessage(e.target.value)}
                  className="mt-1"
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => handleCloseRejectionDialog(false)}>
                Cancel
              </Button>
              <Button variant="destructive" onClick={handleReject} disabled={isUpdating}>
                {isUpdating ? "Rejecting..." : "Reject"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </>
    )
  }

  // Original detailed card view (unchanged for when user wants full details)
  return (
    <>
      <Card className="overflow-hidden flex flex-col">
        <CardHeader className="pb-3">
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-xl">Request {request._id.slice(-8)}</CardTitle>
              <CardDescription className="mt-1">
                Agreement:{" "}
                {typeof request.agreementId === "string"
                  ? request.agreementId.slice(-8)
                  : (request.agreementId as Agreement)?.id?.slice(-8) || "N/A"}
              </CardDescription>
            </div>
            <div className="flex flex-col gap-2 items-end">{getStatusBadge(request.status)}</div>
          </div>
        </CardHeader>

        <CardContent className="pb-4 space-y-4 flex-grow">
          <div className="grid grid-cols-1 gap-4 text-sm">
            <div className="flex items-start gap-2">
              <UserIcon className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
              <div className="flex-1">
                <p className="font-medium leading-tight">Created by: {creator?.name || "N/A"}</p>
                <p className="text-muted-foreground text-xs">
                  {creator?.email || "N/A"} • {creator?.role || "N/A"}
                </p>
                <p className="text-muted-foreground text-xs">Created: {formatDate(request.createdAt)}</p>
              </div>
            </div>
          </div>

          {request.status === "rejected" && request.message && (
            <div className="bg-red-50 dark:bg-red-950/50 p-4 rounded-lg border border-red-200 dark:border-red-800/50">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-red-100 dark:bg-red-900/50 rounded-full flex-shrink-0">
                  <XCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-sm mb-2 text-red-700 dark:text-red-300">Request Rejected</h4>
                  <div className="bg-red-100 dark:bg-red-900/30 p-3 rounded-md">
                    <p className="text-sm text-red-600 dark:text-red-400 leading-relaxed">{request.message}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {request.status === "approved" && (
            <div className="bg-green-50 dark:bg-green-950/50 p-4 rounded-lg border border-green-200 dark:border-green-800/50">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-green-100 dark:bg-green-900/50 rounded-full flex-shrink-0">
                  <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-sm mb-2 text-green-700 dark:text-green-300">Request Approved</h4>
                  <div className="bg-green-100 dark:bg-green-900/30 p-3 rounded-md">
                    <p className="text-sm text-green-600 dark:text-green-400 leading-relaxed">
                      This commission request has been successfully approved and is now being processed. Commission
                      payments will be distributed according to the agreed schedule.
                    </p>
                  </div>
                  {formatDate(request.updatedAt) && (
                    <p className="text-xs text-green-500 dark:text-green-400 mt-2">
                      Approved on {formatDate(request.updatedAt)}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          <Separator />

          {/* Agreement Details */}
          <div className="bg-muted/40 p-3 rounded-lg space-y-2">
            <h4 className="font-semibold text-sm">Agreement Details</h4>
            <div className="space-y-1">
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Total Payment</span>
                <span className="font-medium">{formatCurrency(agreement?.totalPayment)}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Before Discount</span>
                <span className="font-medium">{formatCurrency(agreement?.totalBeforeDiscount)}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Discount</span>
                <span className="font-medium text-orange-600">-{formatCurrency(agreement?.discountAmount)}</span>
              </div>
            </div>
          </div>

          {/* Commission Breakdown */}
          <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg space-y-2">
            <h4 className="font-semibold text-sm">Commission Breakdown</h4>
            <div className="space-y-2">
              {request.commission.map((comm: CommissionEntry, index: number) => {
                const user = typeof comm.user === "string" ? null : comm.user
                return (
                  <div
                    key={`${typeof comm.user === "string" ? comm.user : user?.id}-${index}`}
                    className="flex justify-between items-center text-sm"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      <div className="flex flex-col">
                        <span className="font-medium">{user?.name || "N/A"}</span>
                        <Badge variant="outline" className="text-xs">
                          {user?.role || "N/A"}
                        </Badge>
                      </div>
                    </div>
                    <span className="font-medium">{formatPercentage(comm.commissionPercentage)}</span>
                  </div>
                )
              })}
              <Separator />
              <div className="flex justify-between items-center text-sm font-semibold">
                <span>Total Commission</span>
                <span className="text-blue-600">{formatPercentage(request.commissionTotalPercentageInRequest)}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Commission Amount</span>
                <span className="font-bold text-green-600">{formatCurrency(totalCommissionAmount)}</span>
              </div>
            </div>
          </div>
        </CardContent>

        <CardFooter className="flex justify-between pt-4 bg-muted/20">
        <RoleGuard
                  requiredPermission={[
                    { module: "sales_management", submodule: "req_commission", action: "view" }
                  ]}
                >
          <Button variant="outline" size="sm" onClick={() => setShowDetails(true)}>
            <Eye className="mr-2 h-4 w-4" />
            View Details
          </Button>
          </RoleGuard>
          {request.status === "pending" && (
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowRejectionDialog(true)}
                disabled={isUpdating}
                className="text-red-600 hover:text-red-700"
              >
                <X className="mr-2 h-4 w-4" />
                Reject
              </Button>
              <Button
                size="sm"
                onClick={() => setShowManagerApprovalDialog(true)}
                disabled={isUpdating}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Check className="mr-2 h-4 w-4" />
                Approve by Manager
              </Button>
            </div>
          )}
        </CardFooter>
      </Card>

      {/* Details Dialog */}
      <Dialog open={showDetails} onOpenChange={setShowDetails}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Commission Request Details</DialogTitle>
            <DialogDescription>Request ID: {request._id}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {/* Agreement Installments */}
            <div>
              <h4 className="font-semibold mb-2">Payment Schedule</h4>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {agreement?.installments?.map((installment: Installment, index: number) => (
                  <div
                    key={`${installment.date}-${index}`}
                    className="flex justify-between items-center text-sm p-2 bg-muted/40 rounded"
                  >
                    <div>
                      <span className="font-medium">{installment.type || "regular"}</span>
                      <span className="text-muted-foreground ml-2">{formatDate(installment.date.toString())}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{formatCurrency(installment.amount)}</span>
                      {installment.paid ? (
                        <Badge variant="default" className="bg-green-100 text-green-800">
                          Paid
                        </Badge>
                      ) : (
                        <Badge variant="secondary">Unpaid</Badge>
                      )}
                    </div>
                  </div>
                )) || []}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDetails(false)}>
              Close
            </Button>
            {request.status === "pending" && (
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowDetails(false)
                    setShowRejectionDialog(true)
                  }}
                  disabled={isUpdating}
                  className="text-red-600 hover:text-red-700"
                >
                  <X className="mr-2 h-4 w-4" />
                  Reject
                </Button>
                <Button
                  onClick={() => {
                    setShowDetails(false)
                    setShowManagerApprovalDialog(true)
                  }}
                  disabled={isUpdating}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <Check className="mr-2 h-4 w-4" />
                  Approve by Manager
                </Button>
              </div>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>



      {/* Rejection Dialog */}
      <Dialog open={showRejectionDialog} onOpenChange={handleCloseRejectionDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Commission Request</DialogTitle>
            <DialogDescription>
              Are you sure you want to reject this commission request? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label htmlFor="rejection-message" className="text-sm font-medium">
                Rejection Reason
              </label>
              <Textarea
                id="rejection-message"
                placeholder="Please provide a reason for rejecting this commission request..."
                value={rejectionMessage}
                onChange={(e) => setRejectionMessage(e.target.value)}
                className="mt-1"
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => handleCloseRejectionDialog(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleReject} disabled={isUpdating}>
              {isUpdating ? "Rejecting..." : "Reject"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

// Table Row Component for list view
const CommissionRequestTableRow = ({
  request,
  onApproveByManager,
  onApproveByAdmin,
  onReject,
  isUpdating,
}: {
  request: CommissionRequest
  onApproveByManager: (id: string) => void
  onApproveByAdmin: (id: string) => void
  onReject: (id: string, message: string) => void
  isUpdating: boolean
}) => {
  const [showDetails, setShowDetails] = useState(false)
  const [showManagerApprovalDialog, setShowManagerApprovalDialog] = useState(false)
  const [showAdminApprovalDialog, setShowAdminApprovalDialog] = useState(false)
  const [showRejectionDialog, setShowRejectionDialog] = useState(false)
  const [rejectionMessage, setRejectionMessage] = useState("")

  const agreement = typeof request.agreementId === "string" ? null : (request.agreementId as Agreement)
  const totalCommissionAmount = agreement?.totalBeforeDiscount
    ? agreement.totalBeforeDiscount * (request.commissionTotalPercentageInRequest / 100)
    : 0
  const creator = typeof request.createdBy === "string" ? null : request.createdBy

  const handleApproveByManager = () => {
    onApproveByManager(request._id)
    setShowManagerApprovalDialog(false)
  }

  const handleApproveByAdmin = () => {
    onApproveByAdmin(request._id)
    setShowAdminApprovalDialog(false)
  }

  const handleReject = () => {
    onReject(request._id, rejectionMessage.trim() || "No reason provided")
    setShowRejectionDialog(false)
    setRejectionMessage("")
  }

  const handleCloseRejectionDialog = (open: boolean) => {
    setShowRejectionDialog(open)
    if (!open) {
      setRejectionMessage("")
    }
  }

  return (
    <>
      <TableRow className="hover:bg-muted/50">
        <TableCell className="font-medium">#{request._id.slice(-8)}</TableCell>
        <TableCell>
          <div className="flex flex-col">
            <span className="font-medium">{creator?.name || "N/A"}</span>
            <span className="text-xs text-muted-foreground">{creator?.role || "N/A"}</span>
          </div>
        </TableCell>
        <TableCell>{formatPercentage(request.commissionTotalPercentageInRequest)}</TableCell>
        <TableCell className="font-medium text-green-600">{formatCurrency(totalCommissionAmount)}</TableCell>
        <TableCell>
          <div className="flex flex-col gap-2">
            {getStatusBadge(request.status)}
            {request.status === "rejected" && request.message && (
              <div className="max-w-[280px]">
                <div className="text-xs bg-red-50 dark:bg-red-950/50 px-3 py-2 rounded-md border border-red-200 dark:border-red-800/50">
                  <div className="flex items-start gap-2">
                    <XCircle className="h-3 w-3 text-red-500 mt-0.5 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-red-700 dark:text-red-300 mb-1">Rejected:</p>
                      <p className="text-red-600 dark:text-red-400 line-clamp-2" title={request.message}>
                        {request.message}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
            {request.status === "approvedManager" && (
              <div className="max-w-[280px]">
                <div className="text-xs bg-blue-50 dark:bg-blue-950/50 px-3 py-2 rounded-md border border-blue-200 dark:border-blue-800/50">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-3 w-3 text-blue-500 flex-shrink-0" />
                    <div className="flex-1">
                      <p className="font-medium text-blue-700 dark:text-blue-300">Approved by Sales Manager</p>
                      {formatDate(request.updatedAt) && (
                        <p className="text-blue-600 dark:text-blue-400 mt-1">{formatDate(request.updatedAt)}</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
            {request.status === "approvedAdmin" && (
              <div className="max-w-[280px]">
                <div className="text-xs bg-green-50 dark:bg-green-950/50 px-3 py-2 rounded-md border border-green-200 dark:border-green-800/50">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-3 w-3 text-green-500 flex-shrink-0" />
                    <div className="flex-1">
                      <p className="font-medium text-green-700 dark:text-green-300">Approved by Admin</p>
                      {formatDate(request.updatedAt) && (
                        <p className="text-green-600 dark:text-green-400 mt-1">{formatDate(request.updatedAt)}</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </TableCell>
        <TableCell>{formatDate(request.createdAt)}</TableCell>
        <TableCell>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => setShowDetails(true)}>
              <Eye className="h-4 w-4" />
            </Button>
            {(request.status === "pending" || request.status === "approvedManager") && (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowRejectionDialog(true)}
                  disabled={isUpdating}
                  className="text-red-600 hover:text-red-700"
                >
                  <X className="h-4 w-4" />
                </Button>
                {request.status === "pending" && (
                  <Button
                    size="sm"
                    onClick={() => setShowManagerApprovalDialog(true)}
                    disabled={isUpdating}
                    className="bg-blue-600 hover:bg-blue-700"
                    title="Approve by Manager"
                  >
                    <Check className="h-4 w-4" />
                  </Button>
                )}
                {request.status === "approvedManager" && (
                  <Button
                    size="sm"
                    onClick={() => setShowAdminApprovalDialog(true)}
                    disabled={isUpdating}
                    className="bg-green-600 hover:bg-green-700"
                    title="Approve by Admin"
                  >
                    <Check className="h-4 w-4" />
                  </Button>
                )}
              </>
            )}
          </div>
        </TableCell>
      </TableRow>

      {/* Dialogs (same as card component) */}
      <Dialog open={showDetails} onOpenChange={setShowDetails}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Commission Request Details</DialogTitle>
            <DialogDescription>Request ID: {request._id}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {/* Creator Info */}
            <div className="bg-muted/40 p-3 rounded-lg">
              <h4 className="font-semibold text-sm mb-2">Request Information</h4>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Created by:</span>
                  <span>{creator?.name || "N/A"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Email:</span>
                  <span>{creator?.email || "N/A"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Role:</span>
                  <span>{creator?.role || "N/A"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Created:</span>
                  <span>{formatDate(request.createdAt)}</span>
                </div>
                {request.status === "approvedManager" && (
                  <div className="flex flex-col pt-2 border-t border-muted">
                    <span className="text-muted-foreground">Status:</span>
                    <div className="flex items-center gap-2 mt-1">
                      <CheckCircle className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                      <span className="text-blue-600 dark:text-blue-400 font-medium">Approved by Sales Manager</span>
                    </div>
                    {formatDate(request.updatedAt) && (
                      <span className="text-xs text-blue-500 dark:text-blue-400 mt-1">
                        Approved on {formatDate(request.updatedAt)}
                      </span>
                    )}
                  </div>
                )}

                {request.status === "approvedAdmin" && (
                  <div className="flex flex-col pt-2 border-t border-muted">
                    <span className="text-muted-foreground">Status:</span>
                    <div className="flex items-center gap-2 mt-1">
                      <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
                      <span className="text-green-600 dark:text-green-400 font-medium">Approved by Admin</span>
                    </div>
                    {formatDate(request.updatedAt) && (
                      <span className="text-xs text-green-500 dark:text-green-400 mt-1">
                        Approved on {formatDate(request.updatedAt)}
                      </span>
                    )}
                  </div>
                )}

                {request.status === "rejected" && request.message && (
                  <div className="flex flex-col pt-2 border-t border-muted">
                    <span className="text-muted-foreground">Rejection Reason:</span>
                    <div className="bg-red-50 dark:bg-red-950/50 p-3 rounded-md border border-red-200 dark:border-red-800/50 mt-1">
                      <div className="flex items-start gap-2">
                        <XCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                        <p className="text-sm text-red-600 dark:text-red-400 leading-relaxed">{request.message}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Agreement Details */}
            <div className="bg-muted/40 p-3 rounded-lg">
              <h4 className="font-semibold text-sm mb-2">Agreement Details</h4>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Payment:</span>
                  <span className="font-medium">{formatCurrency(agreement?.totalPayment)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Before Discount:</span>
                  <span className="font-medium">{formatCurrency(agreement?.totalBeforeDiscount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Discount:</span>
                  <span className="font-medium text-orange-600">-{formatCurrency(agreement?.discountAmount)}</span>
                </div>
              </div>
            </div>

            {/* Commission Breakdown */}
            <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
              <h4 className="font-semibold text-sm mb-2">Commission Breakdown</h4>
              <div className="space-y-2">
                {request.commission.map((comm: CommissionEntry, index: number) => {
                  const user = typeof comm.user === "string" ? null : comm.user
                  return (
                    <div
                      key={`${typeof comm.user === "string" ? comm.user : user?.id}-${index}`}
                      className="flex justify-between items-center text-sm"
                    >
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                        <div className="flex flex-col">
                          <span className="font-medium">{user?.name || "N/A"}</span>
                          <Badge variant="outline" className="text-xs w-fit">
                            {user?.role || "N/A"}
                          </Badge>
                        </div>
                      </div>
                      <span className="font-medium">{formatPercentage(comm.commissionPercentage)}</span>
                    </div>
                  )
                })}
                <Separator />
                <div className="flex justify-between items-center text-sm font-semibold">
                  <span>Total Commission</span>
                  <span className="text-blue-600">{formatPercentage(request.commissionTotalPercentageInRequest)}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Commission Amount</span>
                  <span className="font-bold text-green-600">{formatCurrency(totalCommissionAmount)}</span>
                </div>
              </div>
            </div>

            {/* Agreement Installments */}
            <div>
              <h4 className="font-semibold mb-2">Payment Schedule</h4>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {agreement?.installments?.map((installment: Installment, index: number) => (
                  <div
                    key={`${installment.date}-${index}`}
                    className="flex justify-between items-center text-sm p-2 bg-muted/40 rounded"
                  >
                    <div>
                      <span className="font-medium">{installment.type || "regular"}</span>
                      <span className="text-muted-foreground ml-2">{formatDate(installment.date.toString())}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{formatCurrency(installment.amount)}</span>
                      {installment.paid ? (
                        <Badge variant="default" className="bg-green-100 text-green-800">
                          Paid
                        </Badge>
                      ) : (
                        <Badge variant="secondary">Unpaid</Badge>
                      )}
                    </div>
                  </div>
                )) || []}
              </div>
            </div>
          </div>
        </DialogContent>
        <DialogFooter>
          <Button variant="outline" onClick={() => setShowDetails(false)}>
            Close
          </Button>
          {request.status === "pending" && (
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setShowDetails(false)
                  setShowRejectionDialog(true)
                }}
                disabled={isUpdating}
                className="text-red-600 hover:text-red-700"
              >
                <X className="mr-2 h-4 w-4" />
                Reject
              </Button>
              <Button
                onClick={() => {
                  setShowDetails(false)
                  setShowManagerApprovalDialog(true)
                }}
                disabled={isUpdating}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Check className="mr-2 h-4 w-4" />
                Approve by Manager
              </Button>
            </div>
          )}
        </DialogFooter>
      </Dialog>

      {/* Manager Approval Dialog */}
      <Dialog open={showManagerApprovalDialog} onOpenChange={setShowManagerApprovalDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Manager Approval Required</DialogTitle>
            <DialogDescription>
              Are you sure you want to approve this commission request as a sales manager? 
              This will move the request to the next approval stage.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="p-4 bg-blue-50 dark:bg-blue-950/50 rounded-lg border border-blue-200 dark:border-blue-800/50">
              <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">Commission Summary</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-blue-700 dark:text-blue-300">Total Commission Amount:</span>
                  <span className="font-bold text-blue-800 dark:text-blue-200">{formatCurrency(totalCommissionAmount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-blue-700 dark:text-blue-300">Commission Percentage:</span>
                  <span className="font-medium text-blue-800 dark:text-blue-200">{formatPercentage(request.commissionTotalPercentageInRequest)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-blue-700 dark:text-blue-300">Requested by:</span>
                  <span className="font-medium text-blue-800 dark:text-blue-200">{creator?.name || "N/A"}</span>
                </div>
              </div>
            </div>
            <div className="text-xs text-muted-foreground">
              ⚠️ After manager approval, this request will require final admin approval to process payments.
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowManagerApprovalDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleApproveByManager} disabled={isUpdating} className="bg-blue-600 hover:bg-blue-700">
              {isUpdating ? "Approving..." : "Approve as Manager"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Admin Approval Dialog */}
      <Dialog open={showAdminApprovalDialog} onOpenChange={setShowAdminApprovalDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Final Admin Approval</DialogTitle>
            <DialogDescription>
              Are you sure you want to give final admin approval? This will immediately process 
              the commission payments and complete the request.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="p-4 bg-green-50 dark:bg-green-950/50 rounded-lg border border-green-200 dark:border-green-800/50">
              <h4 className="font-semibold text-green-800 dark:text-green-200 mb-2">Final Commission Processing</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-green-700 dark:text-green-300">Total Commission Amount:</span>
                  <span className="font-bold text-green-800 dark:text-green-200">{formatCurrency(totalCommissionAmount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-green-700 dark:text-green-300">Commission Percentage:</span>
                  <span className="font-medium text-green-800 dark:text-green-200">{formatPercentage(request.commissionTotalPercentageInRequest)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-green-700 dark:text-green-300">Status:</span>
                  <span className="font-medium text-green-800 dark:text-green-200">Manager Approved ✓</span>
                </div>
              </div>
            </div>
            <div className="text-xs text-red-600 dark:text-red-400 font-medium">
              ⚠️ This action cannot be undone. Commission entries will be created and processed immediately.
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAdminApprovalDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleApproveByAdmin} disabled={isUpdating} className="bg-green-600 hover:bg-green-700">
              {isUpdating ? "Processing..." : "Final Admin Approval"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showRejectionDialog} onOpenChange={handleCloseRejectionDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Commission Request</DialogTitle>
            <DialogDescription>
              Are you sure you want to reject this commission request? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label htmlFor="rejection-message-table" className="text-sm font-medium">
                Rejection Reason
              </label>
              <Textarea
                id="rejection-message-table"
                placeholder="Please provide a reason for rejecting this commission request..."
                value={rejectionMessage}
                onChange={(e) => setRejectionMessage(e.target.value)}
                className="mt-1"
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => handleCloseRejectionDialog(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleReject} disabled={isUpdating}>
              {isUpdating ? "Rejecting..." : "Reject"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

// Pagination Component
const Pagination = ({
  currentPage,
  totalPages,
  onPageChange,
}: {
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
}) => {
  const getVisiblePages = () => {
    const delta = 2
    const range = []
    const rangeWithDots = []

    for (let i = Math.max(2, currentPage - delta); i <= Math.min(totalPages - 1, currentPage + delta); i++) {
      range.push(i)
    }

    if (currentPage - delta > 2) {
      rangeWithDots.push(1, "...")
    } else {
      rangeWithDots.push(1)
    }

    rangeWithDots.push(...range)

    if (currentPage + delta < totalPages - 1) {
      rangeWithDots.push("...", totalPages)
    } else if (totalPages > 1) {
      rangeWithDots.push(totalPages)
    }

    return rangeWithDots
  }

  if (totalPages <= 1) return null

  return (
    <div className="flex items-center justify-center space-x-2">
      <Button variant="outline" size="sm" onClick={() => onPageChange(currentPage - 1)} disabled={currentPage === 1}>
        <ChevronLeft className="h-4 w-4" />
        Previous
      </Button>

      <div className="flex items-center space-x-1">
        {getVisiblePages().map((page, index) => (
          <Button
            key={index}
            variant={page === currentPage ? "default" : "outline"}
            size="sm"
            onClick={() => typeof page === "number" && onPageChange(page)}
            disabled={page === "..."}
            className="min-w-[40px]"
          >
            {page}
          </Button>
        ))}
      </div>

      <Button
        variant="outline"
        size="sm"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
      >
        Next
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  )
}

// Main Page Component
export default function CommissionRequestsManagementPage() {
  const router = useRouter()
  
  const [searchQuery, setSearchQuery] = useState("")
  const [activeTab, setActiveTab] = useState("all")
  const [statusFilter, setStatusFilter] = useState<string | null>(null)
  const [isUpdating, setIsUpdating] = useState(false)
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage] = useState(12) // Configurable items per page

  const { requests, pagination, isLoading, isValidating, isError, error, updateCommissionRequest, mutate } = useCommissionRequests({
    limit: 50,
    sort: "-createdAt",
    refreshInterval: 60000, // Refresh every 60 seconds (reduced frequency since we have manual refreshes)
  })

  const handleApproveByManager = async (requestId: string) => {
    if (isUpdating) return

    setIsUpdating(true)
    try {
      await updateCommissionRequest(requestId, {
        status: "approvedManager",
      })

      // Automatically refresh data after successful action (non-blocking)
      mutate()

      toast.success("Commission request has been approved by sales manager and is now ready for admin review.")
    } catch (error: any) {
      console.error("Error approving commission request:", error)
      toast.error(error.message || "Failed to approve commission request as manager")
    } finally {
      setIsUpdating(false)
    }
  }

  const handleApproveByAdmin = async (requestId: string) => {
    if (isUpdating) return

    setIsUpdating(true)
    try {
      const requestArray = Array.isArray(requests) ? requests : (requests?.data ?? [])
      const request = requestArray.find((r) => r._id === requestId)
      const agreement = request && typeof request.agreementId !== "string" ? (request.agreementId as Agreement) : null
      const agreementAmount = agreement?.totalPayment || 0

      await updateCommissionRequest(requestId, {
        status: "approvedAdmin",
        agreementAmount,
      })

      // Automatically refresh data after successful action (non-blocking)
      mutate()

      toast.success("✅ Commission request has been fully approved and processed.")
    } catch (error: any) {
      console.error("Error approving commission request:", error)
      toast.error(error.message || "Failed to approve commission request as admin")
    } finally {
      setIsUpdating(false)
    }
  }

  const handleReject = async (requestId: string, rejectionMessage: string) => {
    if (isUpdating) return

    setIsUpdating(true)
    try {
      await updateCommissionRequest(requestId, {
        status: "rejected",
      })

      // Automatically refresh data after successful action (non-blocking)
      mutate()

      toast.success("Commission request has been rejected.")
    } catch (error: any) {
      console.error("Error rejecting commission request:", error)
      toast.error(error.message || "Failed to reject commission request")
    } finally {
      setIsUpdating(false)
    }
  }

  // Extract requests data from the API response
  const requestsData = Array.isArray(requests) ? requests : (requests?.data ?? [])

  // Filter requests based on search query, active tab, and status filter
  const filteredRequests = requestsData.filter(
    (request: CommissionRequest) => {
      const creator = typeof request.createdBy === "string" ? null : request.createdBy
      const agreement = typeof request.agreementId === "string" ? null : (request.agreementId as Agreement)

      const matchesSearch =
        creator?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        creator?.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        request._id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (typeof request.agreementId === "string" ? request.agreementId : agreement?.id)
          ?.toLowerCase()
          .includes(searchQuery.toLowerCase())

      const matchesTab =
        activeTab === "all" ||
        (activeTab === "pending" && request.status === "pending") ||
        (activeTab === "approvedManager" && request.status === "approvedManager") ||
        (activeTab === "approvedAdmin" && request.status === "approvedAdmin") ||
        (activeTab === "rejected" && request.status === "rejected")

      const matchesStatus = statusFilter === null || request.status === statusFilter

      return matchesSearch && matchesTab && matchesStatus
    },
  )

  // Pagination logic
  const totalPages = Math.ceil(filteredRequests.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const paginatedRequests = filteredRequests.slice(startIndex, endIndex)

  // Reset to first page when filters change
  const handleTabChange = (value: string) => {
    setActiveTab(value)
    setCurrentPage(1)
  }

  const handleSearchChange = (value: string) => {
    setSearchQuery(value)
    setCurrentPage(1)
  }

  const handleStatusFilterChange = (status: string | null) => {
    setStatusFilter(status)
    setCurrentPage(1)
  }

  // Get unique statuses for filter
  const uniqueStatuses = Array.from(new Set(requestsData.map((request: CommissionRequest) => request.status)))

  if (isError) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <AlertCircle className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium">Error loading commission requests</h3>
            <p className="text-muted-foreground mt-2 mb-6">{error?.message || "Failed to load commission requests"}</p>
            <Button onClick={() => window.location.reload()}>Try Again</Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const renderContent = () => {
    if (isLoading) {
      return <div className="text-center py-12">Loading commission requests...</div>
    }

    if (paginatedRequests.length === 0) {
      return (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <FileText className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium">No commission requests found</h3>
            <p className="text-muted-foreground mt-2 mb-6">
              {searchQuery || statusFilter
                ? "Try adjusting your search or filters"
                : "No commission requests have been submitted yet"}
            </p>
          </CardContent>
        </Card>
      )
    }

    if (viewMode === "list") {
      return (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Request ID</TableHead>
                <TableHead>Created By</TableHead>
                <TableHead>Commission %</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedRequests.map((request: CommissionRequest) => (
                <CommissionRequestTableRow
                  key={request._id}
                  request={request}
                  onApproveByManager={handleApproveByManager}
                  onApproveByAdmin={handleApproveByAdmin}
                  onReject={handleReject}
                  isUpdating={isUpdating}
                />
              ))}
            </TableBody>
          </Table>
        </Card>
      )
    }

    // Grid / compact card view
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {paginatedRequests.map((request: CommissionRequest) => (
          <CommissionRequestCard
            key={request._id}
            request={request}
            onApproveByManager={handleApproveByManager}
            onApproveByAdmin={handleApproveByAdmin}
            onReject={handleReject}
            isUpdating={isUpdating}
            isValidating={isValidating}
            isCompact={true}
          />
        ))}
      </div>
    )
  }

  const pendingCount = requestsData.filter((r: CommissionRequest) => r.status === "pending").length
  const approvedManagerCount = requestsData.filter((r: CommissionRequest) => r.status === "approvedManager").length
  const approvedAdminCount = requestsData.filter((r: CommissionRequest) => r.status === "approvedAdmin").length
  const rejectedCount = requestsData.filter((r: CommissionRequest) => r.status === "rejected").length

  return (
    <div className="flex h-screen overflow-hidden bg-muted/40">
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur">
          <div className="flex h-16 items-center justify-between px-4 md:px-6">
            <div className="flex items-center gap-2 md:gap-4">
              <MobileNav />
            </div>
            <div className="flex items-center gap-2 md:gap-4">
              <div className="relative w-full max-w-[180px] md:max-w-[240px]">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search requests..."
                  className="w-full rounded-full pl-8"
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                />
              </div>
              {isValidating && !isLoading && (
                <div className="flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400">
                  <RefreshCw className="h-3 w-3 animate-spin" />
                  <span>Syncing...</span>
                </div>
              )}
              <UserNav />
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          <div className="container py-6 md:py-8">
            <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <div className="flex items-center gap-3">
                  <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Commission Requests Management</h2>
                  {isLoading && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      <span>Loading...</span>
                    </div>
                  )}
                </div>
                <p className="text-muted-foreground">
                  Review and manage commission requests from your team. 
                  <span className="text-xs ml-2">Auto-refreshes every 30 seconds</span>
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => mutate()}
                  disabled={isLoading || isValidating}
                  title={isValidating ? "Refreshing data..." : "Refresh data"}
                  className="flex items-center gap-2"
                >
                  <RefreshCw className={`h-4 w-4 ${(isLoading || isValidating) ? 'animate-spin' : ''}`} />
                  {isValidating ? 'Refreshing...' : 'Refresh'}
                </Button>
                <div className="flex items-center border rounded-lg">
                  <Button
                    variant={viewMode === "grid" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setViewMode("grid")}
                    className="rounded-r-none"
                  >
                    <Grid3X3 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={viewMode === "list" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setViewMode("list")}
                    className="rounded-l-none"
                  >
                    <List className="h-4 w-4" />
                  </Button>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline">
                      <Filter className="mr-2 h-4 w-4" />
                      {statusFilter ? `Status: ${statusFilter}` : "Filter by Status"}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-[200px]">
                    <DropdownMenuItem onClick={() => handleStatusFilterChange(null)}>All Statuses</DropdownMenuItem>
                    <DropdownMenuSeparator />
                    {uniqueStatuses.map((status: string) => (
                      <DropdownMenuItem key={status} onClick={() => handleStatusFilterChange(status)}>
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            <Tabs defaultValue="all" value={activeTab} onValueChange={handleTabChange} className="space-y-4">
              <TabsList>
                <TabsTrigger value="all">All ({requestsData?.length || 0})</TabsTrigger>
                <TabsTrigger value="pending">Pending ({pendingCount})</TabsTrigger>
                <TabsTrigger value="approvedManager">Approved by Sales Manager ({approvedManagerCount})</TabsTrigger>
                <TabsTrigger value="approvedAdmin">Approved by Admin ({approvedAdminCount})</TabsTrigger>
                <TabsTrigger value="rejected">Rejected ({rejectedCount})</TabsTrigger>
              </TabsList>
              <TabsContent value="all">{renderContent()}</TabsContent>
              <TabsContent value="pending">{renderContent()}</TabsContent>
              <TabsContent value="approvedManager">{renderContent()}</TabsContent>
              <TabsContent value="approvedAdmin">{renderContent()}</TabsContent>
              <TabsContent value="rejected">{renderContent()}</TabsContent>
            </Tabs>

            {/* Pagination and Results Info */}
            {filteredRequests.length > 0 && (
              <div className="mt-6 space-y-4">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <p className="text-sm text-muted-foreground">
                    Showing {startIndex + 1} to {Math.min(endIndex, filteredRequests.length)} of{" "}
                    {filteredRequests.length} requests
                  </p>
                  <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
