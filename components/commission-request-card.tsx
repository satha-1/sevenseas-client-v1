'use client'
import { Agreement, Installment } from "@/types/Agreement"
import { CommissionRequest, CommissionEntry } from "@/types/CommissionRequest"
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@radix-ui/react-dialog"
import { Separator } from "@radix-ui/react-separator"

import { XCircle, CheckCircle, Eye, X, Check, UserIcon, Clock } from "lucide-react"
import { useState } from "react"

import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "./ui/card"
import { DialogHeader, DialogFooter } from "./ui/dialog"
import { Textarea } from "./ui/textarea"
import { Button } from "./ui/button"
import { Badge } from "./ui/badge"
import { RoleGuard } from "./role-guard"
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
    case "approved":
      return (
        <Badge variant="default" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
          <CheckCircle className="h-3 w-3 mr-1" />
          Approved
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
export const CommissionRequestCard = ({
  request,
  onApprove,
  onReject,
  onConfirmApproval,
  isUpdating,
  isCompact = false,
}: {
  request: CommissionRequest
  onApprove: (id: string) => void
  onReject: (id: string, message: string) => void
  onConfirmApproval?: (id: string) => void
  isUpdating: boolean
  isCompact?: boolean
}) => {
  const [showDetails, setShowDetails] = useState(false)
  const [showApprovalDialog, setShowApprovalDialog] = useState(false)
  const [showRejectionDialog, setShowRejectionDialog] = useState(false)
  const [rejectionMessage, setRejectionMessage] = useState("")

  const agreement = typeof request.agreementId === "string" ? null : (request.agreementId as Agreement)
  const totalCommissionAmount = agreement?.totalBeforeDiscount
    ? agreement.totalBeforeDiscount * (request.commissionTotalPercentageInRequest / 100)
    : 0

  const creator = typeof request.createdBy === "string" ? null : request.createdBy

  const handleApprove = () => {
    onApprove(request._id)
    setShowApprovalDialog(false)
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
       
        <Card className="hover:shadow-md transition-shadow h-full flex flex-col">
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
            </div>

            {/* This div will push the buttons to the bottom */}
            <div className="mt-auto">
              <div className="flex items-center justify-between">
              <RoleGuard
  requiredPermission={[
    { module: "main_navigation", submodule: "Account Management", action: "view" }
  ]}
>
                <Button variant="ghost" size="sm" onClick={() => setShowDetails(true)}>
                  <Eye className="mr-1 h-3 w-3" />
                  Details
                </Button>
                </RoleGuard>

                {onConfirmApproval && request.status === "pending" && (
                  <RoleGuard
                    requiredPermission={[
                      { module: "main_navigation", submodule: "Account Management", action: "approve" }
                    ]}
                  >
                  <Button onClick={() => onConfirmApproval(request._id)} disabled={isUpdating}>
                    Confirm Approval
                  </Button>
                  </RoleGuard>
                )}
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
                      setShowApprovalDialog(true)
                    }}
                    disabled={isUpdating}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    <Check className="mr-2 h-4 w-4" />
                    Approve
                  </Button>
                </div>
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Approval Dialog */}
        <Dialog open={showApprovalDialog} onOpenChange={setShowApprovalDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Approve Commission Request</DialogTitle>
              <DialogDescription>
                Are you sure you want to approve this commission request? This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Total Commission Amount:</span>
                <span className="font-bold text-green-600">{formatCurrency(totalCommissionAmount)}</span>
              </div>
              <div className="flex justify-between">
                <span>Commission Percentage:</span>
                <span className="font-medium">{formatPercentage(request.commissionTotalPercentageInRequest)}</span>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowApprovalDialog(false)}>
                Cancel
              </Button>
              <Button onClick={handleApprove} disabled={isUpdating} className="bg-green-600 hover:bg-green-700">
                {isUpdating ? "Approving..." : "Approve"}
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
          <Button variant="outline" size="sm" onClick={() => setShowDetails(true)}>
            <Eye className="mr-2 h-4 w-4" />
            View Details
          </Button>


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
                onClick={() => setShowApprovalDialog(true)}
                disabled={isUpdating}
                className="bg-green-600 hover:bg-green-700"
              >
                <Check className="mr-2 h-4 w-4" />
                Approve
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
                    setShowApprovalDialog(true)
                  }}
                  disabled={isUpdating}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <Check className="mr-2 h-4 w-4" />
                  Approve
                </Button>
              </div>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Approval Dialog */}
      <Dialog open={showApprovalDialog} onOpenChange={setShowApprovalDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Approve Commission Request</DialogTitle>
            <DialogDescription>
              Are you sure you want to approve this commission request? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span>Total Commission Amount:</span>
              <span className="font-bold text-green-600">{formatCurrency(totalCommissionAmount)}</span>
            </div>
            <div className="flex justify-between">
              <span>Commission Percentage:</span>
              <span className="font-medium">{formatPercentage(request.commissionTotalPercentageInRequest)}</span>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowApprovalDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleApprove} disabled={isUpdating} className="bg-green-600 hover:bg-green-700">
              {isUpdating ? "Approving..." : "Approve"}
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