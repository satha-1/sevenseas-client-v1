"use client"

import type React from "react"
import { useState, useMemo, useEffect, Suspense } from "react"
import { useAgreements } from "@/contexts/agreement-context"
import { usePayments } from "@/hooks/use-payments"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { toast } from "react-hot-toast"
import { format } from "date-fns"
import Link from "next/link"
import Image from "next/image"
import { useSearchParams } from "next/navigation"
import {
  FileText,
  CalendarIcon,
  Upload,
  CreditCard,
  Banknote,
  Building2,
  Wallet,
  Search,
  Clock,
  User,
  MapPin,
  Plus,
  AlertCircle,
  History,
  Receipt,
  Eye,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  Filter,
} from "lucide-react"
import { cn } from "@/lib/utils"
import type { Agreement, Installment, AgreementType, AgreementStatus } from "@/types/Agreement"
import type { Payment } from "@/types/Payment"
import type { Client } from "@/types/Client"
import type { Site } from "@/types/Site"
import {
  downloadRegularReceiptCanvas,      // FPR → Full/Final
  downloadInstallmentReceiptCanvas,  // IPR → Installment
  downloadReceiptAsImageCanvas       // APR → Reservation/Advance
} from '@/utils/regular-receipt-generator';
import { RoleGuard } from "@/components/role-guard"
import { } from "@/utils/regular-receipt-generator"
import html2pdf from "html2pdf.js";
import { Download } from "lucide-react";
import { se } from "date-fns/locale";
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { useAuth } from "@/contexts/auth-context";


type PaymentMethod = "cheque" | "cash" | "online_transfer" | "cash_deposit"
type PaymentType = "installment" | "downpayment" | "advance"
type PaymentStatus = "pending" | "approved" | "rejected"
type ReceiptType = 'RESERVATION RECEIPT' | 'INSTALLMENT PAYMENT RECEIPT' | 'FULL PAYMENT RECEIPT';


interface Customer {
  _id: string;
  fullName: string;
  email: string;
  mobile: string;
  nic: string;
  address?: string;
}

interface SitePaymentHistory {
  _id: string;
  name: string;
  address?: string;
  city?: string;
  landExtent?: number;
}

// Helpers to safely access site and createdBy fields which may be strings or objects
const getSiteId = (site: any) => {
  if (!site) return "unknown"
  if (typeof site === "string") return site
  return site._id || site.id || site.name || "unknown"
}

const getSiteName = (site: any) => {
  if (!site) return "Unnamed Site"
  if (typeof site === "string") return site
  return site.name || site.id || "Unnamed Site"
}

const getSiteField = (site: any, field: string) => {
  if (!site || typeof site === "string") return undefined
  return (site as any)[field]
}

const getCreatedByField = (createdBy: any, field: string) => {
  if (!createdBy || typeof createdBy === "string") return undefined
  return (createdBy as any)[field]
}

const PaymentMethodIcon = ({ method }: { method: PaymentMethod }) => {
  switch (method) {
    case "cheque":
      return <FileText className="h-4 w-4" />
    case "cash":
      return <Banknote className="h-4 w-4" />
    case "online_transfer":
      return <CreditCard className="h-4 w-4" />
    case "cash_deposit":
      return <Building2 className="h-4 w-4" />
    default:
      return <Wallet className="h-4 w-4" />
  }
}

const StatusBadge = ({ status }: { status: string }) => {
  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "approved":
      case "completed":
        return "bg-green-500 hover:bg-green-600"
      case "signed":
        return "bg-blue-500 hover:bg-blue-600"
      case "reserved":
        return "bg-yellow-500 hover:bg-yellow-600"
      case "pending":
        return "bg-orange-500 hover:bg-orange-600"
      case "rejected":
      case "cancelled":
        return "bg-red-500 hover:bg-red-600"
      default:
        return "bg-gray-500 hover:bg-gray-600"
    }
  }

  return <Badge className={cn("text-xs font-medium", getStatusColor(status))}>{status}</Badge>
}

const ExtraPaymentBadge = ({ extraPayment }: { extraPayment: number }) => {
  if (!extraPayment || extraPayment === 0) return null

  const isOverdue = extraPayment < 0
  const amount = Math.abs(extraPayment)

  return (
    <div className={cn(
      "flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium",
      isOverdue
        ? "bg-red-50 text-red-700 border border-red-200"
        : "bg-green-50 text-green-700 border border-green-200"
    )}>
      {isOverdue ? (
        <>
          <AlertCircle className="h-3 w-3" />
          <span>Overdue: LKR {amount.toLocaleString()}</span>
        </>
      ) : (
        <>
          <CheckCircle2 className="h-3 w-3" />
          <span>Credit: LKR {amount.toLocaleString()}</span>
        </>
      )}
    </div>
   
  )
}

const PaymentStatusBadge = ({ status }: { status: PaymentStatus }) => {
  const getStatusColor = (status: PaymentStatus) => {
    switch (status) {
      case "approved":
        return "bg-green-500 hover:bg-green-600"
      case "pending":
        return "bg-orange-500 hover:bg-orange-600"
      case "rejected":
        return "bg-red-500 hover:bg-red-600"
      default:
        return "bg-gray-500 hover:bg-gray-600"
    }
  }

  return <Badge className={cn("text-xs font-medium capitalize", getStatusColor(status))}>{status}</Badge>
}

const AgreementCard = ({
  agreement,
  onSelect,
  isSelected,
}: {
  agreement: Agreement
  onSelect: () => void
  isSelected: boolean
}) => {
  const unpaidInstallments = agreement.installments.filter((inst) => !inst.paid)
  const nextPayment = unpaidInstallments.length > 0 ? unpaidInstallments[0] : null

  return (
    <Card
      className={cn(
        "cursor-pointer transition-all duration-200 hover:shadow-md border overflow-hidden",
        isSelected && "ring-2 ring-primary shadow-lg ",
      )}
      onClick={onSelect}
    >
      <CardContent className="p-4">
        <div className="space-y-3 ">
          <div className="flex justify-between items-start">
            <div className="space-y-1 flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <span className="text-xs font-medium text-primary">
                    {agreement.buyerId.fullName ? agreement.buyerId.fullName[0] : "U"}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium truncate">{agreement.buyerId.fullName}</p>
                  <p className="text-xs text-muted-foreground">#{agreement.id.slice(-6)}</p>
                </div>
              </div>
            </div>
            <div className="flex flex-col items-end gap-1">
              <StatusBadge status={agreement.status} />
              <ExtraPaymentBadge extraPayment={agreement.extraPayment || 0} />
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <MapPin className="h-3 w-3 text-muted-foreground flex-shrink-0" />
            <span className="font-medium truncate">{getSiteName(agreement.siteId)}</span>
          </div>

          <div className="flex flex-wrap gap-1">
            {agreement.lotIds.slice(0, 2).map((lot, idx) => (
              <Badge key={idx} variant="outline" className="text-xs">
                Lot {lot.lotNumber}
              </Badge>
            ))}
            {agreement.lotIds.length > 2 && (
              <Badge variant="outline" className="text-xs">
                +{agreement.lotIds.length - 2}
              </Badge>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2 pt-2">
            <div className="bg-muted/30 p-3 rounded-lg">
              <p className="text-xs text-muted-foreground">Total Value</p>
              <p className="text-sm font-semibold">LKR {agreement.totalPayment.toLocaleString()}</p>
            </div>
            <div className="bg-muted/30 p-3 rounded-lg">
              <p className="text-xs text-muted-foreground">Pending</p>
              <p className="text-sm font-semibold">{unpaidInstallments.length}</p>
            </div>
            <div className={cn(
              "p-3 rounded-lg",
              agreement.extraPayment && agreement.extraPayment < 0
                ? "bg-red-50 border border-red-200"
                : agreement.extraPayment && agreement.extraPayment > 0
                  ? "bg-green-50 border border-green-200"
                  : "bg-muted/30"
            )}>
              <p className="text-xs text-muted-foreground">
                {agreement.extraPayment && agreement.extraPayment < 0
                  ? "Overdue"
                  : agreement.extraPayment && agreement.extraPayment > 0
                    ? "Credit"
                    : "Balance"
                }
              </p>
              <p className={cn(
                "text-sm font-semibold",
                agreement.extraPayment && agreement.extraPayment < 0
                  ? "text-red-700"
                  : agreement.extraPayment && agreement.extraPayment > 0
                    ? "text-green-700"
                    : ""
              )}>
                {agreement.extraPayment
                  ? `LKR ${Math.abs(agreement.extraPayment).toLocaleString()}`
                  : "LKR 0"
                }
              </p>
            </div>
          </div>

          {nextPayment && (
            <div className="bg-muted/30 p-3 rounded-lg border">
              <div className="flex justify-between items-center">
                <span className="text-xs font-medium text-muted-foreground">Next Payment Due</span>
                <span className="text-sm font-semibold">LKR {nextPayment.amount.toLocaleString()}</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">{format(new Date(nextPayment.date), "MMM d, yyyy")}</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

const InstallmentSelector = ({
  agreement,
  selectedInstallment,
  onSelect,
}: {
  agreement: Agreement
  selectedInstallment: Installment | null
  onSelect: (installment: Installment) => void
}) => {
  const unpaidInstallments = agreement.installments.filter((inst) => !inst.paid)

  return (
    <div className="space-y-4 w-full p-2">
      <div className="flex items-center justify-between">
        <Label className="text-sm font-medium">Select Installment</Label>
        <Badge variant="outline" className="text-xs">
          {unpaidInstallments.length} pending
        </Badge>
      </div>
      <div className="space-y-3 max-h-80 overflow-y-auto p-2">
        {unpaidInstallments.map((installment, index) => {
          const installmentNumber = agreement.installments.indexOf(installment) + 1
          const isOverdue = new Date(installment.date) < new Date()
          const isSelected = selectedInstallment === installment
          const isOverduePayment = installment.type === 'overduepayment'

          return (
            <Card
              key={index}
              className={cn(
                "cursor-pointer transition-all duration-200 hover:shadow-md border",
                isSelected && "ring-2 ring-primary shadow-lg",
                isOverdue && !isSelected && "border-red-200 bg-red-50/50",
                isOverduePayment && "border-red-300 bg-red-50 shadow-sm",
              )}
              onClick={() => onSelect(installment)}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div
                      className={cn(
                        "h-10 w-10 rounded-full flex items-center justify-center text-sm font-medium",
                        isSelected && "bg-primary text-primary-foreground",
                        isOverduePayment && !isSelected && "bg-red-200 text-red-800",
                        isOverdue && !isSelected && !isOverduePayment && "bg-red-100 text-red-700",
                        !isOverdue && !isSelected && !isOverduePayment && "bg-muted text-muted-foreground",
                      )}
                    >
                      {isOverduePayment ? <AlertCircle className="h-4 w-4" /> : installmentNumber}
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium">
                          {isOverduePayment ? "Overdue Amount" : `Installment #${installmentNumber}`}
                        </p>
                        {installment.type && (
                          <Badge
                            variant="outline"
                            className={cn(
                              "text-xs capitalize",
                              isOverduePayment && "bg-red-100 text-red-800 border-red-300"
                            )}
                          >
                            {installment.type === 'overduepayment' ? 'Overdue Payment' : installment.type}
                          </Badge>
                        )}
                        {isOverdue && !isOverduePayment && (
                          <Badge className="text-xs bg-red-500">Overdue</Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <CalendarIcon className="h-3 w-3" />
                        Due: {format(new Date(installment.date), "MMM d, yyyy")}
                      </p>
                    </div>
                  </div>
                  <div className="text-right space-y-1">
                    <p className={cn(
                      "text-lg font-semibold",
                      isOverduePayment && "text-red-700"
                    )}>
                      LKR {installment.amount.toLocaleString()}
                    </p>
                    <div className="flex items-center gap-1">
                      {isOverduePayment ? (
                        <>
                          <AlertCircle className="h-3 w-3 text-red-500" />
                          <span className="text-xs text-red-600 font-medium">Overdue</span>
                        </>
                      ) : (
                        <>
                          <Clock className="h-3 w-3 text-orange-500" />
                          <span className="text-xs text-orange-600 font-medium">Pending</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
        {unpaidInstallments.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <p className="text-sm font-medium">All installments completed</p>
            <p className="text-xs">This agreement is fully paid</p>
          </div>
        )}
      </div>
    </div>
  )
}

const PaymentHistoryCard = ({
  payment,
  onDownloadReceipt,
  onUpdateStatus
}: {
  payment: Payment
  onDownloadReceipt?: (payment: Payment) => void
  onUpdateStatus?: (paymentId: string, status: PaymentStatus) => void
}) => {
  // preview removed: inline image preview and Eye view button removed per UI change

  return (
    <Card className="hover:shadow-md transition-all duration-200 border">
      <CardContent className="p-5">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
              <PaymentMethodIcon method={payment.paymentMethod} />
            </div>
            <div>
              <p className="font-semibold text-lg">LKR {payment.paymentAmount.toLocaleString()}</p>
              <p className="text-sm text-muted-foreground capitalize font-medium">
                {payment.paymentMethod.replace("_", " ")} • {payment.paymentType}
              </p>
              <div className="space-y-1 mt-2">
                <p className="text-xs text-muted-foreground">
                  <span className="font-medium">Payment ID:</span> {payment._id}
                </p>
                <p className="text-xs text-muted-foreground">
                  <span className="font-medium">Installment ID:</span> {payment.installmentId || "N/A"}
                </p>
                <p className="text-xs text-muted-foreground">
                  <span className="font-medium">Installment Amount:</span> LKR {payment.installmentValue ? payment.installmentValue.toLocaleString() : "N/A"}
                </p>
                <p className="text-xs text-muted-foreground">
                  <span className="font-medium">Agreement ID:</span> {payment.agreementId || "N/A"}
                </p>
              </div>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground font-medium">{format(new Date(payment.date), "MMM d, yyyy hh:mm a")}</p>
            <PaymentStatusBadge status={payment.status || "pending"} />
          </div>
        </div>

        {payment.notes && (
          <div className="mb-4 p-3 bg-muted/30 rounded-lg">
            <p className="text-sm text-muted-foreground">{payment.notes}</p>
          </div>
        )}

        <div className="flex  pt-3 border-t flex-col gap-y-5">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Receipt className="h-4 w-4" />
            {payment.filePath ? "Receipt attached" : "Payment Record"}
          </div>
          <div className="flex items-center gap-2 justify-between ">
            {/* Inline view removed - keep only download / actions */}
            {payment.status === "pending" && onUpdateStatus && (
              <RoleGuard requiredPermission={[
                { module: "main_navigation", submodule: "Payments", action: "update" }
              ]}
              >
                <div className="flex gap-1">
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 px-3 text-sm text-green-600 border-green-200 hover:bg-green-50"
                    onClick={() => onUpdateStatus(payment._id, "approved")}
                  >
                    <CheckCircle2 className="h-4 w-4 mr-1" />
                    Approve
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 px-3 text-sm text-red-600 border-red-200 hover:bg-red-50"
                    onClick={() => onUpdateStatus(payment._id, "rejected")}
                  >
                    <AlertCircle className="h-4 w-4 mr-1" />
                    Reject
                  </Button>
                </div>
              </RoleGuard>
            )}
            {payment.status === "approved" && onDownloadReceipt && (
              <Button
                variant="ghost"
                size="sm"
                className="h-8 px-3 text-sm text-primary hover:text-primary"
                onClick={() => onDownloadReceipt(payment)}
              >
                <Receipt className="h-4 w-4 mr-1" />
                Download
              </Button>
            )}
          </div>
        </div>

        {/* Inline preview removed */}
      </CardContent>
    </Card>
  )
}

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

export default function PaymentsPage() {
  const { agreements, isLoading, isError, error, refresh, updateAgreement } = useAgreements()
  const { createPayment, updatePayment, isLoading: isCreatingPayment } = usePayments()
  const { payments, isLoading: isLoadingPayments, refresh: refreshPayments } = usePayments()
  const { user } = useAuth();

  const [searchTerm, setSearchTerm] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [sortBy, setSortBy] = useState<"name" | "site" | "status" | "pending" | "createdAt">("createdAt")
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [cashReference, setCashReference] = useState("");
  const itemsPerPage = 12

  // Pagination states for each tab
  const [pendingCurrentPage, setPendingCurrentPage] = useState(1)
  const [approvedCurrentPage, setApprovedCurrentPage] = useState(1)
  const [rejectedCurrentPage, setRejectedCurrentPage] = useState(1)
  const paymentsPerPage = 8

  // Agreement filters for the tabs ("all" = no filter)
  const [pendingAgreementFilter, setPendingAgreementFilter] = useState<string>("all")
  const [approvedAgreementFilter, setApprovedAgreementFilter] = useState<string>("all")
  const [rejectedAgreementFilter, setRejectedAgreementFilter] = useState<string>("all")

  const agreementLabel = (a: Agreement) => `${a.buyerId.fullName} — #${String(a.id).slice(-6)}`
  // Agreements that have at least one payment for each status
  const pendingAgreementOptions = useMemo(() => {
    if (!agreements || !payments) return []
    return agreements.filter((a) =>
      (payments || []).some(
        (p) => (p.agreementId === a.id || p.installmentId === a.id) && ((p.status || "pending") === "pending")
      )
    )
  }, [agreements, payments])

  const approvedAgreementOptions = useMemo(() => {
    if (!agreements || !payments) return []
    return agreements.filter((a) =>
      (payments || []).some((p) => (p.agreementId === a.id || p.installmentId === a.id) && p.status === "approved")
    )
  }, [agreements, payments])

  const rejectedAgreementOptions = useMemo(() => {
    if (!agreements || !payments) return []
    return agreements.filter((a) =>
      (payments || []).some((p) => (p.agreementId === a.id || p.installmentId === a.id) && p.status === "rejected")
    )
  }, [agreements, payments])

  // Selected agreement for the Payment History tab
  const [selectedAgreementHistory, setSelectedAgreementHistory] = useState<Agreement | null>(null)
  const [historyCurrentPage, setHistoryCurrentPage] = useState(1)
  // Sorting for history table
  const [historySortBy, setHistorySortBy] = useState<"date" | "installment" | "amount" | "method" | "type" | "status" | "agreement">("date")
  const [historySortOrder, setHistorySortOrder] = useState<"asc" | "desc">("desc")

  useEffect(() => {
    // Reset history pagination when selected agreement changes
    setHistoryCurrentPage(1)
  }, [selectedAgreementHistory])

  // If a quotationId query param is present, use it as the search term and select that agreement
  const searchParams = useSearchParams()
  useEffect(() => {
    const qid = searchParams?.get?.("quotationId")
    if (!qid) return

    // set as search term so the UI shows the id
    setSearchTerm(qid)

    // if agreements already loaded, select the matching agreement
    if (agreements && agreements.length > 0) {
      const match = agreements.find((a) => String(a.id) === String(qid))
      if (match) {
        setSelectedAgreement(match)
        setSelectedInstallment(null)
        setPaymentAmount("")
        setShowPaymentForm(true)
      }
    }
  }, [searchParams, agreements])

  const SortButton = ({ field, label }: { field: string; label?: string }) => {
    const active = historySortBy === (field as any)
    return (
      <button
        onClick={() => {
          if (historySortBy === (field as any)) {
            setHistorySortOrder(historySortOrder === "asc" ? "desc" : "asc")
          } else {
            setHistorySortBy(field as any)
            setHistorySortOrder("desc")
          }
        }}
        className={cn("inline-flex items-center gap-1", active ? "text-primary" : "text-muted-foreground")}
      >
        {label}
        <ArrowUpDown className="h-4 w-4" />
      </button>
    )
  }

  const [selectedAgreement, setSelectedAgreement] = useState<Agreement | null>(null)
  const [selectedInstallment, setSelectedInstallment] = useState<Installment | null>(null)
  const [paymentType, setPaymentType] = useState<PaymentType>("installment")
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash")
  const [paymentAmount, setPaymentAmount] = useState("")
  const [paymentDate, setPaymentDate] = useState<Date>(new Date())
  const [referenceNumber, setReferenceNumber] = useState("")
  const [specialNotes, setSpecialNotes] = useState("")
  const [uploadedImage, setUploadedImage] = useState<File | null>(null)
  const [showPaymentForm, setShowPaymentForm] = useState(false)
  const [confirmationPayment, setConfirmationPayment] = useState<Payment | null>(null)
  const [confirmationAction, setConfirmationAction] = useState<PaymentStatus | null>(null)

  const filteredAndSortedAgreements = useMemo(() => {
    if (!agreements) return []

    const filtered = agreements.filter((agreement) => {
      // Exclude agreements with "Waiting" status
      if (agreement.status?.toLowerCase() === "waiting") {
        return false
      }

      // Exclude agreements with "Cancelled" status
      if (agreement.status?.toLowerCase() === "cancelled") {
        return false
      }

      const matchesSearch =
        agreement.buyerId.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        getSiteName(agreement.siteId).toLowerCase().includes(searchTerm.toLowerCase()) ||
        agreement.id.toLowerCase().includes(searchTerm.toLowerCase())

      const matchesStatus = statusFilter === "all" || agreement.status === statusFilter

      return matchesSearch && matchesStatus
    })

    const sortedFiltered = [...filtered].sort((a, b) => {
      let aValue: any, bValue: any

      switch (sortBy) {
        case "name":
          aValue = a.buyerId.fullName.toLowerCase()
          bValue = b.buyerId.fullName.toLowerCase()
          break
        case "site":
          aValue = getSiteName(a.siteId).toLowerCase()
          bValue = getSiteName(b.siteId).toLowerCase()
          break
        case "status":
          aValue = a.status.toLowerCase()
          bValue = b.status.toLowerCase()
          break
        case "pending":
          aValue = a.installments.filter((inst) => !inst.paid).length
          bValue = b.installments.filter((inst) => !inst.paid).length
          break
        case "createdAt":
          aValue = new Date(a.createdAt || 0).getTime()
          bValue = new Date(b.createdAt || 0).getTime()
          break
        default:
          return 0
      }

      if (aValue < bValue) return sortOrder === "asc" ? -1 : 1
      if (aValue > bValue) return sortOrder === "asc" ? 1 : -1
      return 0
    })

    return sortedFiltered
  }, [agreements, searchTerm, sortBy, sortOrder, statusFilter])

  const totalPages = Math.ceil(filteredAndSortedAgreements.length / itemsPerPage)
  const paginatedAgreements = filteredAndSortedAgreements.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  )

  const handleSearchChange = (value: string) => {
    setSearchTerm(value)
    setCurrentPage(1)
  }

  const handleSortChange = (newSortBy: typeof sortBy) => {
    if (sortBy === newSortBy) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc")
    } else {
      setSortBy(newSortBy)
      setSortOrder("desc")
    }
    setCurrentPage(1)
  }

  const handleAgreementSelect = (agreement: Agreement) => {
    setSelectedAgreement(agreement)
    setSelectedInstallment(null)
    setPaymentAmount("")
    setShowPaymentForm(true)
  }

  const handleAgreementSelectForHistory = (agreement: Agreement) => {
    setSelectedAgreementHistory(agreement)
  }

  const handleInstallmentSelect = (installment: Installment) => {
    setSelectedInstallment(installment)
    setPaymentAmount(installment.amount.toString())
  }

  const handlePaymentTypeChange = (type: PaymentType) => {
    setPaymentType(type)
    setSelectedInstallment(null)
    setPaymentAmount("")
  }

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setUploadedImage(file)
    }
  }

  const handlePaymentAction = (paymentId: string, status: PaymentStatus) => {
    const payment = payments.find(p => p._id === paymentId)
    if (payment) {
      setConfirmationPayment(payment)
      setConfirmationAction(status)
    }
  }

  const handleConfirmPaymentAction = async () => {
    if (!confirmationPayment || !confirmationAction) return

    try {
      await updatePayment(confirmationPayment._id, { status: confirmationAction, approvedBy: user?.name || "system" })

      // If payment is approved, update installment status
      // if (confirmationAction === "approved") {
      //   if (confirmationPayment.paymentType === "installment") {
      //     const agreement = agreements?.find(a => a.id === (confirmationPayment.agreementId || confirmationPayment.installmentId))
      //     if (agreement) {
      //       try {
      //         // Mark installments as paid based on payment amount
      //         const unpaidInstallments = agreement.installments.filter(inst => !inst.paid)
      //         let remainingAmount = confirmationPayment.paymentAmount
      //         const updatedInstallments = [...agreement.installments]

      //         for (let i = 0; i < unpaidInstallments.length && remainingAmount > 0; i++) {
      //           const installment = unpaidInstallments[i]
      //           const installmentIndex = agreement.installments.indexOf(installment)

      //           if (remainingAmount >= installment.amount) {
      //             updatedInstallments[installmentIndex] = { ...installment, paid: true }
      //             remainingAmount -= installment.amount
      //           }
      //         }

      //         // Check if all installments are now paid
      //         const allPaid = updatedInstallments.every(inst => inst.paid)
      //         const updates: Partial<Agreement> = {
      //           installments: updatedInstallments,
      //         }

      //         if (allPaid) {
      //           updates.status = "Completed"
      //         }

      //         await updateAgreement(agreement.id, updates)
      //       } catch (agreementError) {
      //         console.error("Failed to update agreement:", agreementError)
      //       }
      //     }
      //   }
      // }

      toast.success(`Payment has been ${confirmationAction}`)
      refreshPayments()
      refresh() // Refresh agreements as well

      // Close confirmation dialog
      setConfirmationPayment(null)
      setConfirmationAction(null)
    } catch (error: any) {
      toast.error(error?.message || "Failed to update payment")
    }
  }

  const handleCancelConfirmation = () => {
    setConfirmationPayment(null)
    setConfirmationAction(null)
  }

  const generateReceiptFromPayment = async (payment: Payment, agreement: Agreement) => {
    // --- Normalize Payment Type ---
    const normalizePaymentType = (type: Payment['paymentType'] | string): AgreementType => {
      if (!type) return 'regular';

      switch (type.toLowerCase()) {
        case 'advance':
        case 'advancedpayment':
          return 'advancedpayment';
        case 'downpayment':
          return 'downpayment';
        case 'installment':
        case 'regular':
          return 'regular';
        case 'overduepayment':
          return 'overduepayment';
        default:
          return 'regular';
      }
    };

    const normalizedType = normalizePaymentType(payment.paymentType);

    // --- Related Installment ---
    const selectedInstallment = agreement.installments.find(inst => inst.id === payment.installmentId);

    // --- Calculate totals *up to this selected installment index* ---
    const selectedIndex = selectedInstallment
      ? agreement.installments.indexOf(selectedInstallment)
      : -1;

    const paidAdvance = agreement.installments
      .filter(inst => inst.type === 'advancedpayment' && inst.paid)
      .reduce((sum, inst) => sum + inst.amount, 0);

    const paidDownpayment = agreement.installments
      .filter(inst => inst.type === 'downpayment' && inst.paid)
      .reduce((sum, inst) => sum + inst.amount, 0);

    // Include only installments up to the selected one
    const paidInstallments = agreement.installments
      .filter((inst, idx) =>
        (inst.type === 'regular' || inst.type === 'overduepayment') &&
        idx <= selectedIndex
      )
      .reduce((sum, inst) => sum + inst.amount, 0);

    const totalDiscountAmount = agreement.discountAmount || 0;

    // Total up to this installment
    const totalReceived = paidAdvance + paidDownpayment + paidInstallments + payment.paymentAmount;
    const outstanding = agreement.totalPayment - totalReceived;
    const eligibilityStatus = outstanding <= 0 ? 'Eligible' : 'Pending';
    const propertyTotalValue = agreement.totalBeforeDiscount;

    // Check if this is the *last* installment
    const isLastInstallment = selectedIndex === agreement.installments.length - 1;
    const isFinalPayment = isLastInstallment && outstanding == 0;

    const remainingAdvance = agreement.advancedPayment - paidAdvance;
    const remainingDownpayment = agreement.downPayment - paidDownpayment;
    const remainingInstallment = agreement.totalPayment - (paidAdvance + paidDownpayment + paidInstallments);

    const isAdvanceFullyPaid = remainingAdvance <= 0;
    const isDownFullyPaid = remainingDownpayment <= 0;
    const isAgreementFullyPaid = remainingInstallment <= 0;

    // --- Generate Receipt Prefix & Title ---
    let receiptPrefix: 'APR' | 'IPR' | 'FPR' = 'APR';
    let receiptTitle: ReceiptType = 'RESERVATION RECEIPT'; // make sure ReceiptType includes these strings

    if (normalizedType === 'advancedpayment' || normalizedType === 'downpayment') {
      receiptPrefix = 'APR';
      receiptTitle = 'RESERVATION RECEIPT';
    } else if (normalizedType === 'regular') {
      // Determine if this installment is the final one
      const isLastInstallment =
        selectedInstallment &&
        selectedInstallment.id === agreement.installments[agreement.installments.length - 1].id;

      // Check if this payment clears the outstanding balance
      const isFinalPayment = isLastInstallment && outstanding <= 0;

      if (isFinalPayment) {
        receiptPrefix = 'FPR'; // 🔹 Final Payment Receipt
        receiptTitle = 'FULL PAYMENT RECEIPT';
      } else {
        receiptPrefix = 'IPR'; // 🔹 Installment Payment Receipt
        receiptTitle = 'INSTALLMENT PAYMENT RECEIPT';
      }
    }

    // --- Generate Receipt Number ---
    const now = new Date();
    const yyyymm = `${now.getFullYear()}${(now.getMonth() + 1).toString().padStart(2, '0')}`;
    const randomSeq = Math.floor(Math.random() * 99999).toString().padStart(5, '0');
    const receiptNumber = `${receiptPrefix}-${yyyymm}-${randomSeq}`;


    // --- Reservation Valid Till (for APR only) ---
    const reservationValidTill =
      normalizedType === 'advancedpayment' || normalizedType === 'downpayment'
        ? new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000)
        : undefined;

    // --- Installment Financials (for IPR) ---
    const dueAmount = selectedInstallment?.amount || 0;
    const amountPaid = payment.paymentAmount;
    const arrears = dueAmount - amountPaid;

    // --- Construct unified receiptData object ---
    const receiptData = {
      receiptNumber,
      issueDate: new Date(payment.date), // Renamed from paymentDate
      paymentAmount: payment.paymentAmount,
      paymentMethod: payment.paymentMethod,
      receiptTitle: receiptTitle as ReceiptType,
      buyerName: agreement.buyerId.fullName || '',
      buyerNIC: agreement.buyerId.nic || '',
      buyerAddress: agreement.buyerId.address || '',
      siteName: typeof agreement.siteId === 'string' ? agreement.siteId : agreement.siteId.name,
      lotNumbers: agreement.lotIds.map(lot => lot.lotNumber),
      landExtent: agreement.lotIds.reduce((sum, lot) => sum + (lot.size || 0), 0),
      planNo: typeof agreement.siteId === 'string' ? '' : (agreement.siteId.planNumber || ''),
      surveyorName: typeof agreement.siteId === 'string' ? '' : (agreement.siteId.surveyorName || ''),
      totalContractValue: agreement.totalPayment,
      balancePayable: remainingInstallment,
      reservationValidTill,
      nextDueDate: agreement.nextPaymentDate ? new Date(agreement.nextPaymentDate) : undefined,
      preparedBy: payment.createdBy || '',
      approvedBy: payment.approvedBy || '',
      notes: payment.notes,
      totalReceived,
      outstanding,
      eligibilityStatus,
      dueAmount,
      amountPaid,
      arrears,
      reference: payment.reference || payment.referenceNumber || '',
      installmentNumber: selectedInstallment ? agreement.installments.indexOf(selectedInstallment) + 1 : undefined,
      agreementStatus: agreement.status,
      paymentType: normalizedType,
      absolutePaymentType: payment.paymentType,
      mobile: agreement.buyerId.mobile || '',
      totalDiscountAmount,
      propertyTotalValue,
      agreementId: agreement.id,
      referenceNumber: payment.reference || payment.referenceNumber || '',
      createdDate: new Date(payment.createdAt || ''),
    } as const;

    // --- Generate Receipts ---
    try {
      // Unified receipt logic
      if (isFinalPayment) {
        // 🔹 Final Payment → Generate both Final & Installment Receipts
        console.log('Generating FINAL receipt for:', receiptData);
        await downloadRegularReceiptCanvas(receiptData, `final-${receiptData.receiptNumber}`);
        toast.success('Final installment completed. final receipts generated.');
        return;
      }

      if (payment.paymentType === 'installment' || payment.paymentType === 'regular') {
        // 🔹 Regular Installment Payment
        console.log('Generating INSTALLMENT receipt for:', receiptData);
        await downloadInstallmentReceiptCanvas(receiptData, `receipt-${receiptData.receiptNumber}`);
        return;
      }

      if (payment.paymentType === 'downpayment' || payment.paymentType === 'advance' || payment.paymentType === 'advancedpayment') {
        // 🔹 Reservation / Advance Payment
        console.log('Generating RESERVATION receipt for:', receiptData);
        await downloadReceiptAsImageCanvas(receiptData, `receipt-${receiptData.receiptNumber}`);
        return;
      }

      // 🔸 Fallback case
      toast.error('Unknown payment type. Unable to determine receipt type.');

    } catch (error) {
      console.error('Receipt generation error:', error);
      toast.error('Failed to download receipt. Please try again.');
    }
  };

  const handleSubmitPayment = async () => {
    if (!selectedAgreement) return;

    if (paymentType === "installment" && !selectedInstallment) {
      toast.error("Please select an installment to pay");
      return;
    }

    if (!paymentAmount || Number.parseFloat(paymentAmount) <= 0) {
      toast.error("Please enter a valid payment amount");
      return;
    }

    // If cash payment, status is automatically approved
    const paymentStatus: PaymentStatus = paymentMethod === "cash" ? "approved" : "pending";

    try {

      const formData = new FormData()
      formData.append("paymentType", paymentType)
      formData.append("installmentId", selectedInstallment?.id || "")
      formData.append("agreementId", selectedAgreement.id)
      formData.append("paymentMethod", paymentMethod)
      formData.append("paymentAmount", paymentAmount)
      formData.append("date", paymentDate.toISOString())
      formData.append("notes", specialNotes)
      formData.append("type", selectedInstallment?.type || "")
      formData.append("lots", selectedAgreement.lotIds.map(lot => lot._id).join(", "))
      formData.append("installmentValue", selectedInstallment ? selectedInstallment.amount.toString() : "")
      formData.append("createdBy", user?.name || "Unknown User")

      if (uploadedImage) {
        formData.append("file", uploadedImage)
      }

      if (paymentMethod === 'cheque') {
        formData.append('referenceNumber', referenceNumber)
      }



      // Log FormData contents (FormData doesn't show contents in console.log directly)


      const response = await createPayment(formData)

      if (response.data.paymentMethod === "cash") {

        await updatePayment(response.data._id, { status: "approved", approvedBy: user?.name || "Unknown User" })

      }







      // If cash, mark installment as paid immediately
      // if (paymentStatus === "approved" && selectedInstallment) {
      //   const installmentIndex = selectedAgreement.installments.indexOf(selectedInstallment);
      //   if (installmentIndex >= 0) {
      //     const updatedInstallments = selectedAgreement.installments.map((inst, idx) =>
      //       idx === installmentIndex ? { ...inst, paid: true } : inst
      //     );
      //     await updateAgreement(selectedAgreement.id, { installments: updatedInstallments });
      //   }
      // }

      toast.success("Payment recorded successfully");

      // Reset form
      setSelectedAgreement(null);
      setSelectedInstallment(null);
      setPaymentAmount("");
      setSpecialNotes("");
      setUploadedImage(null);
      setCashReference("");
      setShowPaymentForm(false);

      refreshPayments();
      refresh();
    } catch (error: any) {
      toast.error(error?.message || "Failed to record payment");
    }
  };
  // Utility: Build the HTML content for the PDF

  const logo = '/New-Logo.png';
  const backgroundImage = '/backgroundQA.png';

  // Generate HTML for each page
  const generatePaymentHistoryPageHTML = (
    pageNumber: number,
    totalPages: number,
    buyer: any,
    site: any,
    agreement: any,
    payments: any[],
    pageType: 'first' | 'additional'
  ) => {
    const formatCurrency = (amount: number) =>
      `LKR ${amount.toLocaleString('en-LK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    const formatDate = (date: Date | string) =>
      new Date(date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

    // Helper to get site name
    const getSiteName = (siteData: any): string => {
      if (!siteData) return 'N/A';
      if (typeof siteData === 'string') return siteData;
      return siteData.name || 'N/A';
    };

    // Helper to get site location
    const getSiteLocation = (siteData: any): string => {
      if (!siteData || typeof siteData === 'string') return 'N/A';
      return siteData.address || siteData.city || 'N/A';
    };

    const headerHTML = `
    <div class="page-header">
      <img src="${logo}" alt="Sevenseas Logo" class="logo">
      
      <div class="report-header">
        <div class="report-date">${formatDate(new Date())}</div>
        <div class="report-title">PAYMENT HISTORY</div>
        <div class="project-name">${getSiteName(site)}</div>
      </div>
      
      <div class="company-header">
        <div class="company-name">SEVENSEAS RESIDENCE (PVT) LTD</div>
        <div class="company-info">
          No. 387, Ground Floor, Athurugiriya Road,<br>
          Hokandara, Malabe<br>
          Tel: +94 117 65 56 66 | Email: info@sevenseasland.lk<br>
          Web: www.sevenseaslands.lk
        </div>
      </div>
    </div>
  `;

    const footerHTML = `
    <div class="footer">
      <div class="footer-content">
        <span>Sevenseas Residence (Pvt) Ltd</span>
        <span>•</span>
        <span>Hotline: +94 117 65 56 66</span>
        <span>•</span>
        <span>info@sevenseasland.lk</span>
      </div>
      <div class="footer-right">
        Page ${pageNumber} of ${totalPages}
      </div>
    </div>
  `;

    let contentHTML = '';

    if (pageType === 'first') {
      // Calculate totals
      const totalPaid = payments.reduce((sum, p) => sum + p.paymentAmount, 0);
      const totalAmount = agreement?.totalPayment || 0;
      const balance = totalAmount - totalPaid;

      // Split payments for pagination (show first 10 on page 1)
      const firstPagePayments = payments.slice(0, 10);

      contentHTML = `
      <div class="divider"></div>

      <div class="two-column">
        <div class="column">
          <div class="section-header">Customer Information</div>
          <div class="column-content">
            <div class="field-label">Customer Name:</div>
            <div class="field-value">${buyer?.fullName || 'N/A'}</div>
            <div class="field-label">Customer ID:</div>
            <div class="field-value">${buyer?._id ? `#${buyer._id.toString().slice(-8).toUpperCase()}` : 'N/A'}</div>
            <div class="field-label">NIC/Passport:</div>
            <div class="field-value">${buyer?.nic || 'N/A'}</div>
            <div class="field-label">Contact Number:</div>
            <div class="field-value">${buyer?.mobile || 'N/A'}</div>
            <div class="field-label">Email Address:</div>
            <div class="field-value">${buyer?.email || 'N/A'}</div>
          </div>
        </div>

        <div class="column">
          <div class="section-header">Project Information</div>
          <div class="column-content">
            <div class="field-label">Project Name:</div>
            <div class="field-value">${getSiteName(site)}</div>
            <div class="field-label">Location:</div>
            <div class="field-value">${getSiteLocation(site)}</div>
            <div class="field-label">Agreement ID:</div>
            <div class="field-value">${agreement?.id ? `#${agreement.id.toString().slice(-8).toUpperCase()}` : 'N/A'}</div>
            <div class="field-label">Agreement Date:</div>
            <div class="field-value">${agreement?.createdAt ? formatDate(agreement.createdAt) : 'N/A'}</div>
            <div class="field-label">Total Agreement Value:</div>
            <div class="field-value">${formatCurrency(totalAmount)}</div>
          </div>
        </div>
      </div>

      <div class="payment-summary">
        <div class="section-header">Payment Summary</div>
        <table class="summary-table">
          <tr>
            <td>Total Agreement Value</td>
            <td>${formatCurrency(totalAmount)}</td>
          </tr>
          <tr>
            <td>Total Paid to Date</td>
            <td>${formatCurrency(totalPaid)}</td>
          </tr>
          <tr class="highlight-row">
            <td>Outstanding Balance</td>
            <td>${formatCurrency(balance)}</td>
          </tr>
          <tr>
            <td>Number of Payments Made</td>
            <td>${payments.length}</td>
          </tr>
        </table>
      </div>

      <div class="section">
        <div class="section-header-table">Payment Transaction History</div>
        <div class="column-box">
          <table>
            <thead>
              <tr>
                <th style="width: 40px;">#</th>
                <th>Date</th>
                <th>Installment</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Type</th>
                <th>Status</th>
                <th>Reference</th>
              </tr>
            </thead>
            <tbody>
              ${firstPagePayments.map((p, index) => `
                <tr>
                  <td style="text-align: center; font-weight: 600; background-color: #f5f5f5;">${index + 1}</td>
                  <td>${formatDate(p.date)}</td>
                  <td style="text-align: center;">${p.installmentId ? `#${p.installmentId.toString().slice(-6)}` : '-'}</td>
                  <td style="text-align: right;">${formatCurrency(p.paymentAmount)}</td>
                  <td>${p.paymentMethod.replace(/_/g, ' ')}</td>
                  <td>${p.paymentType}</td>
                  <td style="text-align: center;">${p.status || 'Pending'}</td>
                  <td>${p.reference || '-'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
    } else {
      // Additional pages - continue payment list
      const startIndex = 10 + (pageNumber - 2) * 15; // 10 on first page, 15 on subsequent pages
      const pagePayments = payments.slice(startIndex, startIndex + 15);
      const totalPaid = payments.reduce((sum, p) => sum + p.paymentAmount, 0);

      contentHTML = `
      <div class="divider"></div>

      <div class="section">
        <div class="section-header-table">Payment Transaction History (Continued)</div>
        <div class="column-box">
          <table>
            <thead>
              <tr>
                <th style="width: 40px;">#</th>
                <th>Date</th>
                <th>Installment</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Type</th>
                <th>Status</th>
                <th>Reference</th>
              </tr>
            </thead>
            <tbody>
              ${pagePayments.map((p, index) => `
                <tr>
                  <td style="text-align: center; font-weight: 600; background-color: #f5f5f5;">${startIndex + index + 1}</td>
                  <td>${formatDate(p.date)}</td>
                  <td style="text-align: center;">${p.installmentId ? `#${p.installmentId.toString().slice(-6)}` : '-'}</td>
                  <td style="text-align: right;">${formatCurrency(p.paymentAmount)}</td>
                  <td>${p.paymentMethod.replace(/_/g, ' ')}</td>
                  <td>${p.paymentType}</td>
                  <td style="text-align: center;">${p.status || 'Pending'}</td>
                  <td>${p.reference || '-'}</td>
                </tr>
              `).join('')}
              ${pageNumber === totalPages ? `
                <tr class="total-row">
                  <td colspan="3" style="text-align: right; font-weight: 700;">Total Paid:</td>
                  <td style="text-align: right; font-weight: 700;">${formatCurrency(totalPaid)}</td>
                  <td colspan="4"></td>
                </tr>
              ` : ''}
            </tbody>
          </table>
        </div>
      </div>

      ${pageNumber === totalPages ? `
        <div class="notes-box">
          <div class="notes-title">Important Notes:</div>
          <div>• This report is prepared for internal use only and should be kept confidential.</div>
          <div>• All payments are subject to verification and reconciliation.</div>
          <div>• For any discrepancies, please contact our accounts department immediately.</div>
        </div>
      ` : ''}
    `;
    }

    return `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<style>
  @page { size: A4; margin: 0; }
  * { margin:0; padding:0; box-sizing:border-box; }
  body { 
    font-family: 'Poppins', Arial, sans-serif; 
    background: white; 
    line-height: 1.4; 
    color: #000; 
  }
  
  .page {
    width: 210mm;
    height: 297mm;
    margin: 0 auto;
    background-image: url('${backgroundImage}');
    background-size: 102% 102%; 
    background-position: center;
    background-repeat: no-repeat;
    position: relative;
    padding: 20mm 10mm 60mm 10mm;
  }

  .page-header {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 150px;
    z-index: 5;
  }

  .logo {
    position: absolute;
    top: 10px;
    left: 70px;
    width: 120px;
  }

  .company-header {
    position: absolute;
    top: 100px;
    left: 70px;
    z-index: 10;
  }

  .company-name {
    font-size: 11px;
    font-weight: 700;
    color: #000;
  }

  .company-info {
    font-size: 7px;
    color: #333;
    line-height: 1.4;
  }

  .report-header {
    position: absolute;
    top: 75px;
    right: 70px;
    text-align: right;
    z-index: 10;
  }

  .report-number {
    font-size: 9px;
    color: #555;
  }

  .report-date {
    padding-top : 20px;
    font-size: 12px;
    font-weight: 600;
    color: #444;
  }

  .report-title {
    font-size: 16px;
    font-weight: 800;
    color: black;
  }

  .project-name {
    font-size: 14px;
    font-weight: 600;
    color: #000;
  }

  .content-area {
    position: relative;
    margin-top: 100px;
    padding: 0 30px;
    z-index: 10;
  }

  .divider {
    width: 100%;
    height: 1px;
    background: #c0c0c0;
    margin: 8px 0;
  }

  .two-column {
    display: flex;
    gap: 10px;
    margin-bottom: 10px;
  }

  .column {
    flex: 1;
    background: white;
    border: 1px solid #c0c0c0;
    border-radius: 8px;
    overflow: hidden;
  }

  .section {
    margin-bottom: 10px;
  }

  .section-header {
    background: #d4a843;
    color: white;
    padding-top: 6px;
    padding-bottom: 16px;
    padding-left: 12px;
    border-radius: 6px 6px 6px 6px;
    font-size: 12px;
    font-weight: 600;
    line-height: 1.3;
  }

  .section-header-table {
    color: black;
    padding-top: 6px;
    padding-bottom: 16px;
    padding-left: 12px;
    border: 1px solid #d4a843;
    border-radius: 6px 6px 6px 6px;
    font-size: 12px;
    font-weight: 600;
    line-height: 1.3;
    margin-bottom: 6px;
  }

  .column-content {
    padding: 8px 12px;
  }

  .field-label {
    font-size: 8px;
    color: #333;
    margin-bottom: 3px;
    font-weight: 400;
  }

  .field-value {
    font-size: 9px;
    color: #000;
    font-weight: 700;
    margin-bottom: 6px;
  }

  .column-box {
    background: white;
    border: 1px solid #c0c0c0;
    border-radius: 8px;
    overflow: hidden;
  }

  .payment-summary {
    background: white;
    border: 1px solid #c0c0c0;
    border-radius: 8px;
    overflow: hidden;
    margin-bottom: 10px;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    background: white;
  }

  th {
    background: #d4a843;
    color: white;
    padding-top: 6px;
    padding-bottom: 16px;
    padding-left: 10px;
    font-size: 11px;
    font-weight: 600;
    text-align: left;
    border-bottom: 1px solid #c0c0c0;
    border-right: 1px solid #ffffff;
  }

  th:last-child {
    border-right: none;
  }

  td {
    padding-top: 6px;
    padding-bottom: 16px;
    padding-left: 10px;
    padding-right: 10px;
    border-bottom: 1px solid #c0c0c0;
    border-right: 1px solid #e0e0e0;
    font-size: 10px;
    color: #333;
    font-weight: 400;
  }

  tr:last-child td {
    border-bottom: none;
  }

  td:last-child {
    border-right: none;
  }

  .summary-table td:first-child {
    font-weight: 600;
    color: #000;
    width: 60%;
    border-right: 1px solid #c0c0c0;
  }

  .summary-table td:last-child {
    text-align: right;
    color: #000;
    font-weight: 400;
  }

  .highlight-row {
    background: #fff3cd;
  }

  .highlight-row td {
    font-weight: 700 !important;
  }

  .total-row {
    background: #fff3cd;
  }

  .total-row td {
    font-weight: 700;
  }

  .notes-box {
    background: #f9fafb;
    border: 1px solid #c0c0c0;
    border-radius: 6px;
    padding: 10px 12px;
    font-size: 8px;
    color: #333;
    line-height: 1.6;
    margin-top: 15px;
  }

  .notes-title {
    font-weight: 600;
    color: #000;
    margin-bottom: 6px;
    font-size: 9px;
  }

  .notes-box div {
    margin-bottom: 3px;
  }

  .footer {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    width: 100%;
    height: 50px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 30px;
    z-index: 1000;
  }

  .footer-content {
    display: flex;
    gap: 8px;
    color: white;
    font-size: 7.5px;
  }

  .footer-right {
    padding: 8px 10px;
    font-size: 7px;
    color: white;
  }
</style>
</head>
<body>
<div class="page">
  ${headerHTML}
  <div class="content-area">
    ${contentHTML}
  </div>
  ${footerHTML}
</div>
</body>
</html>
  `;
  };

  const downloadPaymentHistoryPDF = async () => {
    if (!selectedAgreementHistory) return;

    toast("Preparing payment history PDF...");

    try {
      const paymentsForAgreement = payments.filter(
        (p) =>
          p.agreementId === selectedAgreementHistory.id ||
          p.installmentId === selectedAgreementHistory.id
      );

      const buyer = selectedAgreementHistory.buyerId;
      const site = selectedAgreementHistory.siteId;

      // Calculate number of pages needed
      // Page 1: 10 payments, subsequent pages: 15 payments each
      const totalPayments = paymentsForAgreement.length;
      const totalPages = totalPayments <= 10 ? 1 : Math.ceil((totalPayments - 10) / 15) + 1;

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const a4Width = 210;
      const a4Height = 297;

      // Generate all pages
      for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
        const pageType = pageNum === 1 ? 'first' : 'additional';

        const container = document.createElement('div');
        container.style.position = 'absolute';
        container.style.left = '-9999px';
        container.style.width = '210mm';
        container.innerHTML = generatePaymentHistoryPageHTML(
          pageNum,
          totalPages,
          buyer,
          site,
          selectedAgreementHistory,
          paymentsForAgreement,
          pageType
        );
        document.body.appendChild(container);

        await new Promise(resolve => setTimeout(resolve, 500));

        const canvas = await html2canvas(container, {
          scale: 2,
          useCORS: true,
          backgroundColor: '#ffffff',
          logging: false,
        } as any);

        document.body.removeChild(container);

        const imageData = canvas.toDataURL('image/png', 0.95);

        if (pageNum > 1) {
          pdf.addPage();
        }

        pdf.addImage(imageData, 'PNG', 0, 0, a4Width, a4Height);
      }

      const filename = `Payment_History_${selectedAgreementHistory.id.slice(-8).toUpperCase()}_${buyer?.fullName?.replace(/[^a-zA-Z0-9]/g, "_") || "Unknown"}.pdf`;
      pdf.save(filename);

      toast.success('Payment history downloaded successfully');
    } catch (error) {
      console.error('PDF generation error:', error);
      toast.error('Failed to generate PDF. Please try again.');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading agreements...</p>
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Card className="w-full max-w-md">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
            <h2 className="text-xl font-semibold mb-2">Failed to Load</h2>
            <p className="text-muted-foreground text-center mb-6">Failed to load agreements. Please try again.</p>
            <Button onClick={refresh} className="w-full">
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading...</p>
        </div>
      </div>
    }>
      <div className="flex h-screen overflow-hidden bg-background">
        <div className="flex flex-1 flex-col overflow-hidden">
          <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur-sm">
            <div className="flex h-16 items-center justify-between px-6">
              <div className="flex items-center gap-4">
                {/* <div className="flex items-center">
                <h1 className="text-xl font-semibold">Payment Management</h1>
              </div> */}
              </div>
              <div className="flex items-center gap-4">
                <div className="relative w-full max-w-[280px]">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="search"
                    placeholder="Search agreements..."
                    className="w-full pl-9"
                    value={searchTerm}
                    onChange={(e) => handleSearchChange(e.target.value)}
                  />
                </div>
                <Link href="/agreements">
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    New Payment
                  </Button>
                </Link>
              </div>
            </div>
          </header>

          <main className="flex-1 overflow-y-auto">
            <div className="container py-8">
              <div className="mb-8">
                <h2 className="text-3xl font-bold tracking-tight mb-2">Payments</h2>
                <p className="text-muted-foreground text-lg">Record and manage customer payments with ease</p>
              </div>

              <Tabs defaultValue="make-payment" className="space-y-8">
                <TabsList className="grid w-full grid-cols-2 lg:grid-cols-5 gap-2 p-2 h-auto">
                  <TabsTrigger value="make-payment" className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3 py-3 px-3 sm:px-4 min-h-[60px] sm:min-h-[48px]">
                    <CreditCard className="h-4 w-4" />
                    <span className="font-medium text-center sm:text-left">Make Payment</span>
                  </TabsTrigger>
                  <TabsTrigger value="payment-history" className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3 py-3 px-3 sm:px-4 min-h-[60px] sm:min-h-[48px]">
                    <History className="h-4 w-4" />
                    <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2">
                      <span className="font-medium text-center sm:text-left">Payment History</span>
                    </div>
                  </TabsTrigger>
                  <TabsTrigger value="pending-requests" className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3 py-3 px-3 sm:px-4 min-h-[60px] sm:min-h-[48px]">
                    <Clock className="h-4 w-4" />
                    <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2">
                      <span className="font-medium text-center sm:text-left">Pending Requests</span>
                      {!isLoadingPayments && (
                        <Badge variant="secondary" className="text-xs">
                          {payments.filter(p => (p.status || "pending") === "pending").length}
                        </Badge>
                      )}
                    </div>
                  </TabsTrigger>
                  <TabsTrigger value="approved-payments" className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3 py-3 px-3 sm:px-4 min-h-[60px] sm:min-h-[48px]">
                    <CheckCircle2 className="h-4 w-4" />
                    <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2">
                      <span className="font-medium text-center sm:text-left">Approved Payments</span>
                      {!isLoadingPayments && (
                        <Badge variant="secondary" className="text-xs">
                          {payments.filter(p => p.status === "approved").length}
                        </Badge>
                      )}
                    </div>
                  </TabsTrigger>
                  <TabsTrigger value="rejected-payments" className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3 py-3 px-3 sm:px-4 min-h-[60px] sm:min-h-[48px]">
                    <AlertCircle className="h-4 w-4" />
                    <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2">
                      <span className="font-medium text-center sm:text-left">Rejected Payments</span>
                      {!isLoadingPayments && (
                        <Badge variant="secondary" className="text-xs">
                          {payments.filter(p => p.status === "rejected").length}
                        </Badge>
                      )}
                    </div>
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="make-payment" className="space-y-8">
                  <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                    <div className="lg:col-span-2 space-y-6">
                      <Card>
                        <CardHeader className="pb-4">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-lg font-semibold">Select Agreement</CardTitle>
                            <Badge variant="outline" className="text-xs">
                              {filteredAndSortedAgreements.length} found
                            </Badge>
                          </div>

                          <div className="space-y-3 pt-2">
                            <div className="flex gap-2">
                              <Select value={statusFilter} onValueChange={setStatusFilter}>
                                <SelectTrigger className="h-9 text-xs">
                                  <Filter className="h-3 w-3 mr-1" />
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="all">All Status</SelectItem>
                                  <SelectItem value="signed">Signed</SelectItem>
                                  <SelectItem value="completed">Completed</SelectItem>
                                  <SelectItem value="reserved">Reserved</SelectItem>
                                  <SelectItem value="pending">Pending</SelectItem>
                                </SelectContent>
                              </Select>

                              <Select value={sortBy} onValueChange={handleSortChange}>
                                <SelectTrigger className="h-9 text-xs">
                                  <ArrowUpDown className="h-3 w-3 mr-1" />
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="createdAt">Latest Created</SelectItem>
                                  <SelectItem value="pending">Pending Payments</SelectItem>
                                  <SelectItem value="name">Customer Name</SelectItem>
                                  <SelectItem value="site">Site Name</SelectItem>
                                  <SelectItem value="status">Status</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="pt-4">
                          <div className="space-y-3 max-h-[calc(100vh-400px)] overflow-y-auto p-2">
                            {paginatedAgreements.map((agreement) => (
                              <AgreementCard
                                key={agreement.id}
                                agreement={agreement}
                                onSelect={() => handleAgreementSelect(agreement)}
                                isSelected={selectedAgreement?.id === agreement.id}
                              />
                            ))}

                            {paginatedAgreements.length === 0 && !isLoading && (
                              <div className="text-center py-12 text-muted-foreground">
                                <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                                  <User className="h-8 w-8" />
                                </div>
                                <p className="text-sm font-medium">No agreements found</p>
                                <p className="text-xs">Try adjusting your search or filters</p>
                              </div>
                            )}
                          </div>

                          {totalPages > 1 && (
                            <div className="flex items-center justify-between pt-4 border-t">
                              <p className="text-xs text-muted-foreground font-medium">
                                Page {currentPage} of {totalPages}
                              </p>
                              <div className="flex gap-1">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="h-8 w-8 p-0 bg-transparent"
                                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                                  disabled={currentPage === 1}
                                >
                                  <ChevronLeft className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="h-8 w-8 p-0 bg-transparent"
                                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                                  disabled={currentPage === totalPages}
                                >
                                  <ChevronRight className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    </div>
                    <RoleGuard requiredPermission={[
                      { module: "main_navigation", submodule: "Payments", action: "view" }
                    ]}
                    >
                      <div className="lg:col-span-3 space-y-6">
                        {selectedAgreement && (
                          <Card>
                            <CardHeader>
                              <CardTitle className="text-xl font-semibold">Payment Details</CardTitle>
                              <p className="text-sm text-muted-foreground">
                                Configure payment information for {selectedAgreement.buyerId.fullName}
                              </p>
                            </CardHeader>
                            <CardContent className="space-y-6 p-6">
                              <div className="space-y-2">
                                <Label className="text-sm font-medium">Payment Type</Label>
                                <Select
                                  value={paymentType}
                                  onValueChange={(value: PaymentType) => handlePaymentTypeChange(value)}
                                >
                                  <SelectTrigger>
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="installment">Installment Payment</SelectItem>
                                    <SelectItem value="downpayment">Down Payment</SelectItem>
                                    <SelectItem value="advance">Advance Payment</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>

                              {paymentType === "installment" && (
                                <InstallmentSelector
                                  agreement={selectedAgreement}
                                  selectedInstallment={selectedInstallment}
                                  onSelect={handleInstallmentSelect}
                                />
                              )}

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                  <Label className="text-sm font-medium">Payment Method</Label>
                                  <Select
                                    value={paymentMethod}
                                    onValueChange={(value: PaymentMethod) => setPaymentMethod(value)}
                                  >
                                    <SelectTrigger>
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="cash">
                                        <div className="flex items-center gap-2">
                                          <Banknote className="h-4 w-4" />
                                          Cash
                                        </div>
                                      </SelectItem>
                                      <SelectItem value="cheque">
                                        <div className="flex items-center gap-2">
                                          <FileText className="h-4 w-4" />
                                          Cheque
                                        </div>
                                      </SelectItem>
                                      <SelectItem value="online_transfer">
                                        <div className="flex items-center gap-2">
                                          <CreditCard className="h-4 w-4" />
                                          Online Transfer
                                        </div>
                                      </SelectItem>
                                      <SelectItem value="cash_deposit">
                                        <div className="flex items-center gap-2">
                                          <Building2 className="h-4 w-4" />
                                          Cash Deposit
                                        </div>
                                      </SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                                {paymentMethod === "cash" && (
                                  <div className="space-y-2">
                                    <Label className="text-sm font-medium">Cash Reference</Label>
                                    <Input
                                      type="text"
                                      placeholder="Enter cash reference"
                                      value={cashReference}
                                      onChange={(e) => setCashReference(e.target.value)}
                                    />
                                  </div>
                                )}
                                <div className="space-y-2">
                                  <Label className="text-sm font-medium">Payment Amount (LKR)</Label>
                                  <Input
                                    type="text"
                                    placeholder="Enter amount"
                                    value={paymentAmount ? Number(paymentAmount).toLocaleString() : ""}
                                    onChange={(e) => {
                                      // Remove commas and non-numeric characters except decimal point
                                      const rawValue = e.target.value.replace(/,/g, '').replace(/[^0-9.]/g, '')
                                      setPaymentAmount(rawValue)
                                    }}
                                    className="text-lg font-semibold"
                                  />
                                </div>
                              </div>

                              {paymentMethod === 'cheque' && (
                                <div className="space-y-2">
                                  <Label className="text-sm font-medium">Reference Number</Label>
                                  <Input
                                    type="text"
                                    placeholder="Enter cheque reference number"
                                    value={referenceNumber}
                                    onChange={(e) => setReferenceNumber(e.target.value)}
                                  />
                                </div>
                              )}

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                  <Label className="text-sm font-medium">Payment Date</Label>
                                  <Popover>
                                    <PopoverTrigger asChild>
                                      <Button
                                        variant="outline"
                                        className={cn(
                                          "w-full justify-start text-left font-normal",
                                          !paymentDate && "text-muted-foreground",
                                        )}
                                      >
                                        <CalendarIcon className="mr-2 h-4 w-4" />
                                        {paymentDate ? format(paymentDate, "PPP") : "Select date"}
                                      </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0" align="start">
                                      <Calendar
                                        mode="single"
                                        selected={paymentDate}
                                        onSelect={(date) => {
                                          if (date && date instanceof Date) {
                                            setPaymentDate(date)
                                          }
                                        }}
                                      />
                                    </PopoverContent>
                                  </Popover>
                                </div>

                                <div className="space-y-2">
                                  <Label className="text-sm font-medium">Upload Receipt (Optional)</Label>
                                  <div className="flex items-center gap-2">
                                    <Input
                                      type="file"
                                      accept="image/*"
                                      onChange={handleImageUpload}
                                      className="hidden"
                                      id="image-upload"
                                    />
                                    <Label
                                      htmlFor="image-upload"
                                      className="flex items-center gap-2 px-4 py-2 border rounded-md cursor-pointer hover:bg-muted/50 transition-colors flex-1"
                                    >
                                      <Upload className="h-4 w-4" />
                                      <span className="text-sm font-medium">Choose Image</span>
                                    </Label>
                                  </div>
                                  {uploadedImage && (
                                    <p className="text-sm text-muted-foreground bg-muted/30 p-2 rounded border">
                                      📎 {uploadedImage.name}
                                    </p>
                                  )}
                                </div>
                              </div>

                              <div className="space-y-2">
                                <Label className="text-sm font-medium">Special Notes</Label>
                                <Textarea
                                  placeholder="Add any special notes about this payment..."
                                  value={specialNotes}
                                  onChange={(e) => setSpecialNotes(e.target.value)}
                                  rows={3}
                                />
                              </div>
                              <RoleGuard requiredPermission={[
                                { module: "main_navigation", submodule: "Payments", action: "update" }
                              ]}
                              >
                                <Button
                                  onClick={handleSubmitPayment}
                                  className="w-full font-semibold py-3"
                                  disabled={
                                    !paymentAmount ||
                                    (paymentType === "installment" && !selectedInstallment) ||
                                    isCreatingPayment
                                  }
                                >
                                  {isCreatingPayment ? (
                                    <>
                                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
                                      Recording Payment...
                                    </>
                                  ) : (
                                    <>
                                      <CreditCard className="mr-2 h-4 w-4" />
                                      Record Payment
                                    </>
                                  )}
                                </Button>
                              </RoleGuard>
                            </CardContent>
                          </Card>
                        )}

                        {!selectedAgreement && (
                          <Card>
                            <CardContent className="flex items-center justify-center py-16">
                              <div className="text-center text-muted-foreground">
                                <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-6">
                                  <CreditCard className="h-10 w-10" />
                                </div>
                                <h3 className="text-lg font-semibold mb-2">Select an Agreement</h3>
                                <p>Choose an agreement from the left panel to record a payment</p>
                              </div>
                            </CardContent>
                          </Card>
                        )}
                      </div>
                    </RoleGuard>
                  </div>
                </TabsContent>

                <TabsContent value="pending-requests" className="space-y-6">
                  <Card>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div>
                          <CardTitle className="text-xl font-semibold">Pending Payment Requests</CardTitle>
                          <p className="text-sm text-muted-foreground mt-1">Review and approve pending payment requests</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Select value={pendingAgreementFilter} onValueChange={setPendingAgreementFilter}>
                            <SelectTrigger className="h-9 text-xs w-[220px]">
                              <Filter className="h-3 w-3 mr-1" />
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">All Agreements</SelectItem>
                              {pendingAgreementOptions.length > 0 ? (
                                pendingAgreementOptions.map((a) => (
                                  <SelectItem key={a.id} value={a.id}>{agreementLabel(a)}</SelectItem>
                                ))
                              ) : (
                                <SelectItem value="none" disabled>No agreements with pending payments</SelectItem>
                              )}
                            </SelectContent>
                          </Select>

                          <Button variant="outline" onClick={refreshPayments}>
                            <Clock className="h-4 w-4 mr-2" />
                            Refresh
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="p-6">
                      {isLoadingPayments ? (
                        <div className="flex items-center justify-center py-16">
                          <div className="text-center">
                            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary mx-auto mb-4"></div>
                            <p className="text-muted-foreground font-medium">Loading pending requests...</p>
                          </div>
                        </div>
                      ) : (() => {
                        const pendingPayments = payments.filter(p =>
                          (p.status || "pending") === "pending" &&
                          (pendingAgreementFilter === "all" || p.agreementId === pendingAgreementFilter || p.installmentId === pendingAgreementFilter)
                        )
                        const totalPages = Math.ceil(pendingPayments.length / paymentsPerPage)
                        const startIndex = (pendingCurrentPage - 1) * paymentsPerPage
                        const endIndex = startIndex + paymentsPerPage
                        const paginatedPayments = pendingPayments.slice(startIndex, endIndex)

                        return paginatedPayments.length > 0 ? (
                          <>
                            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2">
                              {paginatedPayments.map((payment) => (
                                <PaymentHistoryCard
                                  key={payment._id}
                                  payment={payment}
                                  onUpdateStatus={handlePaymentAction}
                                />
                              ))}
                            </div>

                            {/* Pagination */}
                            {totalPages > 1 && (
                              <div className="mt-6 space-y-4">
                                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                                  <p className="text-sm text-muted-foreground">
                                    Showing {startIndex + 1} to {Math.min(endIndex, pendingPayments.length)} of{" "}
                                    {pendingPayments.length} pending requests
                                  </p>
                                  <Pagination
                                    currentPage={pendingCurrentPage}
                                    totalPages={totalPages}
                                    onPageChange={setPendingCurrentPage}
                                  />
                                </div>
                              </div>
                            )}
                          </>
                        ) : (
                          <div className="text-center py-16 text-muted-foreground">
                            <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-6">
                              <Clock className="h-10 w-10" />
                            </div>
                            <h3 className="text-lg font-semibold mb-2">No Pending Requests</h3>
                            <p>All payment requests have been processed</p>
                          </div>
                        )
                      })()}
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="approved-payments" className="space-y-6">
                  <Card>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div>
                          <CardTitle className="text-xl font-semibold">Approved Payments</CardTitle>
                          <p className="text-sm text-muted-foreground mt-1">View all approved and processed payments</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Select value={approvedAgreementFilter} onValueChange={setApprovedAgreementFilter}>
                            <SelectTrigger className="h-9 text-xs w-[220px]">
                              <Filter className="h-3 w-3 mr-1" />
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">All Agreements</SelectItem>
                              {approvedAgreementOptions.length > 0 ? (
                                approvedAgreementOptions.map((a) => (
                                  <SelectItem key={a.id} value={a.id}>{agreementLabel(a)}</SelectItem>
                                ))
                              ) : (
                                <SelectItem value="none" disabled>No agreements with approved payments</SelectItem>
                              )}
                            </SelectContent>
                          </Select>

                          <Button variant="outline" onClick={refreshPayments}>
                            <CheckCircle2 className="h-4 w-4 mr-2" />
                            Refresh
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="p-6">
                      {isLoadingPayments ? (
                        <div className="flex items-center justify-center py-16">
                          <div className="text-center">
                            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary mx-auto mb-4"></div>
                            <p className="text-muted-foreground font-medium">Loading approved payments...</p>
                          </div>
                        </div>
                      ) : (() => {
                        const approvedPayments = payments.filter(p =>
                          p.status === "approved" &&
                          (approvedAgreementFilter === "all" || p.agreementId === approvedAgreementFilter || p.installmentId === approvedAgreementFilter)
                        )

                        // Sort approved payments by last updated (updatedAt) desc — fallback to payment.date
                        const sortedApproved = [...approvedPayments].sort((a, b) => {
                          const aTime = new Date(a.updatedAt || a.date || 0).getTime()
                          const bTime = new Date(b.updatedAt || b.date || 0).getTime()
                          return bTime - aTime
                        })

                        const totalPages = Math.ceil(sortedApproved.length / paymentsPerPage)
                        const startIndex = (approvedCurrentPage - 1) * paymentsPerPage
                        const endIndex = startIndex + paymentsPerPage
                        const paginatedPayments = sortedApproved.slice(startIndex, endIndex)

                        return paginatedPayments.length > 0 ? (
                          <>
                            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2">
                              {paginatedPayments.map((payment) => (
                                <PaymentHistoryCard
                                  key={payment._id}
                                  payment={payment}
                                  onDownloadReceipt={(p) => {
                                    const agreement = agreements.find(a => a.id === p.agreementId)
                                    if (agreement) generateReceiptFromPayment(p, agreement)
                                    else toast.error("Agreement not found for this payment")
                                  }}
                                />
                              ))}
                            </div>

                            {/* Pagination */}
                            {totalPages > 1 && (
                              <div className="mt-6 space-y-4">
                                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                                  <p className="text-sm text-muted-foreground">
                                    Showing {startIndex + 1} to {Math.min(endIndex, approvedPayments.length)} of{" "}
                                    {approvedPayments.length} approved payments
                                  </p>
                                  <Pagination
                                    currentPage={approvedCurrentPage}
                                    totalPages={totalPages}
                                    onPageChange={setApprovedCurrentPage}
                                  />
                                </div>
                              </div>
                            )}
                          </>
                        ) : (
                          <div className="text-center py-16 text-muted-foreground">
                            <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-6">
                              <CheckCircle2 className="h-10 w-10" />
                            </div>
                            <h3 className="text-lg font-semibold mb-2">No Approved Payments</h3>
                            <p>Approved payments will appear here</p>
                          </div>
                        )
                      })()}
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="rejected-payments" className="space-y-6">
                  <Card>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div>
                          <CardTitle className="text-xl font-semibold">Rejected Payments</CardTitle>
                          <p className="text-sm text-muted-foreground mt-1">View all rejected payment requests</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Select value={rejectedAgreementFilter} onValueChange={setRejectedAgreementFilter}>
                            <SelectTrigger className="h-9 text-xs w-[220px]">
                              <Filter className="h-3 w-3 mr-1" />
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="all">All Agreements</SelectItem>
                              {rejectedAgreementOptions.length > 0 ? (
                                rejectedAgreementOptions.map((a) => (
                                  <SelectItem key={a.id} value={a.id}>{agreementLabel(a)}</SelectItem>
                                ))
                              ) : (
                                <SelectItem value="none" disabled>No agreements with rejected payments</SelectItem>
                              )}
                            </SelectContent>
                          </Select>

                          <Button variant="outline" onClick={refreshPayments}>
                            <AlertCircle className="h-4 w-4 mr-2" />
                            Refresh
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="p-6">
                      {isLoadingPayments ? (
                        <div className="flex items-center justify-center py-16">
                          <div className="text-center">
                            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary mx-auto mb-4"></div>
                            <p className="text-muted-foreground font-medium">Loading rejected payments...</p>
                          </div>
                        </div>
                      ) : (() => {
                        const rejectedPayments = payments.filter(p =>
                          p.status === "rejected" &&
                          (rejectedAgreementFilter === "all" || p.agreementId === rejectedAgreementFilter || p.installmentId === rejectedAgreementFilter)
                        )

                        // Sort rejected payments by last updated (updatedAt) desc — fallback to payment.date
                        const sortedRejected = [...rejectedPayments].sort((a, b) => {
                          const aTime = new Date(a.updatedAt || a.date || 0).getTime()
                          const bTime = new Date(b.updatedAt || b.date || 0).getTime()
                          return bTime - aTime
                        })

                        const totalPages = Math.ceil(sortedRejected.length / paymentsPerPage)
                        const startIndex = (rejectedCurrentPage - 1) * paymentsPerPage
                        const endIndex = startIndex + paymentsPerPage
                        const paginatedPayments = sortedRejected.slice(startIndex, endIndex)

                        return paginatedPayments.length > 0 ? (
                          <>
                            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2">
                              {paginatedPayments.map((payment) => (
                                <PaymentHistoryCard
                                  key={payment._id}
                                  payment={payment}
                                />
                              ))}
                            </div>

                            {/* Pagination */}
                            {totalPages > 1 && (
                              <div className="mt-6 space-y-4">
                                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                                  <p className="text-sm text-muted-foreground">
                                    Showing {startIndex + 1} to {Math.min(endIndex, rejectedPayments.length)} of{" "}
                                    {rejectedPayments.length} rejected payments
                                  </p>
                                  <Pagination
                                    currentPage={rejectedCurrentPage}
                                    totalPages={totalPages}
                                    onPageChange={setRejectedCurrentPage}
                                  />
                                </div>
                              </div>
                            )}
                          </>
                        ) : (
                          <div className="text-center py-16 text-muted-foreground">
                            <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-6">
                              <AlertCircle className="h-10 w-10" />
                            </div>
                            <h3 className="text-lg font-semibold mb-2">No Rejected Payments</h3>
                            <p>Rejected payments will appear here</p>
                          </div>
                        )
                      })()}
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="payment-history" className="space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                    <div className="lg:col-span-2 space-y-6">
                      <Card>
                        <CardHeader className="pb-4">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-lg font-semibold">Select Agreement</CardTitle>
                            <Badge variant="outline" className="text-xs">
                              {filteredAndSortedAgreements.length} found
                            </Badge>
                          </div>

                          <div className="space-y-3 pt-2">
                            <div className="flex gap-2">
                              <Select value={statusFilter} onValueChange={setStatusFilter}>
                                <SelectTrigger className="h-9 text-xs">
                                  <Filter className="h-3 w-3 mr-1" />
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="all">All Status</SelectItem>
                                  <SelectItem value="signed">Signed</SelectItem>
                                  <SelectItem value="completed">Completed</SelectItem>
                                  <SelectItem value="reserved">Reserved</SelectItem>
                                  <SelectItem value="pending">Pending</SelectItem>
                                </SelectContent>
                              </Select>

                              <Select value={sortBy} onValueChange={handleSortChange}>
                                <SelectTrigger className="h-9 text-xs">
                                  <ArrowUpDown className="h-3 w-3 mr-1" />
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="createdAt">Latest Created</SelectItem>
                                  <SelectItem value="pending">Pending Payments</SelectItem>
                                  <SelectItem value="name">Customer Name</SelectItem>
                                  <SelectItem value="site">Site Name</SelectItem>
                                  <SelectItem value="status">Status</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="pt-4">
                          <div className="space-y-3 max-h-[calc(100vh-400px)] overflow-y-auto p-2">
                            {paginatedAgreements.map((agreement) => (
                              <AgreementCard
                                key={agreement.id}
                                agreement={agreement}
                                onSelect={() => handleAgreementSelectForHistory(agreement)}
                                isSelected={selectedAgreementHistory?.id === agreement.id}
                              />
                            ))}

                            {paginatedAgreements.length === 0 && !isLoading && (
                              <div className="text-center py-12 text-muted-foreground">
                                <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                                  <User className="h-8 w-8" />
                                </div>
                                <p className="text-sm font-medium">No agreements found</p>
                                <p className="text-xs">Try adjusting your search or filters</p>
                              </div>
                            )}
                          </div>

                          {totalPages > 1 && (
                            <div className="flex items-center justify-between pt-4 border-t">
                              <p className="text-xs text-muted-foreground font-medium">
                                Page {currentPage} of {totalPages}
                              </p>
                              <div className="flex gap-1">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="h-8 w-8 p-0 bg-transparent"
                                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                                  disabled={currentPage === 1}
                                >
                                  <ChevronLeft className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="h-8 w-8 p-0 bg-transparent"
                                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                                  disabled={currentPage === totalPages}
                                >
                                  <ChevronRight className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    </div>

                    <div className="lg:col-span-3 space-y-6">
                      {selectedAgreementHistory ? (
                        <Card>
                          <CardHeader>
                            <div className="flex items-center justify-between">
                              <div>
                                <CardTitle className="text-xl font-semibold">Payment History</CardTitle>
                                <p className="text-sm text-muted-foreground mt-1">History for {selectedAgreementHistory.buyerId.fullName} — {getSiteName(selectedAgreementHistory.siteId)}</p>
                              </div>
                              <div className="flex items-center gap-2">
                                <Button
                                  variant="outline"
                                  onClick={downloadPaymentHistoryPDF}
                                  className="mb-4"
                                >
                                  <Download className="h-4 w-4 mr-2" />
                                  Download PDF
                                </Button>
                                <Button variant="outline" onClick={refreshPayments}>
                                  <History className="h-4 w-4 mr-2" />
                                  Refresh
                                </Button>
                              </div>
                            </div>
                          </CardHeader>
                          <CardContent className="p-6">
                            {isLoadingPayments ? (
                              <div className="flex items-center justify-center py-16">
                                <div className="text-center">
                                  <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary mx-auto mb-4"></div>
                                  <p className="text-muted-foreground font-medium">Loading payments...</p>
                                </div>
                              </div>
                            ) : (() => {
                              const paymentsForAgreement = payments.filter(p => (p.agreementId === selectedAgreementHistory.id || p.installmentId === selectedAgreementHistory.id))
                              if (paymentsForAgreement.length === 0) {
                                return (
                                  <div className="text-center py-16 text-muted-foreground">
                                    <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-6">
                                      <History className="h-10 w-10" />
                                    </div>
                                    <h3 className="text-lg font-semibold mb-2">No Payments Found</h3>
                                    <p>There are no payments for the selected agreement.</p>
                                  </div>
                                )
                              }

                              const sorted = [...paymentsForAgreement].sort((a, b) => {
                                const dir = historySortOrder === "asc" ? 1 : -1
                                switch (historySortBy) {
                                  case "date":
                                    return dir * (new Date(a.date).getTime() - new Date(b.date).getTime())
                                  case "installment": {
                                    const ai = selectedAgreementHistory.installments.find(inst => inst.id === a.installmentId || inst.id === a.installmentId)
                                    const bi = selectedAgreementHistory.installments.find(inst => inst.id === b.installmentId || inst.id === b.installmentId)
                                    const av = ai ? ai.amount : 0
                                    const bv = bi ? bi.amount : 0
                                    return dir * (av - bv)
                                  }
                                  case "amount":
                                    return dir * (a.paymentAmount - b.paymentAmount)
                                  case "method":
                                    return dir * a.paymentMethod.localeCompare(b.paymentMethod)
                                  case "type":
                                    return dir * (a.paymentType || "").localeCompare(b.paymentType || "")
                                  case "status":
                                    return dir * (a.status || "").localeCompare(b.status || "")
                                  case "agreement":
                                    return dir * (String(a.agreementId || selectedAgreementHistory.id).localeCompare(String(b.agreementId || selectedAgreementHistory.id)))
                                  default:
                                    return dir * (new Date(a.date).getTime() - new Date(b.date).getTime())
                                }
                              })

                              const totalHistoryPages = Math.max(1, Math.ceil(sorted.length / paymentsPerPage))
                              const historyStart = (historyCurrentPage - 1) * paymentsPerPage
                              const historyEnd = historyStart + paymentsPerPage
                              const paginatedHistory = sorted.slice(historyStart, historyEnd)

                              return (
                                <>
                                  <div className="overflow-x-auto">
                                    <div className="min-w-max border rounded">
                                      {/* Header */}
                                      <div className="grid grid-cols-12 gap-2 p-3 bg-muted/20 text-sm font-medium">
                                        <div className="col-span-2 min-w-[160px]"><SortButton field="date" label="Date" /></div>
                                        <div className="col-span-2 min-w-[140px]"><SortButton field="installment" label="Installment Value" /></div>
                                        <div className="col-span-2 min-w-[140px]"><SortButton field="amount" label="Payment Amount" /></div>
                                        <div className="col-span-2 min-w-[140px]"><SortButton field="method" label="Method" /></div>
                                        <div className="col-span-1 min-w-[120px]"><SortButton field="type" label="Type" /></div>
                                        <div className="col-span-1 min-w-[120px]"><SortButton field="status" label="Status" /></div>
                                        <div className="col-span-1 min-w-[120px]"><SortButton field="agreement" label="Agreement ID" /></div>
                                        <div className="col-span-1 min-w-[120px] text-right">Actions</div>
                                      </div>

                                      {paginatedHistory.map((payment) => {
                                        const installment = selectedAgreementHistory.installments.find(inst => inst.id === payment.installmentId || inst.id === payment.installmentId)
                                        const installmentValue = installment ? installment.amount : null

                                        return (
                                          <div key={payment._id} className="grid grid-cols-12 gap-2 items-center p-3 border-t text-sm">
                                            <div className="col-span-2 min-w-[160px]">{format(new Date(payment.date), "MMM d, yyyy hh:mm a")}</div>
                                            <div className="col-span-2 min-w-[140px]">{installmentValue ? `LKR ${installmentValue.toLocaleString()}` : "-"}</div>
                                            <div className="col-span-2 min-w-[140px]">LKR {payment.paymentAmount.toLocaleString()}</div>
                                            <div className="col-span-2 min-w-[140px] capitalize">{payment.paymentMethod.replace("_", " ")}</div>
                                            <div className="col-span-1 min-w-[120px] capitalize">{payment.paymentType}</div>
                                            <div className="col-span-1 min-w-[120px]"><PaymentStatusBadge status={payment.status || "pending"} /></div>
                                            <div className="col-span-1 min-w-[120px]">{payment.agreementId || selectedAgreementHistory.id}</div>
                                            <div className="col-span-1 min-w-[140px] text-sm text-muted-foreground">{payment.paymentMethod === 'cheque' && payment.referenceNumber ? `Ref: ${payment.referenceNumber}` : ''}</div>
                                            <div className="col-span-1 min-w-[120px] flex items-center justify-end gap-2">
                                              {/* Inline view button removed; keep download action for approved payments */}

                                              {payment.status === "pending" ? (
                                                <RoleGuard requiredPermission={[{ module: "main_navigation", submodule: "Payments", action: "update" }]}>
                                                  <div className="flex gap-1">
                                                    <Button
                                                      variant="outline"
                                                      size="sm"
                                                      className="h-8 px-2 text-sm text-green-600 border-green-200 hover:bg-green-50"
                                                      onClick={() => handlePaymentAction(payment._id, "approved")}
                                                    >
                                                      <CheckCircle2 className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                      variant="outline"
                                                      size="sm"
                                                      className="h-8 px-2 text-sm text-red-600 border-red-200 hover:bg-red-50"
                                                      onClick={() => handlePaymentAction(payment._id, "rejected")}
                                                    >
                                                      <AlertCircle className="h-4 w-4" />
                                                    </Button>
                                                  </div>
                                                </RoleGuard>
                                              ) : payment.status === "approved" ? (
                                                <Button variant="ghost" size="sm" className="h-8 px-2 text-sm text-primary hover:text-primary" onClick={() => {
                                                  if (selectedAgreementHistory) {
                                                    generateReceiptFromPayment(payment, selectedAgreementHistory)
                                                  } else {
                                                    toast.error("No agreement selected")
                                                  }
                                                }}
                                                >
                                                  <Receipt className="h-4 w-4" />
                                                </Button>
                                              ) : null}
                                            </div>
                                          </div>
                                        )
                                      })}
                                    </div>

                                    {totalHistoryPages > 1 && (
                                      <div className="mt-6">
                                        <Pagination currentPage={historyCurrentPage} totalPages={totalHistoryPages} onPageChange={setHistoryCurrentPage} />
                                      </div>
                                    )}
                                  </div>
                                </>
                              )
                            })()}
                          </CardContent>
                        </Card>
                      ) : (
                        <Card>
                          <CardContent className="flex items-center justify-center py-16">
                            <div className="text-center text-muted-foreground">
                              <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center mx-auto mb-6">
                                <History className="h-10 w-10" />
                              </div>
                              <h3 className="text-lg font-semibold mb-2">Select an Agreement</h3>
                              <p>Choose an agreement from the left panel to view its payment history</p>
                            </div>
                          </CardContent>
                        </Card>
                      )}
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </main>
        </div>

        {/* Payment Action Confirmation Dialog */}
        <Dialog open={!!confirmationPayment} onOpenChange={handleCancelConfirmation}>
          <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                {confirmationAction === "approved" ? (
                  <>
                    <CheckCircle2 className="h-5 w-5 text-green-600" />
                    Approve Payment
                  </>
                ) : (
                  <>
                    <AlertCircle className="h-5 w-5 text-red-600" />
                    Reject Payment
                  </>
                )}
              </DialogTitle>
              <DialogDescription>
                {confirmationAction === "approved"
                  ? "Confirm payment approval to update installment status."
                  : "Confirm payment rejection. This action will mark the payment as rejected."
                }
              </DialogDescription>
            </DialogHeader>

            {confirmationPayment && (
              <div className="space-y-4">
                {/* Payment Details */}
                <div className="bg-muted/30 rounded-lg p-3 space-y-3">
                  <h4 className="font-semibold mb-2">Payment Details</h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                    <div>
                      <Label className="text-xs text-muted-foreground">Payment ID</Label>
                      <p className="font-medium">{confirmationPayment._id}</p>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Amount</Label>
                      <p className="font-semibold">LKR {confirmationPayment.paymentAmount.toLocaleString()}</p>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Installment ID</Label>
                      <p className="font-medium">{confirmationPayment.installmentId || "N/A"}</p>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Installment Amount</Label>
                      <p className="font-medium">LKR {confirmationPayment.installmentValue ? confirmationPayment.installmentValue.toLocaleString() : "N/A"}</p>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Agreement ID</Label>
                      <p className="font-medium">{confirmationPayment.agreementId || "N/A"}</p>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Method</Label>
                      <div className="flex items-center gap-2">
                        <PaymentMethodIcon method={confirmationPayment.paymentMethod} />
                        <p className="font-medium capitalize">{confirmationPayment.paymentMethod.replace("_", " ")}</p>
                      </div>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Type</Label>
                      <p className="font-medium capitalize">{confirmationPayment.paymentType}</p>
                    </div>
                    {paymentMethod === "cash" && confirmationPayment.reference && (
                      <div>
                        <Label className="text-xs text-muted-foreground">Cash Reference</Label>
                        <p className="font-medium">{confirmationPayment.reference}</p>
                      </div>
                    )}
                    <div>
                      <Label className="text-xs text-muted-foreground">Date</Label>
                      <p className="font-medium">{format(new Date(confirmationPayment.date), "MMM d, yyyy hh:mm a")}</p>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Status</Label>
                      <PaymentStatusBadge status={confirmationPayment.status || "pending"} />
                    </div>
                    {confirmationPayment.paymentMethod === 'cheque' && confirmationPayment.referenceNumber && (
                      <div className="col-span-2">
                        <Label className="text-xs text-muted-foreground">Reference No.</Label>
                        <p className="font-medium">{confirmationPayment.referenceNumber}</p>
                      </div>
                    )}
                  </div>

                  {confirmationPayment.notes && (
                    <div>
                      <Label className="text-xs text-muted-foreground">Notes</Label>
                      <p className="text-sm bg-muted/50 p-2 rounded border mt-1">{confirmationPayment.notes}</p>
                    </div>
                  )}
                </div>

                {/* Customer Details */}
                {(() => {
                  const agreement = agreements?.find(a => a.id === (confirmationPayment.agreementId || confirmationPayment.installmentId))
                  return agreement ? (
                    <div className="bg-blue-50/50 rounded-lg p-3 space-y-2">
                      <h4 className="font-semibold mb-2">Customer Details</h4>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                        <div>
                          <Label className="text-xs text-muted-foreground">Customer</Label>
                          <p className="font-medium">{agreement.buyerId.fullName}</p>
                        </div>
                        <div>
                          <Label className="text-xs text-muted-foreground">Mobile</Label>
                          <p className="font-medium">{agreement.buyerId.mobile}</p>
                        </div>
                        <div>
                          <Label className="text-xs text-muted-foreground">Site</Label>
                          <p className="font-medium">{getSiteName(agreement.siteId)}</p>
                        </div>
                        <div>
                          <Label className="text-xs text-muted-foreground">Lots</Label>
                          <p className="font-medium">{agreement.lotIds.map(lot => lot.lotNumber).join(", ")}</p>
                        </div>
                      </div>
                    </div>
                  ) : null
                })()}
              </div>
            )}

            <DialogFooter>
              <Button variant="outline" onClick={handleCancelConfirmation}>
                Cancel
              </Button>
              <Button
                onClick={handleConfirmPaymentAction}
                className={cn(
                  confirmationAction === "approved"
                    ? "bg-green-600 hover:bg-green-700"
                    : "bg-red-600 hover:bg-red-700"
                )}
              >
                {confirmationAction === "approved" ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 mr-2" />
                    Approve Payment
                  </>
                ) : (
                  <>
                    <AlertCircle className="h-4 w-4 mr-2" />
                    Reject Payment
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      </Suspense>
      )
}