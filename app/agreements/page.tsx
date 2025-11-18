"use client"

import React from "react"
import { useState, useEffect, useMemo } from "react"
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
  Filter,
  MoreHorizontal,
  Save,
  X,
  CreditCard,
  CalendarIcon,
  Pencil,
  AlertCircle,
  FileSignature,
  ClipboardCheckIcon,
  BookmarkIcon,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useAgreements } from "@/contexts/agreement-context"
import { usePrefetchAgreement } from "@/hooks/use-agreements"
import { useBatchLotOperations } from "@/hooks/use-lots"
import type { Agreement, AgreementStatus } from "@/types/Agreement"
import { Label } from "@/components/ui/label"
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Switch } from "@/components/ui/switch"
import { RoleGuard } from "@/components/role-guard"
import { errorMonitor } from "events"
import TablePagination from "@/components/table-pagination"
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

const logo = '/New-Logo.png';
const backgroundImage = '/backgroundQA.png';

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

const AgreementDetail = ({ agreement }: { agreement: Agreement }) => {
  return (
    <div className="space-y-6">
      {/* Header with status and ID */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold">Agreement #{agreement.id?.slice(-6) || "Unknown"}</h2>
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
                    {agreement.buyerId?.fullName ? agreement.buyerId?.fullName[0] : "U"}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-medium">{agreement.buyerId?.fullName || "Unknown"}</p>
                  <p className="text-xs text-muted-foreground">{agreement.buyerId?.email || "No email"}</p>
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
                  <p className="text-sm font-medium">{agreement.siteId?.name || "Unknown Project"}</p>
                  <p className="text-xs text-muted-foreground">{agreement.siteId?.address || "No address"}</p>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {agreement.lotIds?.map((lot, idx) => (
                      <Badge key={idx} variant="outline" className="text-xs">
                        Lot {lot?.lotNumber || "N/A"}
                      </Badge>
                    )) || []}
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
              <p className="text-lg font-semibold">LKR{agreement.totalPayment?.toLocaleString() || '0'}</p>
            </div>
            <div className="bg-muted/30 p-3 rounded-lg">
              <p className="text-xs text-muted-foreground">Down Payment</p>
              <p className="text-lg font-semibold">LKR{agreement.downPayment?.toLocaleString() || '0'}</p>
              <p className="text-xs text-muted-foreground mt-1">
                ({Math.round((agreement.downPayment / agreement.totalPayment) * 100)}% of total)
              </p>
              <p className="text-xs font-medium mt-1">
                {(() => {
                  // Check if advance payment installments are paid
                  const advanceInstallments = agreement.installments?.filter(
                    (installment) => installment.type?.toLowerCase() === "advancedpayment",
                  )

                  // Check if downpayment installments are paid
                  const downpaymentInstallments = agreement.installments?.filter(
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
              <p className="text-lg font-semibold">{agreement.teamId?.name || "No team assigned"}</p>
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
              {agreement.installments?.filter((i) => i.paid).length || 0} of {agreement.installments?.length || 0} paid
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {agreement.installments?.map((installment, index) => (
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
                  ((agreement.installments?.filter((i) => i.paid).reduce((sum, i) => sum + i.amount, 0) || 0) /
                    (agreement.installments?.reduce((sum, i) => sum + i.amount, 0) || 1)) *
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
                    ((agreement.installments?.filter((i) => i.paid).reduce((sum, i) => sum + i.amount, 0) || 0) /
                      (agreement.installments?.reduce((sum, i) => sum + i.amount, 0) || 1)) *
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

const DatePickerWithPresets = ({ date, setDate }: { date: Date; setDate: (date: Date) => void }) => {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant={"outline"}
          className={cn("w-full justify-start text-left font-normal", !date && "text-muted-foreground")}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {date ? format(date, "PPP") : <span>Pick a date</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <CalendarComponent
          mode="single"
          selected={date}
          onSelect={(newDate) => {
            if (newDate instanceof Date) {
              setDate(newDate)
            }
          }}
        />
      </PopoverContent>
    </Popover>
  )
}

const EditableAgreementRow = ({
  agreement,
  onCancel,
  onSave,
}: { agreement: Agreement; onCancel: () => void; onSave: (updatedAgreement: Agreement) => void }) => {
  const [editedAgreement, setEditedAgreement] = useState<Agreement>(() => {
    // Determine initial advancePaid status by checking relevant installments
    const advanceInstallments = agreement.installments?.filter(
      (installment) => installment.type?.toLowerCase() === "advancedpayment",
    ) || []

    let initialAdvancePaid = agreement.advancePaid || false // Default to the agreement's flag

    if (advanceInstallments.length > 0) {
      // If specific advance installments exist, their collective paid status determines the initial state
      initialAdvancePaid = advanceInstallments.every((inst) => inst.paid)
    }
    // If no advance installments, initialAdvancePaid remains based on agreement.advancePaid.
    // This ensures that if agreement.advancePaid is true and there are no specific advance installments,
    // it's still considered paid. If there are advance installments, their status takes precedence for the initial edit view.

    return {
      ...agreement,
      advancePaid: initialAdvancePaid,
    }
  })
  const [isSaving, setIsSaving] = useState(false)
  const [showConfirmDialog, setShowConfirmDialog] = useState(false)
  const [hasChanges, setHasChanges] = useState(false)
  
  const { updateAgreement } = useAgreements()
  // const { updateLot } = useSiteLots(typeof agreement.siteId === "string" ? agreement.siteId : null) // This line can be kept or removed if updateLot is not used elsewhere. For safety, let's keep it as per "do not change anything else" but it won't be used for this specific logic.
  const { batchUpdate: batchUpdateLots } = useBatchLotOperations()

  useEffect(() => {
    // Create a normalized version of the original agreement for comparison
    const normalizedOriginal = {
      ...agreement,
      advancePaid: (() => {
        // Apply the same logic we used for initial state to the original for fair comparison
        const advanceInstallments = agreement.installments?.filter(
          (installment) => installment.type?.toLowerCase() === "advancedpayment",
        ) || []

        if (advanceInstallments.length > 0) {
          return advanceInstallments.every((inst) => inst.paid)
        }
        return agreement.advancePaid || false
      })(),
    }

    // Check if there are any actual changes by comparing normalized versions
    const isChanged = JSON.stringify(normalizedOriginal) !== JSON.stringify(editedAgreement)
    setHasChanges(isChanged)
  }, [agreement, editedAgreement])

  const handleChange = (field: keyof Agreement, value: any) => {
    setEditedAgreement((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleStatusChange = (newStatus: AgreementStatus) => {
    setEditedAgreement((prev) => {
      let updatedInstallments = [...prev.installments]
      let newAdvancePaid = prev.advancePaid // Default to current advancePaid status

      if (newStatus === "Reserved") {
        updatedInstallments = updatedInstallments.map((inst) => {
          if (inst.type?.toLowerCase() === "advancedpayment") {
            return { ...inst, paid: true }
          }
          return inst
        })
        newAdvancePaid = true // Mark advance as paid
      } else if (newStatus === "Signed") {
        // When status becomes "Signed", both advance and downpayment installments should be marked as paid.
        updatedInstallments = updatedInstallments.map((inst) => {
          const instTypeLower = inst.type?.toLowerCase()
          if (instTypeLower === "advancedpayment") {
            return { ...inst, paid: true }
          }
          if (instTypeLower === "downpayment") {
            return { ...inst, paid: true }
          }
          return inst
        })
        newAdvancePaid = true // If signing, advance must have been paid.
      }
      // For other status changes (e.g., to Pending, Cancelled),
      // this logic does not automatically unpay installments,
      // as per the "do not change anything else" instruction.
      // The advancePaid flag is also only forced true for Reserved/Signed.

      return {
        ...prev,
        status: newStatus,
        installments: updatedInstallments,
        advancePaid: newAdvancePaid,
      }
    })
  }

  const handleAdvancePaymentChange = async (paid: boolean) => {
    setEditedAgreement((prev) => {
      // If marking as paid, update the status to "Reserved" if it's not already "Completed"
      // If marking as unpaid, revert to "Pending" status if currently "Reserved"
      let newStatus = prev.status
      if (paid && prev.status !== "Completed" && prev.status !== "Signed") {
        newStatus = "Reserved"
      } else if (!paid && prev.status === "Reserved") {
        // Only revert to Pending if we're toggling off and current status is Reserved
        newStatus = "Pending"
      }

      // Update all installments with type "advancedpayment" (case insensitive)
      const updatedInstallments = [...prev.installments].map((installment) => {
        if (installment.type?.toLowerCase() === "advancedpayment") {
          return {
            ...installment,
            paid: paid,
          }
        }
        return installment
      })

      return {
        ...prev,
        advancePaid: paid,
        status: newStatus,
        installments: updatedInstallments,
      }
    })
  }

  // Add this useEffect after the existing useEffect that checks for changes
  useEffect(() => {
    // Check if any down payment installment is paid
    const downPaymentInstallments = editedAgreement.installments?.filter(
      (installment) => installment.type?.toLowerCase() === "downpayment",
    ) || []

    if (downPaymentInstallments.length > 0) {
      const anyDownPaymentPaid = downPaymentInstallments.some((installment) => installment.paid)

      // If any down payment is paid and status is not already "Signed", "Completed", update to "Signed"
      if (anyDownPaymentPaid && editedAgreement.status !== "Signed" && editedAgreement.status !== "Completed") {
        setEditedAgreement((prev) => ({
          ...prev,
          status: "Signed",
        }))
      }
    }
  }, [editedAgreement.installments])

  const handleSave = async () => {
    setIsSaving(true)
    try {
      // If advance payment status changed to paid, update the lot status to "Reserved"
      if (editedAgreement.advancePaid && !agreement.advancePaid && (agreement.lotIds?.length || 0) > 0) {
        const siteIdString = agreement.siteId?.id

        if (siteIdString) {
          const lotUpdates = agreement.lotIds
            .map((lot) => {
              return { id: lot.id, data: { status: "Reserved" as const }, siteId: siteIdString }
            })
            .filter((update) => update.id && update.siteId) // Ensure valid entries

          if (lotUpdates.length > 0) {
            try {
              await batchUpdateLots(lotUpdates)
            } catch (error) {
              console.error("Failed to batch update lot statuses:", error)
              toast("Could not update status for associated lots. Agreement will still be saved.")
              // Depending on desired behavior, you might re-throw the error
              // or allow onSave(editedAgreement) to proceed.
              // The original code continued on individual lot update errors.
            }
          }
        } else {
          console.warn("Site ID could not be determined for batch lot update. Skipping lot status updates.")
          toast( "Site ID could not be determined. Lot statuses were not updated.")
        }
      }

      await onSave(editedAgreement)
      toast.success("Agreement, "+ (agreement.id?.slice(-6) || "Unknown") + ", updated/created successfully.")
    } catch (error) {
      toast.error("There was a problem saving your changes. Please try again.")
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancel = () => {
    if (hasChanges) {
      setShowConfirmDialog(true)
    } else {
      onCancel()
    }
  }

  return (
    <>
      <div className="p-6 bg-card border rounded-lg shadow-sm space-y-6 animate-in fade-in-50 duration-300">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Pencil className="h-5 w-5 text-primary" />
            <RoleGuard
  requiredPermission={[
    { module: "main_navigation", submodule: "Agreements", action: "update" }
  ]}
>
            <h3 className="text-lg font-semibold">Edit Agreement #{agreement.id?.slice(-6) || "Unknown"}</h3>
            </RoleGuard>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleCancel} disabled={isSaving}>
              <X className="h-4 w-4 mr-1" /> Cancel
            </Button>
            <Button size="sm" onClick={handleSave} disabled={isSaving || !hasChanges} className="relative">
              {isSaving ? (
                <span className="flex items-center">
                  <span className="animate-spin mr-2 h-4 w-4 border-2 border-current border-t-transparent rounded-full"></span>
                  Saving...
                </span>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-1" /> Save Changes
                </>
              )}
            </Button>
          </div>
        </div>

        <div className="grid gap-6">
          {/* Agreement Summary Section */}
          <div className="bg-muted/30 p-4 rounded-lg border">
            <h4 className="text-sm font-medium mb-3 flex items-center">
              <FileText className="h-4 w-4 mr-1 text-primary" /> Agreement Summary
            </h4>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="totalPayment" className="text-sm">
                  Total Payment (LKR)
                </Label>
                <div className="relative">
                  <span className="absolute left-2.5 top-3 text-xs font-medium text-muted-foreground">LKR</span>
                  <Input
                    id="totalPayment"
                    type="number"
                    className="pl-10"
                    value={editedAgreement.totalPayment}
                    onChange={(e) => handleChange("totalPayment", Number.parseFloat(e.target.value))}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="downPayment" className="text-sm">
                  Down Payment (LKR)
                </Label>
                <div className="relative">
                  <span className="absolute left-3 top-3 text-xs font-medium text-muted-foreground">LKR</span>
                  <Input
                    id="downPayment"
                    type="number"
                    className="pl-10"
                    value={editedAgreement.downPayment}
                    onChange={(e) => handleChange("downPayment", Number.parseFloat(e.target.value))}
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  ({Math.round((editedAgreement.downPayment / editedAgreement.totalPayment) * 100)}% of total)
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="status" className="text-sm">
                  Status
                </Label>
                <Select
                  value={editedAgreement.status}
                  onValueChange={(value) => handleStatusChange(value as AgreementStatus)}
                >
                  <SelectTrigger id="status" className="w-full">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Completed">
                      <div className="flex items-center">
                        <ClipboardCheckIcon className="h-4 w-4 mr-2 text-green-500" />
                        <span>Completed</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="Signed">
                      <div className="flex items-center">
                        <FileSignature className="h-4 w-4 mr-2 text-blue-500" />
                        <span>Signed</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="Reserved">
                      <div className="flex items-center">
                        <BookmarkIcon className="h-4 w-4 mr-2 text-yellow-500" />
                        <span>Reserved</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="Pending">
                      <div className="flex items-center">
                        <Clock className="h-4 w-4 mr-2 text-orange-500" />
                        <span>Pending</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="Cancelled">
                      <div className="flex items-center">
                        <XCircle className="h-4 w-4 mr-2 text-red-500" />
                        <span>Cancelled</span>
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Advance Payment Section */}
            <div className="mt-4 p-3 border border-dashed rounded-md bg-muted/20">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="advancePaid" className="text-sm font-medium">
                    Advance Payment Status
                  </Label>
                  <p className="text-xs text-muted-foreground mt-1">
                    Marking as paid will reserve the lots and update agreement status
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    id="advancePaid"
                    checked={editedAgreement.advancePaid}
                    onCheckedChange={handleAdvancePaymentChange}
                    className={cn(editedAgreement.advancePaid ? "bg-green-500" : "")}
                  />
                  <Label htmlFor="advancePaid" className="cursor-pointer">
                    {editedAgreement.advancePaid ? (
                      <span className="text-green-600 flex items-center">
                        <CheckCircle2 className="mr-1 h-4 w-4" /> Paid
                      </span>
                    ) : (
                      <span className="text-muted-foreground flex items-center">
                        <Clock className="mr-1 h-4 w-4" /> Not Paid
                      </span>
                    )}
                  </Label>
                </div>
              </div>
            </div>
          </div>

          {/* Installments Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-medium flex items-center">
                <CreditCard className="h-4 w-4 mr-1 text-primary" /> Installment Schedule
              </h4>
              <Badge variant="outline" className="font-normal">
                {editedAgreement.installments?.filter((i) => i.paid).length || 0} of {editedAgreement.installments?.length || 0}{" "}
                paid
              </Badge>
            </div>

            <div className="border rounded-lg overflow-hidden">
              <div className="bg-muted/50 px-4 py-2 border-b grid grid-cols-12 gap-2 text-xs font-medium text-muted-foreground">
                <div className="col-span-1">#</div>
                <div className="col-span-3">Date</div>
                <div className="col-span-2">Type</div>
                <div className="col-span-3">Amount (LKR)</div>
                <div className="col-span-3">Payment Status</div>
              </div>

              <div className="divide-y max-h-[300px] overflow-y-auto">
                {editedAgreement.installments?.map((installment, index) => (
                  <div
                    key={index}
                    className={cn(
                      "px-4 py-3 grid grid-cols-12 gap-2 items-center transition-colors",
                      installment.paid ? "bg-green-50/30" : "hover:bg-muted/30",
                    )}
                  >
                    <div className="col-span-1 font-medium text-sm">{index + 1}</div>

                    <div className="col-span-3">
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            className={cn(
                              "w-full justify-start text-left font-normal text-xs",
                              !installment.date && "text-muted-foreground",
                            )}
                          >
                            <CalendarIcon className="mr-1 h-3 w-3" />
                            {installment.date ? (
                              format(new Date(installment.date), "MMM d, yyyy")
                            ) : (
                              <span>Pick a date</span>
                            )}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <CalendarComponent
                            mode="single"
                            selected={new Date(installment.date)}
                            onSelect={(date) => {
                              if (date && date instanceof Date) {
                                const newInstallments = [...editedAgreement.installments]
                                newInstallments[index] = {
                                  ...newInstallments[index],
                                  date: date.toISOString(),
                                }
                                handleChange("installments", newInstallments)
                              }
                            }}
                          />
                        </PopoverContent>
                      </Popover>
                    </div>

                    <div className="col-span-2">
                      <div className="flex items-center h-8">
                        <Badge variant="outline" className="text-xs capitalize">
                          {installment.type || "regular"}
                        </Badge>
                      </div>
                    </div>

                    <div className="col-span-3">
                      <div className="relative">
                        <span className="absolute left-2 top-2 text-xs font-medium text-muted-foreground">LKR</span>
                        <Input
                          type="number"
                          className="h-8 pl-9 text-sm"
                          value={installment.amount}
                          onChange={(e) => {
                            const newInstallments = [...editedAgreement.installments]
                            newInstallments[index] = {
                              ...newInstallments[index],
                              amount: Number.parseFloat(e.target.value),
                            }
                            handleChange("installments", newInstallments)
                          }}
                        />
                      </div>
                    </div>

                    <div className="col-span-3">
                      <div className="flex items-center gap-2">
                        <Switch
                          id={`paid-${index}`}
                          checked={installment.paid}
                          onCheckedChange={(checked) => {
                            const newInstallments = [...editedAgreement.installments]
                            newInstallments[index] = {
                              ...newInstallments[index],
                              paid: checked,
                            }

                            // Handle advance payment installments
                            if (installment.type?.toLowerCase() === "advancedpayment") {
                              // Update all advance payment installments
                              const updatedInstallments = newInstallments.map((item) => {
                                if (item.type?.toLowerCase() === "advancedpayment") {
                                  return { ...item, paid: checked }
                                }
                                return item
                              })

                              // Update status appropriately
                              let newStatus = editedAgreement.status
                              if (checked && newStatus !== "Completed" && newStatus !== "Signed") {
                                newStatus = "Reserved"
                              } else if (!checked && newStatus === "Reserved") {
                                newStatus = "Pending"
                              }

                              handleChange("advancePaid", checked)
                              handleChange("status", newStatus)
                              handleChange("installments", updatedInstallments)
                            } else {
                              // For non-advance payment installments, update the individual installment
                              handleChange("installments", newInstallments)

                              // Check if this is a down payment installment
                              if (installment.type?.toLowerCase() === "downpayment") {
                                // If any down payment installment is being marked as paid, change status to "Signed"
                                if (
                                  checked &&
                                  editedAgreement.status !== "Signed" &&
                                  editedAgreement.status !== "Completed"
                                ) {
                                  handleChange("status", "Signed")
                                } else if (!checked && editedAgreement.status === "Signed") {
                                  // If unchecking a down payment, check if any other down payments are still paid
                                  const otherDownPayments = newInstallments.filter(
                                    (inst, idx) => idx !== index && inst.type?.toLowerCase() === "downpayment",
                                  )
                                  const anyOtherDownPaymentPaid = otherDownPayments.some((inst) => inst.paid)

                                  if (!anyOtherDownPaymentPaid) {
                                    // If no other down payments are paid, revert to appropriate status
                                    const newStatus = editedAgreement.advancePaid ? "Reserved" : "Pending"
                                    handleChange("status", newStatus)
                                  }
                                }
                              }
                            }
                          }}
                          className={cn(installment.paid ? "bg-green-500" : "")}
                        />
                        <Label
                          htmlFor={`paid-${index}`}
                          className={cn(
                            "text-sm font-medium cursor-pointer",
                            installment.paid ? "text-green-600" : "text-muted-foreground",
                          )}
                        >
                          {installment.paid ? "Paid" : "Not Paid"}
                        </Label>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Payment progress */}
            <div className="mt-2 bg-muted/30 p-3 rounded-lg border">
              <div className="flex justify-between text-xs text-muted-foreground mb-2">
                <span className="font-medium">Payment Progress</span>
                <span>
                  {Math.round(
                    ((editedAgreement.installments?.filter((i) => i.paid).reduce((sum, i) => sum + i.amount, 0) || 0) /
                      (editedAgreement.installments?.reduce((sum, i) => sum + i.amount, 0) || 1)) *
                      100,
                  )}
                  %
                </span>
              </div>
              <div className="w-full h-2.5 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-500"
                  style={{
                    width: `${
                      ((editedAgreement.installments?.filter((i) => i.paid).reduce((sum, i) => sum + i.amount, 0) || 0) /
                        (editedAgreement.installments?.reduce((sum, i) => sum + i.amount, 0) || 1)) *
                      100
                    }%`,
                  }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Summary of changes */}
        {hasChanges && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mt-4 text-sm flex items-start gap-2">
            <AlertCircle className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-amber-800">You have unsaved changes</p>
              <p className="text-amber-700 text-xs mt-1">
                Remember to save your changes before leaving this form. Unsaved changes will be lost.
              </p>
            </div>
          </div>
        )}
      </div>

      <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Discard changes?</AlertDialogTitle>
            <AlertDialogDescription>
              You have unsaved changes that will be lost if you continue. Are you sure you want to discard these
              changes?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={onCancel} className="bg-red-500 hover:bg-red-600">
              Discard changes
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

const AgreementCard = ({
  agreement,
  onView,
  onMouseEnter,
}: {
  agreement: Agreement
  onView: () => void
  onMouseEnter?: () => void
}) => {
  return (
    <Card className="mb-4" onMouseEnter={onMouseEnter}>
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-base">{agreement.buyerId?.fullName || "Unknown Buyer"}</CardTitle>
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
            Site Name: {agreement.siteId?.name || "Unknown Project"}
          </div>
          <div className="font-medium">LKR{agreement.totalPayment?.toLocaleString() || '0'}</div>
        </div>
      </CardContent>
      <CardFooter>
      <RoleGuard
  requiredPermission={[
    { module: "main_navigation", submodule: "Agreements", action: "view" }
  ]}
>
        <Button variant="outline" size="sm" className="w-full bg-transparent" onClick={onView}>
          View Details
        </Button>
      </RoleGuard>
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

const PieChartComponent = ({ data, title }: { data: any[]; title: string }) => {
  const total = data.reduce((sum, item) => sum + item.value, 0)
  let cumulativePercent = 0

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader>
      <CardContent className="flex justify-center">
        <div className="relative h-[150px] w-[150px] sm:h-[200px] sm:w-[200px]">
          <svg width="100%" height="100%" viewBox="0 0 42 42" className="transform -rotate-90">
            <circle cx="21" cy="21" r="15.91549430918954" fill="transparent" stroke="#e9e9e9" strokeWidth="3"></circle>

            {data.map((item, i) => {
              const percent = (item.value / total) * 100
              const strokeDasharray = `${percent} ${100 - percent}`
              const strokeDashoffset = String(-cumulativePercent)
              cumulativePercent += percent

              return (
                <circle
                  key={i}
                  cx="21"
                  cy="21"
                  r="15.91549430918954"
                  fill="transparent"
                  stroke={item.color}
                  strokeWidth="3"
                  strokeDasharray={strokeDasharray}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-500"
                ></circle>
              )
            })}

            <g className="transform rotate-90">
              <text x="50%" y="50%" className="text-lg sm:text-xl" dominantBaseline="middle" textAnchor="middle">
                {total}
              </text>
            </g>
          </svg>

          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-2xl font-bold">{total}</span>
          </div>
        </div>
      </CardContent>
      <div className="px-6 pb-4">
        <div className="flex flex-col space-y-2">
          {data.map((item, i) => (
            <div key={i} className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="h-3 w-3 rounded-full mr-2" style={{ backgroundColor: item.color }}></div>
                <span className="text-sm">{item.label}</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium">{item.value}</span>
                <span className="text-xs text-muted-foreground">({((item.value / total) * 100).toFixed(1)}%)</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  )
}

export default function AgreementsPage() {
  const { agreements, isLoading, isError, error, refresh, updateAgreement } = useAgreements()

  // console.log(`agreements page normal: ${agreements}`)

  const prefetchAgreement = usePrefetchAgreement()
  
  const isMobile = useMediaQuery("(max-width: 768px)")
  const isTablet = useMediaQuery("(max-width: 1024px)")
  const isSmallScreen = useMediaQuery("(max-width: 640px)")
  const [filteredAgreements, setFilteredAgreements] = useState<Agreement[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<AgreementStatus | "all">("all")
  const [sortBy, setSortBy] = useState<"date" | "buyer" | "amount">("date")
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc")
  const [selectedAgreement, setSelectedAgreement] = useState<Agreement | null>(null)
  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const [timeRange, setTimeRange] = useState("all")
  const [showAnalytics, setShowAnalytics] = useState(true)
  const [editingAgreementId, setEditingAgreementId] = useState<string | null>(null)
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined)
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState("10")

  const analytics = useMemo(() => {
    if (!agreements || agreements.length === 0) {
      return {
        totalAgreements: 0,
        totalValue: 0,
        statusCounts: { Completed: 0, Signed: 0, Reserved: 0, Pending: 0, Cancelled: 0 },
        countChange: 0,
        valueChange: 0,
        currentMonthValue: 0,
      }
    }

    const statusCounts = {
      Completed: agreements.filter((a) => a.status === "Completed").length,
      Signed: agreements.filter((a) => a.status === "Signed").length,
      Reserved: agreements.filter((a) => a.status === "Reserved").length,
      Pending: agreements.filter((a) => a.status === "Pending").length,
      Cancelled: agreements.filter((a) => a.status === "Cancelled").length,
    }

    // Calculate total value from paid installments only
    const totalValue = agreements.reduce((sum, agreement) => {
      const paidInstallmentsValue = agreement.installments
        .filter((installment) => installment.paid)
        .reduce((installmentSum, installment) => installmentSum + installment.amount, 0)
      return sum + paidInstallmentsValue
    }, 0)

    // Calculate current month paid installments value
    const currentMonthValue = agreements.reduce((sum, agreement) => {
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
    const previousMonthValue = agreements.reduce((sum, agreement) => {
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

    const currentMonthCount = agreements.filter((a) => {
      const now = new Date()
      return (
        a.createdAt !== undefined &&
        new Date(a.createdAt).getMonth() === now.getMonth() &&
        new Date(a.createdAt).getFullYear() === now.getFullYear()
      )
    }).length

    const previousMonthCount = agreements.filter((a) => {
      return (
        a.createdAt !== undefined &&
        new Date(a.createdAt).getMonth() === previousMonth.getMonth() &&
        new Date(a.createdAt).getFullYear() === previousMonth.getFullYear()
      )
    }).length

    const countChange =
      previousMonthCount === 0 ? 100 : Math.round(((currentMonthCount - previousMonthCount) / previousMonthCount) * 100)

    return {
      totalAgreements: agreements.length,
      totalValue,
      statusCounts,
      countChange,
      valueChange,
      currentMonthValue,
    }
  }, [agreements])

  const statusData = [
    { label: "Completed", value: analytics.statusCounts.Completed, color: "#10b981" },
    { label: "Signed", value: analytics.statusCounts.Signed, color: "#3b82f6" },
    { label: "Reserved", value: analytics.statusCounts.Reserved, color: "#f59e0b" },
    { label: "Pending", value: analytics.statusCounts.Pending, color: "#f97316" },
    { label: "Cancelled", value: analytics.statusCounts.Cancelled, color: "#ef4444" },
  ]

  useEffect(() => {
    if (!agreements) {
      setFilteredAgreements([])
      return
    }

    let result = [...agreements]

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
    }

    if (searchTerm) {
      const term = searchTerm.toLowerCase()
      result = result.filter(
        (a) =>
          a.id?.toLowerCase().includes(term) ||
          a.siteId?.name?.toLowerCase().includes(term) ||
          a.buyerId?.fullName?.toLowerCase().includes(term),
      )
    }

    if (statusFilter !== "all") {
      result = result.filter((a) => a.status === statusFilter)
    }

    result.sort((a, b) => {
      let comparison = 0

      if (sortBy === "date") {
        comparison = new Date(a.createdAt ?? 0).getTime() - new Date(b.createdAt ?? 0).getTime()
      } else if (sortBy === "buyer") {
        comparison = (a.buyerId?.fullName || "").localeCompare(b.buyerId?.fullName || "")
      } else if (sortBy === "amount") {
        comparison = a.totalPayment - b.totalPayment
      }

      return sortOrder === "asc" ? comparison : -comparison
    })

    setFilteredAgreements(result)
  }, [agreements, searchTerm, statusFilter, sortBy, sortOrder, timeRange, dateRange])

  // Pagination logic
  const paginatedAgreements = useMemo(() => {
    const startIndex = (currentPage - 1) * parseInt(itemsPerPage)
    const endIndex = startIndex + parseInt(itemsPerPage)
    return filteredAgreements.slice(startIndex, endIndex)
  }, [filteredAgreements, currentPage, itemsPerPage])

  // Status-specific paginated agreements
  const getPaginatedAgreementsByStatus = (status: AgreementStatus) => {
    const statusAgreements = filteredAgreements.filter(a => a.status === status)
    const startIndex = (currentPage - 1) * parseInt(itemsPerPage)
    const endIndex = startIndex + parseInt(itemsPerPage)
    return statusAgreements.slice(startIndex, endIndex)
  }

  const getTotalAgreementsByStatus = (status: AgreementStatus) => {
    return filteredAgreements.filter(a => a.status === status).length
  }

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1)
  }, [searchTerm, statusFilter, timeRange, dateRange])

  const handleAgreementHover = (agreementId: string) => {
    prefetchAgreement(agreementId)
  }

const handleDownload = async (agreementId: string) => {
    const logo = '/New-Logo.png';
    const backgroundImage = '/backgroundQA.png';
    
    const agreement = agreements?.find(a => a.id === agreementId);
    if (!agreement) {
      toast("Could not find the agreement to download.");
      return;
    }
  
    toast("Preparing agreement PDF...");
  
    try {
      // --- Extract Data ---
      const buyer = agreement.buyerId;
      const site = agreement.siteId;
      const lots = agreement.lotIds;
      const installments = agreement.installments;
  
      // --- LAND VALUE ROWS ---
let lotsHtml = "";
let totalPerches = 0;
let totalSumLandValue = 0;

lots.forEach((lot) => {
  const perch = Number.parseFloat(lot.size.toString() || "0");
  const pricePerPerch = lot.pricePerPerch || (lot.listingPrice / (perch || 1));
  const landValue = lot.listingPrice;
  
  totalPerches += perch;
  totalSumLandValue += landValue;

  lotsHtml += `
    <tr class="lot-row">
      <td>Lot ${lot.lotNumber || "N/A"}</td>
      <td>${perch.toFixed(1)}</td>
      <td>LKR ${pricePerPerch.toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
      <td>LKR ${landValue.toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
    </tr>`;
});

const averagePricePerPerch = totalPerches > 0 ? totalSumLandValue / totalPerches : 0;
const discountAmount = agreement.discountAmount || 0;
const totalAfterDiscount = (totalSumLandValue - discountAmount) || agreement.totalPayment;

const landValueRowsContent = `
  ${lotsHtml}
  <tr>
    <td>Discount (${agreement.discountPercentage || 0}%)</td>
    <td></td><td></td>
    <td>- LKR ${discountAmount.toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
  </tr>
  <tr class="total-row">
    <td>Total Lands Value</td>
    <td>${totalPerches.toFixed(1)}</td>
    <td>LKR ${averagePricePerPerch.toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
    <td>LKR ${totalAfterDiscount.toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
  </tr>`;
      // --- PAYMENT PLAN ROWS ---
      let paymentPlanHtml = "";
      const regularInstallments = installments.filter((i) => i.type?.toLowerCase().includes("regular"));
      const paymentGroups = regularInstallments.reduce((g, inst) => {
        const amt = inst.amount;
        g[amt] = g[amt] || [];
        g[amt].push(inst);
        return g;
      }, {} as Record<number, typeof regularInstallments>);
  
      installments.forEach((inst) => {
        const t = inst.type?.toLowerCase();
        if (t?.includes("advancedpayment") || t?.includes("downpayment")) {
          paymentPlanHtml += `
            <tr>
              <td>${t.includes("advanced") ? "Advance Payment" : "Down Payment"}</td>
              <td class="date-format">${format(new Date(inst.date), "dd MMMM yyyy")}</td>
              <td></td><td></td>
              <td>LKR ${inst.amount.toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
            </tr>`;
        }
      });
  
      Object.entries(paymentGroups).forEach(([amount, arr]) => {
        const monthlyAmount = Number(amount);
        const monthlyCount = arr.length;
        const totalAmount = monthlyAmount * monthlyCount;
        paymentPlanHtml += `
          <tr>
            <td>Monthly Payment</td>
            <td></td>
            <td>LKR ${monthlyAmount.toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
            <td>${monthlyCount}</td>
            <td>LKR ${totalAmount.toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
          </tr>`;
      });

      const preparedBy = typeof agreement.createdBy === 'string' ? agreement.createdBy : agreement.createdBy?.name || '';
  
      // --- PAGE 1 CONTENT ---
      const page1Content = `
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
            height: 130px;
            z-index: 5;
          }

          .logo {
            position: absolute;
            top: 10px;
            left: 70px;
            width: 150px;
          }

          .company-header {
            position: absolute;
            top: 120px;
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

          .agreement-header {
            position: absolute;
            top: 100px;
            right: 70px;
            text-align: right;
            z-index: 10;
          }

          .agreement-number {
            font-size: 9px;
            color: #555;
          }

          .agreement-date {
            font-size: 12px;
            font-weight: 600;
            color: #444;
          }

          .agreement-title {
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
            padding: 10px 30px;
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

          table {
            padding-top: 5px;
            width: 100%;
            border-collapse: collapse;
            background: white;
          }

          th {
            background: #d4a843;
            color: white;
            padding-top: 6px;
            padding-bottom: 16px;
            padding-left: 12px;
            padding-right: 12px;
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
            padding-left: 12px;
            padding-right: 12px;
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

          .lot-row {
            background: #f9f9f9;
          }

          .total-row {
            font-weight: 700;
            background: #fff3cd;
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
            padding-top: 6px;
            padding-bottom: 16px;
            padding-left: 12px;
            padding-right: 12px;
            font-size: 7px;
            color: white;
          }
        </style>

        <div class="page">
          <div class="page-header">
            <img src="${logo}" alt="Sevenseas Logo" class="logo">
            
            <div class="agreement-header">
              <div class="agreement-number">#${agreement.id ? agreement.id.slice(-6) : "N/A"}</div>
              <div class="agreement-date">${format(new Date(agreement.createdAt || Date.now()), "dd MMMM yyyy")}</div>
              <div class="agreement-title">SALES AGREEMENT</div>
              <div class="project-name">${site.name || "N/A"}</div>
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

          <div class="content-area">
            <div class="divider"></div>

            <div class="two-column">
              <div class="column">
                <div class="section-header">Customer Information</div>
                <div class="column-content">
                  <div class="field-label">Full Name:</div>
                  <div class="field-value">${buyer.fullName || "N/A"}</div>
                  <div class="field-label">Address:</div>
                  <div class="field-value">${buyer.address || "N/A"}</div>
                  <div class="field-label">NIC/Passport:</div>
                  <div class="field-value">${buyer.nic || "N/A"}</div>
                  <div class="field-label">Contact Number:</div>
                  <div class="field-value">${buyer.mobile || "N/A"}</div>
                  <div class="field-label">Email:</div>
                  <div class="field-value">${buyer.email || "N/A"}</div>
                </div>
              </div>

              <div class="column">
                <div class="section-header">Property Information</div>
                <div class="column-content">
                  <div class="field-label">Deed Number:</div>
                  <div class="field-value">${site.deedNumber || "1637"}</div>
                  <div class="field-label">Deed Lawyer:</div>
                  <div class="field-value">${site.lawyerName || "W P I P Wicramasooriya"}</div>
                  <div class="field-label">Deed Date:</div>
                  <div class="field-value">${site.deedDate ? format(new Date(site.deedDate), "dd MMMM yyyy") : "19 March 2023"}</div>
                  <div class="field-label">Plan Number:</div>
                  <div class="field-value">${site.planNumber || "9728"}</div>
                  <div class="field-label">Plan Surveyor:</div>
                  <div class="field-value">${site.surveyorName || "J A W Carvalho"}</div>
                  <div class="field-label">Plan Date:</div>
                  <div class="field-value">${site.planDate ? format(new Date(site.planDate), "dd MMMM yyyy") : "24 March 2023"}</div>
                </div>
              </div>
            </div>

            <div class="section">
              <div class="section-header-table">Land Value Breakdown</div>
              <div class="column-box">
                <table>
                  <thead>
                    <tr>
                      <th>Lot Number</th>
                      <th>Perches</th>
                      <th>Price per Perch</th>
                      <th>Land Value</th>
                    </tr>
                  </thead>
                  <tbody>${landValueRowsContent}</tbody>
                </table>
              </div>
            </div>

            <div class="section">
              <div class="section-header-table">Land Reservation / Payment Plan Details</div>
              <div class="column-box">
                <table>
                  <thead>
                    <tr>
                      <th>Description</th>
                      <th>Date</th>
                      <th>Monthly Amount</th>
                      <th>Number of Months</th>
                      <th>Total Amount</th>
                    </tr>
                  </thead>
                  <tbody>${paymentPlanHtml}</tbody>
                </table>
              </div>
            </div>
          </div>

          <div class="footer">
            <div class="footer-content">
              <span>Sevenseas Residence (Pvt) Ltd</span>
              <span>•</span>
              <span>Hotline: +94 117 65 56 66</span>
              <span>•</span>
              <span>info@sevenseasland.lk</span>
            </div>
            <div class="footer-right">
              Page 1 of 2
            </div>
          </div>
        </div>
      `;

      // --- PAGE 2 CONTENT ---
      const page2Content = `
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
            height: 130px;
            z-index: 5;
          }

          .logo {
            position: absolute;
            top: 10px;
            left: 70px;
            width: 150px;
          }

          .company-header {
            position: absolute;
            top: 120px;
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

          .agreement-header {
            position: absolute;
            top: 100px;
            right: 70px;
            text-align: right;
            z-index: 10;
          }

          .agreement-number {
            font-size: 9px;
            color: #555;
          }

          .agreement-date {
            font-size: 12px;
            font-weight: 600;
            color: #444;
          }

          .agreement-title {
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
            padding: 10px 30px;
            z-index: 10;
          }

          .divider {
            width: 100%;
            height: 1px;
            background: #c0c0c0;
            margin: 8px 0;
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

          .terms-section {
            background: white;
            border: 1px solid #c0c0c0;
            border-radius: 8px;
            overflow: hidden;
            margin-bottom: 10px;
          }

          .terms-content {
            padding: 10px 12px;
          }

          .terms-list {
            list-style: decimal;
            padding-left: 18px;      /* use padding instead of margin for proper bullet alignment */
            margin: 0;               /* remove margin to prevent layout shifts */
            font-size: 8px;
            color: #333;
            line-height: 1.6;
            counter-reset: item;     /* ensures clean numbering */
          }
          
          .terms-list li {
            position: relative;
            padding-left: 4px;       /* small gap between number and text */
            margin-bottom: 4px;
            padding-top: 4px;
          }
          
          /* Optional: for pixel-perfect alignment and consistent spacing of numbers */
          .terms-list li::marker {
            font-weight: 600;
            font-size: 8px;
            color: #000;
          }          

          .bank-details {
            background: white;
            border: 1px solid #c0c0c0;
            border-radius: 8px;
            overflow: hidden;
            margin-bottom: 15px;
          }

          .bank-content {
            padding: 10px 12px;
          }

          .bank-info {
            font-size: 8px;
            color: #333;
            line-height: 1.6;
          }

          .bank-info strong {
            color: #000;
            font-weight: 600;
          }

          .signature-section {
            display: flex;
            gap: 10px;
            margin-bottom: 15px;
          }

          .signature-box {
            flex: 1;
            border: 1.5px dashed #999;
            padding: 20px 10px;
            border-radius: 4px;
            text-align: center;
            font-size: 8px;
            color: #999;
            font-style: italic;
            background: white;
            min-height: 80px;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
          }

          .signature-label {
            font-weight: 600;
            margin-bottom: 10px;
          }

          .signature-line {
            border-top: 1px solid #666;
            margin: 0 10px;
            padding-top: 5px;
            font-size: 7px;
          }

          .company-seal-section {
            display: flex;
            justify-content: center;
            margin-bottom: 15px;
          }

          .seal-box {
            border: 1.5px dashed #999;
            padding: 30px 40px;
            border-radius: 4px;
            text-align: center;
            font-size: 10px;
            color: #999;
            font-style: italic;
            background: white;
          }

          .notes {
            text-align: center;
          }

          .notes-content {
            font-size: 8px;
            color: #555;
            padding: 8px;
            border-top: 1px solid #c0c0c0;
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
            padding-top: 6px;
            padding-bottom: 16px;
            padding-left: 12px;
            padding-right: 12px;
            font-size: 7px;
            color: white;
          }
        </style>

        <div class="page">
          <div class="page-header">
            <img src="${logo}" alt="Sevenseas Logo" class="logo">
            
            <div class="agreement-header">
              <div class="agreement-number">#${agreement.id ? agreement.id.slice(-6) : "N/A"}</div>
              <div class="agreement-date">${format(new Date(agreement.createdAt || Date.now()), "dd MMMM yyyy")}</div>
              <div class="agreement-title">SALES AGREEMENT</div>
              <div class="project-name">${site.name || "N/A"}</div>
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

          <div class="content-area">
            <div class="divider"></div>

            <div class="terms-section">
              <div class="section-header">Terms & Conditions</div>
              <div class="terms-content">
                <ol class="terms-list">
                <li>This Sales Agreement becomes binding upon execution and payment of the advance or down payment.</li>
                <li>All payments must be made only to the official bank account of Sevenseas Residence (Pvt) Ltd, and company-issued receipts shall serve as official proof.</li>
                <li>The advance or down payment is non-refundable once the agreement is signed.</li>
                <li>Monthly installments must be paid on or before the due date specified in the approved payment plan.</li>
                <li>Late payment charges of 2% per month will be applied to any overdue installment amount.</li>
                <li>The property will be registered in the buyer’s name only after full payment is received and verified by the company.</li>
                <li>Sevenseas Residence (Pvt) Ltd reserves the right to cancel this agreement and forfeit prior payments if the buyer fails to meet the agreed payment schedule.</li>
                <li>If the buyer decides to cancel this agreement voluntarily, the company will release the paid amount only after the resale of the respective block, subject to deduction of administrative and resale costs.</li>
                <li>Transfer of land and deed will be carried out through a licensed surveyor and attorney-at-law mutually agreed upon by both parties.</li>
                <li>All legal fees, survey fees, and stamp duties related to the transfer of ownership shall be borne by the buyer.</li>
                <li>Any disputes arising from this agreement shall be governed by the laws of Sri Lanka and subject to the jurisdiction of the Colombo courts.</li>
                <li>This Agreement supersedes all prior quotations, discussions, or understandings between the buyer and Sevenseas Residence (Pvt) Ltd, and represents the final binding terms between the parties.</li>                
                </ol>
              </div>
            </div>

            <div class="bank-details">
            <div class="section-header">Bank Account Details</div>
            <div class="bank-content">
              <div class="bank-info">
              <strong>Bank Name:</strong> Sampath Bank<br>
              <strong>Branch:</strong> Thalawathugoda<br>
              <strong>Account Name:</strong> Sevenseas Residence (Private) Limited<br>
              <strong>Account Number:</strong> 017810008369<br><br>
              
              <strong>Bank Name:</strong> DFCC Bank<br>
              <strong>Branch:</strong> Lake House<br>
              <strong>Account Name:</strong> Sevenseas Residence (Private) Limited<br>
              <strong>Account Number:</strong> 101001155726<br><br>
              
              <strong>Bank Name:</strong> BOC<br>
              <strong>Branch:</strong> Kadawatha<br>
              <strong>Account Name:</strong> Sevenseas Residence (Private) Limited<br>
              <strong>Account Number:</strong> 92795768<br><br>              
                  <em>Please use the agreement number (#${agreement.id ? agreement.id.slice(-6) : "N/A"}) as the payment reference when making bank transfers.</em>
                </div>
              </div>
            </div>

            <div class="signature-section">
              <div class="signature-box">
                <div class="signature-label">Prepared By</div>
                <div class="signature-line">${preparedBy || '_________________'}</div>
              </div>
              <div class="signature-box">
                <div class="signature-label">Approved By</div>
                <div class="signature-line">_________________</div>
              </div>
              <div class="signature-box">
                <div class="signature-label">Customer Signature</div>
                <div class="signature-line">_________________</div>
              </div>
            </div>

            <div class="company-seal-section">
              <div class="seal-box">
              </div>
            </div>

            <div class="notes">
              <div class="notes-content">
                © ${new Date().getFullYear()} Sevenseas Residence (Pvt) Ltd. All rights reserved.<br>
                This is a legally binding document. Please read all terms carefully before signing.
              </div>
            </div>
          </div>

          <div class="footer">
            <div class="footer-content">
              <span>Sevenseas Residence (Pvt) Ltd</span>
              <span>•</span>
              <span>Hotline: +94 117 65 56 66</span>
              <span>•</span>
              <span>info@sevenseasland.lk</span>
            </div>
            <div class="footer-right">
              Page 2 of 2
            </div>
          </div>
        </div>
      `;

      // --- Generate PDF using html2canvas and jsPDF ---
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const a4Width = 210;
      const a4Height = 297;

      // Generate Page 1
      const container1 = document.createElement('div');
      container1.style.position = 'absolute';
      container1.style.left = '-9999px';
      container1.style.width = '210mm';
      container1.innerHTML = page1Content;
      document.body.appendChild(container1);

      await new Promise(resolve => setTimeout(resolve, 500));

      const canvas1 = await html2canvas(container1, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
      } as any);

      document.body.removeChild(container1);

      const imageData1 = canvas1.toDataURL('image/png', 0.95);
      pdf.addImage(imageData1, 'PNG', 0, 0, a4Width, a4Height);

      // Generate Page 2
      pdf.addPage();

      const container2 = document.createElement('div');
      container2.style.position = 'absolute';
      container2.style.left = '-9999px';
      container2.style.width = '210mm';
      container2.innerHTML = page2Content;
      document.body.appendChild(container2);

      await new Promise(resolve => setTimeout(resolve, 500));

      const canvas2 = await html2canvas(container2, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
      } as any);

      document.body.removeChild(container2);

      const imageData2 = canvas2.toDataURL('image/png', 0.95);
      pdf.addImage(imageData2, 'PNG', 0, 0, a4Width, a4Height);

      const filename = `Agreement_${agreement.id ? agreement.id.slice(-6) : "N_A"}_${buyer.fullName?.replace(/[^a-zA-Z0-9]/g,"_") || "Unknown"}.pdf`;
      pdf.save(filename);
  
      toast(`Agreement ${agreement.id?.slice(-6) || "Unknown"} has been downloaded successfully.`);
    } catch (err) {
      console.error("PDF generation failed:", err);
      toast("Failed to generate PDF. Please try again.");
    }
  };

  const viewAgreementDetails = (agreement: Agreement) => {
    setSelectedAgreement(agreement)
    setIsDetailOpen(true)
  }

  const handleViewFullAgreement = async () => {
    if (!selectedAgreement) {
      toast("Please select an agreement to view.")
      return
    }

    toast("Loading agreement document...")

    try {
      // Load the HTML template
      const response = await fetch("/agreement-template.html")
      if (!response.ok) {
        throw new Error(`Failed to load agreement template: ${response.statusText}`)
      }
      let htmlTemplate = await response.text()

      // Get agreement data
      const buyer = selectedAgreement.buyerId
      const site = selectedAgreement.siteId
      const lots = selectedAgreement.lotIds
      const installments = selectedAgreement.installments

      // Replace basic placeholders
      htmlTemplate = htmlTemplate.replace(/{{ProjectName}}/g, site.name || "N/A")
      htmlTemplate = htmlTemplate.replace(/{{CustomerName}}/g, buyer.fullName || "N/A")
      htmlTemplate = htmlTemplate.replace(/{{CustomerAddress}}/g, buyer.address || "N/A")
      htmlTemplate = htmlTemplate.replace(/{{CustomerNIC}}/g, buyer.nic || "N/A")
      htmlTemplate = htmlTemplate.replace(/{{CustomerContact}}/g, buyer.mobile || "N/A")
      htmlTemplate = htmlTemplate.replace(/{{CustomerEmail}}/g, buyer.email || "N/A")

      // Replace deed and plan details
      htmlTemplate = htmlTemplate.replace(/{{DeedNumber}}/g, site.deedNumber || "1637")
      htmlTemplate = htmlTemplate.replace(/{{DeedLawyer}}/g, site.lawyerName || "W P I P Wicramasooriya")
      htmlTemplate = htmlTemplate.replace(
        /{{DeedDate}}/g,
        site.deedDate ? format(new Date(site.deedDate), "dd MMMM yyyy") : "19 March 2023",
      )
      htmlTemplate = htmlTemplate.replace(/{{PlanNumber}}/g, site.planNumber || "9728")
      htmlTemplate = htmlTemplate.replace(/{{PlanSurveyor}}/g, site.surveyorName || "J A W Carvalho")
      htmlTemplate = htmlTemplate.replace(
        /{{PlanDate}}/g,
        site.planDate ? format(new Date(site.planDate), "dd MMMM yyyy") : "24 March 2023",
      )

      // Generate land value table rows
      let lotsHtml = ""
      let totalPerches = 0
      let totalSumLandValue = 0

      lots.forEach((lot) => {
        const perch = Number.parseFloat(lot.size.toString() || "0") / 272.25
        const pricePerPerch = lot.listingPrice / perch
        const landValue = Number.parseFloat(lot.listingPrice.toString() || (perch * pricePerPerch).toFixed(2))

        totalPerches += perch
        totalSumLandValue += landValue

        lotsHtml += `
          <tr class="lot-row">
            <td>Lot ${lot.lotNumber || "N/A"}</td>
            <td>${perch.toFixed(1)}</td>
            <td>LKR ${pricePerPerch.toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
            <td>LKR ${landValue.toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
          </tr>
        `
      })

      const averagePricePerPerch = totalPerches > 0 ? totalSumLandValue / totalPerches : 0
      const discountAmount = selectedAgreement.discountAmount

      const landValueRowsContent = `
        ${lotsHtml}
        <tr>
          <td>Discount(${selectedAgreement.discountPercentage}%)</td>
          <td></td>
          <td></td>
          <td>- LKR ${discountAmount.toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
        </tr>
        <tr class="total-row">
          <td>Total Lands Value</td>
          <td>${totalPerches.toFixed(1)}</td>
          <td>LKR ${averagePricePerPerch.toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
          <td>LKR ${(totalPerches * averagePricePerPerch - discountAmount).toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
        </tr>
      `
      htmlTemplate = htmlTemplate.replace("<!--LAND_VALUE_ROWS_PLACEHOLDER-->", landValueRowsContent)

      // Generate payment plan table rows
      let paymentPlanHtml = ""
      const regularInstallments = installments.filter((inst) => inst.type?.toLowerCase().includes("regular"))

      // Group by amount to get different payment periods
      const paymentGroups = regularInstallments.reduce(
        (groups, inst) => {
          const amount = inst.amount
          if (!groups[amount]) {
            groups[amount] = []
          }
          groups[amount].push(inst)
          return groups
        },
        {} as Record<number, typeof regularInstallments>,
      )

      // Add advance and down payments
      installments.forEach((inst) => {
        let description = ""
        if (inst.type?.toLowerCase().includes("advancedpayment")) {
          description = "Advance Payment"
        } else if (inst.type?.toLowerCase().includes("downpayment")) {
          description = "Down Payment"
        }

        if (inst.type?.toLowerCase().includes("downpayment") || inst.type?.toLowerCase().includes("advancedpayment")) {
          paymentPlanHtml += `
            <tr>
              <td>${description}</td>
              <td class="date-format">${format(new Date(inst.date), "dd MMMM yyyy")}</td>
              <td></td>
              <td></td>
              <td>LKR ${inst.amount.toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
            </tr>
          `
        }
      })

      // Add monthly payments
      Object.entries(paymentGroups).forEach(([amount, installments]) => {
        const monthlyAmount = Number.parseInt(amount)
        const monthlyCount = installments.length
        const totalAmount = monthlyAmount * monthlyCount

        paymentPlanHtml += `
          <tr>
            <td>Monthly Payment</td>
            <td></td>
            <td>LKR ${monthlyAmount.toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
            <td>${monthlyCount}</td>
            <td>LKR ${totalAmount.toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
          </tr>
        `
      })

      htmlTemplate = htmlTemplate.replace("<!--PAYMENT_PLAN_ROWS_PLACEHOLDER-->", paymentPlanHtml)

      // Replace date and quotation ID
      htmlTemplate = htmlTemplate.replace(
        /{{DateOfIssue}}/g,
        format(new Date(selectedAgreement.createdAt || Date.now()), "dd MMMM yyyy"),
      )
      htmlTemplate = htmlTemplate.replace(
        /{{QuotationID}}/g,
        selectedAgreement.id ? selectedAgreement.id.slice(-6) : "N/A",
      )

      // Create the complete HTML document with PDF functionality
      const completeHtml = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Sevenseas Residencies - Sales Agreement</title>
        <script src="https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js"></script>
        <style>
          @page {
            size: A4;
            margin: 0;
          }
      
          * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
          }
      
          body {
            font-family: 'Arial', sans-serif;
            color: #333;
            background-color: #f5f5f5;
            line-height: 1.4;
            padding: 20px;
          }
      
          .page-container {
            width: 210mm;
            max-width: 210mm;
            min-height: 297mm;
            margin: 0 auto;
            background: white;
            padding: 12mm 15mm;
            box-shadow: 0 0 10px rgba(0,0,0,0.1);
            display: flex;
            flex-direction: column;
          }
      
          /* PDF Controls */
          .pdf-controls {
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 1000;
            background: white;
            padding: 15px;
            border-radius: 8px;
            box-shadow: 0 4px 20px rgba(0,0,0,0.15);
            border: 1px solid #ddd;
          }
          
          .pdf-controls button {
            background: #4a7c39;
            color: white;
            border: none;
            padding: 10px 20px;
            border-radius: 5px;
            cursor: pointer;
            font-size: 14px;
            margin-left: 8px;
            font-weight: 500;
          }
          
          .pdf-controls button:hover {
            background: #3a6329;
          }
          
          .pdf-controls button:disabled {
            background: #ccc;
            cursor: not-allowed;
          }
      
          /* Header */
          .header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-bottom: 3px solid #4a7c39;
            padding-bottom: 10px;
            margin-bottom: 12px;
          }
      
          .logo-container {
            display: flex;
            align-items: center;
            gap: 10px;
          }
      
          .logo {
            width: 55px;
            height: 55px;
            object-fit: contain;
          }
      
          .company-name {
            color: #4a7c39;
          }
      
          .company-name h1 {
            margin: 0;
            font-size: 20px;
            font-weight: normal;
          }
      
          .company-name p {
            margin: 0;
            font-size: 12px;
          }
      
          .slogan {
            background-color: #4a7c39;
            color: white;
            padding: 8px 14px;
            border-radius: 5px;
            text-align: center;
            display: flex;
            flex-direction: column;
            justify-content: center;
            min-height: 50px;
          }
      
          .slogan p {
            margin: 0;
            font-size: 12px;
            line-height: 1.4;
          }
      
          .slogan em {
            font-style: italic;
            font-size: 11px;
          }
      
          /* Title */
          .title {
            text-align: center;
            border: 2px solid #333;
            padding: 10px;
            margin: 12px 0;
            font-weight: bold;
            font-size: 16px;
            line-height: 1.2;
          }
      
          /* Section Headers */
          .section-title {
            background-color: #c2e0b2;
            text-align: center;
            padding-top: 6px;
            padding-bottom: 16px;
            padding-left: 12px;
            padding-right: 12px;
            margin: 10px 0 6px 0;
            font-weight: bold;
            font-size: 12px;
            line-height: 1.2;
          }
      
          /* Tables */
          table {
            padding-top: 10px;
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 10px;
            font-size: 11px;
          }
      
          table, th, td {
            border: 1px solid #999;
          }
      
          th, td {
            padding: 8px;
            vertical-align: middle;
            line-height: 1.2;
          }
      
          th {
            background-color: #f2f6f2;
            text-align: center;
            font-weight: bold;
            font-size: 11px;
          }
      
          td {
            font-size: 10.5px;
          }
      
          td:first-child {
            font-weight: 500;
          }
      
          td strong {
            font-weight: bold;
          }
      
          .num {
            text-align: right;
            font-family: 'Consolas', 'Courier New', monospace;
          }
      
          .category-row {
            background-color: #e6f2e6;
            font-weight: bold;
            text-align: left;
          }
      
          .category-row td {
            vertical-align: middle;
            padding: 8px;
            line-height: 1.2;
          }
      
          .subtotal-row {
            background-color: #f9f9f9;
            font-weight: bold;
          }
      
          .subtotal-row td {
            vertical-align: middle;
            padding: 8px;
            line-height: 1.2;
          }
      
          /* Footer */
          .footer {
            margin-top: auto;
            padding-top: 10px;
          }
      
          .date-section {
            text-align: right;
            margin: 10px 0;
            font-size: 11px;
          }
      
          .date-section p {
            margin: 2px 0;
          }
      
          .date-section small {
            font-size: 9px;
            color: #666;
          }
      
          .contact-bar {
            background-color: #4a7c39;
            color: white;
            padding-top: 6px;
            padding-bottom: 16px;
            padding-left: 12px;
            padding-right: 12px;
            text-align: center;
            border-radius: 5px;
            margin: 10px 0;
            font-size: 9px;
            line-height: 1.5;
          }
      
          .disclaimer {
            font-size: 9px;
            margin-top: 8px;
            border-top: 1px solid #ccc;
            padding-top: 8px;
            display: flex;
            justify-content: space-between;
            align-items: center;
          }
      
          /* Page break controls */
          .page-break-before {
            page-break-before: always;
            break-before: page;
          }
          
          .avoid-break {
            page-break-inside: avoid;
            break-inside: avoid;
          }
      
          /* Print Styles */
          @media print {
            body {
              margin: 0;
              padding: 0;
              background-color: #ffffff;
            }
            
            .page-container {
              width: 210mm;
              min-height: 297mm;
              margin: 0;
              box-shadow: none;
              page-break-after: always;
            }
      
            .pdf-controls {
              display: none !important;
            }
          }
        </style>
      </head>
      <body>
        <div class="pdf-controls">
          <button onclick="downloadPDF()" id="downloadBtn">Download PDF</button>
          <button onclick="window.print()">Print</button>
        </div>
      
        <div id="report-content">
          <div class="page-container">
      
            <!-- Header -->
            <div class="header">
              <div class="logo-container">
                <img class="logo" src="data:image/png;base64,LOGO_BASE64" alt="Seven Seas Logo" />
                <div class="company-name">
                  <h1>sevenseas</h1>
                  <p>Residence (Pvt) Ltd</p>
                </div>
              </div>
              <div class="slogan">
                <p>Sevenseas Real Estate</p>
                <p><em>Feasibility Report</em></p>
              </div>
            </div>
      
            <!-- Project Details -->
            <div class="section-title">Project Details</div>
            <table class="avoid-break">
              <tr><td><strong>Project Name</strong></td><td>{{ProjectName}}</td></tr>
              <tr><td><strong>Location</strong></td><td>{{ProjectLocation}}</td></tr>
              <tr><td><strong>Category</strong></td><td>{{ProjectCategory}}</td></tr>
              <tr><td><strong>Land Perch Purchasing Price</strong></td><td>{{LandPerchPurchasingPrice}}</td></tr>
              <tr><td><strong>Total Land Purchasing Value</strong></td><td>{{TotalLandPurchasingValue}}</td></tr>
              <tr><td><strong>Total Land Extent</strong></td><td>{{TotalLandExtent}} perch</td></tr>
              <tr><td><strong>Non Salable Area</strong></td><td>{{NonSalableArea}} perch</td></tr>
              <tr><td><strong>Common Reserve Area</strong></td><td>{{CommonReserveArea}} perch</td></tr>
              <tr><td><strong>Salable Area</strong></td><td>{{SalableArea}} perch</td></tr>
            </table>
      
            <!-- Cost Breakdown -->
            <div class="section-title">Cost Breakdown</div>
            <table class="avoid-break">
              <thead>
                <tr>
                  <th>Category / Item</th>
                  <th style="width: 20%;">Type</th>
                  <th style="width: 20%;">Amount (LKR)</th>
                  <th style="width: 12%;">% of Total</th>
                </tr>
              </thead>
              <tbody>
                {{CostBreakdownRows}}
                <tr class="subtotal-row">
                  <td colspan="2"><strong>Total Project Cost</strong></td>
                  <td class="num"><strong>{{TotalProjectCost}}</strong></td>
                  <td class="num"><strong>100%</strong></td>
                </tr>
              </tbody>
            </table>
      
            <!-- Sales & Profitability -->
            <div class="section-title">Sales & Profitability</div>
            <table class="avoid-break">
              <tr><td><strong>Total Sale Value</strong></td><td class="num">{{TotalSaleValue}}</td></tr>
              <tr><td><strong>Discount ({{DiscountPercentage}}%)</strong></td><td class="num">{{DiscountAmount}}</td></tr>
              <tr><td><strong>After Discount Sale Income</strong></td><td class="num">{{AfterDiscountSaleIncome}}</td></tr>
              <tr><td><strong>Total Net Profit</strong></td><td class="num">{{TotalNetProfit}}</td></tr>
              <tr><td><strong>Return on Investment (ROI)</strong></td><td class="num">{{ROI}}%</td></tr>
              <tr><td><strong>Profit Margin</strong></td><td class="num">{{ProfitMargin}}%</td></tr>
              <tr><td><strong>Cost per Perch Developed</strong></td><td class="num">{{CostPerPerchDeveloped}}</td></tr>
            </table>
      
            <!-- Footer -->
            <div class="footer">
              <div class="date-section">
                <p><strong>{{ReportDate}}</strong></p>
                <p><small>Date of Issue</small></p>
              </div>
              <div class="contact-bar">
                <strong>Contact:</strong> 0777 877 666 | 0777 15 555 | sevenseasresidence@outlook.com | sevenseasresidence/facebook.lk<br>
                <strong>No 387B, Vipulasara Mawatha, Hokandara South, Hokandara.</strong><br>
                No 387, Athurugiriya Road, Hokandara North, Hokandara, Malabe<br>
                Contact: 070 3777 000 | 070 3777 666 | 0117 655 566<br>
                Email: info@sevenseasislands.lk | Web: www.sevenseasislands.lk
              </div>
              <div class="disclaimer">
                <div>This is a computer-generated report and does not require a signature</div>
                <div>Report ID: {{ReportID}}</div>
              </div>
            </div>
      
          </div>
        </div>
      
        <script>
          function downloadPDF() {
            const button = document.getElementById('downloadBtn');
            button.disabled = true;
            button.textContent = 'Generating PDF...';
            
            const element = document.getElementById('report-content');
            
            const projectName = '{{ProjectName}}'.replace(/[^a-zA-Z0-9]/g, '_');
            const reportId = '{{ReportID}}'.slice(-6) || 'N/A';
            const filename = \`Feasibility_Report_\${projectName}_\${reportId}.pdf\`;
            
            const opt = {
              margin: [10, 10, 10, 10],
              filename: filename,
              image: { type: 'jpeg', quality: 0.98 },
              html2canvas: { 
                scale: 2,
                useCORS: true,
                allowTaint: true,
                letterRendering: true,
                backgroundColor: '#ffffff',
                width: element.scrollWidth,
                height: element.scrollHeight
              },
              jsPDF: { 
                unit: 'mm', 
                format: 'a4', 
                orientation: 'portrait'
              },
              pagebreak: { 
                mode: ['css', 'legacy'],
                before: '.page-break-before',
                avoid: ['.avoid-break', 'table', 'tr']
              }
            };
            
            html2pdf().set(opt).from(element).save().then(() => {
              button.disabled = false;
              button.textContent = 'Download PDF';
            }).catch((error) => {
              console.error('PDF generation failed:', error);
              button.disabled = false;
              button.textContent = 'Download PDF';
              alert('Failed to generate PDF. Please try again.');
            });
          }
        </script>
      </body>
      </html>
      `

      // Open in new window
      const newWindow = window.open("", "_blank")
      if (newWindow) {
        newWindow.document.write(completeHtml)
        newWindow.document.close()
      } else {
        toast("Please allow popups for this site to view the full agreement.")
      }
    } catch (error) {
      console.error("Error loading agreement template:", error)
      toast("Could not load the agreement template. Please try again.")
    }
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
          <div className="flex h-14 sm:h-16 items-center justify-between px-3 sm:px-4 md:px-6">
            <div className="flex items-center gap-2 md:gap-4">
              <div className="flex items-center">
                <MobileNav />
              </div>
            </div>
            <div className="flex items-center gap-2 sm:gap-3 md:gap-4 flex-1 max-w-md">
              <div className="relative w-full max-w-[140px] sm:max-w-[180px] md:max-w-[240px] lg:max-w-[300px]">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search agreements..."
                  className="w-full pl-8 h-9 sm:h-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Link href="/sites" className="hidden lg:flex">
                <Button size="sm" className="h-9 sm:h-10">
                  <Plus className="mr-2 h-4 w-4" />
                  New Agreement
                </Button>
              </Link>
              <UserNav />
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          <div className="container py-4 sm:py-6 md:py-8 px-3 sm:px-4 md:px-6 lg:px-8">
            <div className="mb-4 sm:mb-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 sm:gap-4">
              <div>
                <h2 className="text-xl sm:text-2xl md:text-3xl font-bold tracking-tight">Agreements</h2>
                <p className="text-sm sm:text-base text-muted-foreground">Manage and view all customer agreements</p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex flex-wrap gap-1 sm:gap-2">
                  <Button
                    variant={statusFilter === "all" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setStatusFilter("all")}
                    className="h-7 sm:h-8 md:h-9 text-xs sm:text-sm px-2 sm:px-3"
                  >
                    All
                  </Button>
                  <Button
                    variant={statusFilter === "Completed" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setStatusFilter("Completed")}
                    className="text-green-600 h-7 sm:h-8 md:h-9 text-xs sm:text-sm px-2 sm:px-3"
                  >
                    Completed
                  </Button>
                  <Button
                    variant={statusFilter === "Signed" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setStatusFilter("Signed")}
                    className="text-blue-600 h-7 sm:h-8 md:h-9 text-xs sm:text-sm px-2 sm:px-3"
                  >
                    Signed
                  </Button>
                  <Button
                    variant={statusFilter === "Reserved" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setStatusFilter("Reserved")}
                    className="text-yellow-600 h-7 sm:h-8 md:h-9 text-xs sm:text-sm px-2 sm:px-3"
                  >
                    Reserved
                  </Button>
                  <Button
                    variant={statusFilter === "Pending" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setStatusFilter("Pending")}
                    className="text-orange-600 h-7 sm:h-8 md:h-9 text-xs sm:text-sm px-2 sm:px-3"
                  >
                    Pending
                  </Button>
                  <Button
                    variant={statusFilter === "Cancelled" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setStatusFilter("Cancelled")}
                    className="text-red-600 h-7 sm:h-8 md:h-9 text-xs sm:text-sm px-2 sm:px-3"
                  >
                    Cancelled
                  </Button>
                </div>

                <div className="flex gap-2">
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        className={cn("justify-start text-left font-normal h-8 sm:h-9 text-xs sm:text-sm", !dateRange && "text-muted-foreground")}
                      >
                        <CalendarIcon className="mr-2 h-3 w-3 sm:h-4 sm:w-4" />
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
                        numberOfMonths={1}
                        className="sm:hidden"
                      />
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
                        className="hidden sm:block"
                      />
                      {dateRange && (
                        <div className="p-3 border-t">
                          <Button
                            variant="outline"
                            size="sm"
                            className="w-full bg-transparent h-8 sm:h-9"
                            onClick={() => setDateRange(undefined)}
                          >
                            Clear dates
                          </Button>
                        </div>
                      )}
                    </PopoverContent>
                  </Popover>

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowAnalytics(!showAnalytics)}
                      className="hidden md:flex h-8 sm:h-9 text-xs sm:text-sm"
                    >
                      <BarChart3 className="mr-2 h-3 w-3 sm:h-4 sm:w-4" />
                      {showAnalytics ? "Hide Analytics" : "Show Analytics"}
                    </Button>
                    <Link href="/agreements/new" className="lg:hidden">
                      <Button size="sm" className="h-8 sm:h-9">
                        <Plus className="h-3 w-3 sm:h-4 sm:w-4" />
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {showAnalytics && (
              <div className="mb-6 sm:mb-8">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base sm:text-lg font-medium">Analytics Dashboard</h3>
                  <Select value={timeRange} onValueChange={setTimeRange}>
                    <SelectTrigger className="w-[140px] sm:w-[180px] h-8 sm:h-10">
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

                <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4">
                  <AnalyticsSummaryCard
                    title="Total Agreements"
                    value={analytics.totalAgreements}
                    icon={<FileText className="h-4 w-4" />}
                    change={analytics.countChange}
                    changeType={
                      analytics.countChange > 0 ? "increase" : analytics.countChange < 0 ? "decrease" : "neutral"
                    }
                  />
                  <AnalyticsSummaryCard
                    title="Total Paid Value"
                    value={`LKR${analytics.totalValue.toLocaleString()}`}
                    icon={<DollarSign className="h-4 w-4" />}
                    change={analytics.valueChange}
                    changeType={
                      analytics.valueChange > 0 ? "increase" : analytics.valueChange < 0 ? "decrease" : "neutral"
                    }
                  />
                  <div className="sm:col-span-2 lg:col-span-2 xl:col-span-2">
                    <div className="mt-4">
                      <PieChartComponent data={statusData} title="Agreements by Status" />
                    </div>
                  </div>
                </div>
              </div>
            )}

            <Tabs defaultValue="all" className="mb-6">
              <div className="overflow-x-auto">
                <TabsList className="inline-flex h-10 items-center justify-start rounded-md bg-muted p-1 text-muted-foreground w-max min-w-full sm:w-auto">
                  <TabsTrigger value="all" className="whitespace-nowrap">All Agreements</TabsTrigger>
                  <TabsTrigger value="completed" className="whitespace-nowrap">Completed</TabsTrigger>
                  <TabsTrigger value="signed" className="whitespace-nowrap">Signed</TabsTrigger>
                  <TabsTrigger value="reserved" className="whitespace-nowrap">Reserved</TabsTrigger>
                  <TabsTrigger value="waiting" className="whitespace-nowrap">Waiting</TabsTrigger>
                  <TabsTrigger value="pending" className="whitespace-nowrap">Pending</TabsTrigger>
                  <TabsTrigger value="cancelled" className="whitespace-nowrap">Cancelled</TabsTrigger>
                </TabsList>
              </div>

              {/* All Agreements Tab */}
              <TabsContent value="all" className="mt-4">
                {isMobile ? (
                  <div className="space-y-4">
                    {isLoading ? (
                      <div className="text-center py-8">
                        <p className="text-muted-foreground">Loading agreements...</p>
                      </div>
                    ) : isError ? (
                      <div className="text-center py-8">
                        <p className="text-destructive mb-2">Failed to load agreements</p>
                        <Button variant="outline" size="sm" onClick={refresh}>
                          Try again
                        </Button>
                      </div>
                    ) : filteredAgreements.length === 0 ? (
                      <div className="text-center py-8">
                        <p className="text-muted-foreground">No agreements found</p>
                      </div>
                    ) : (
                      paginatedAgreements.map((agreement) => (
                        <React.Fragment key={agreement.id}>
                          <AgreementCard
                            agreement={agreement}
                            onView={() => viewAgreementDetails(agreement)}
                            onMouseEnter={() => handleAgreementHover(agreement.id)}
                          />
                          {editingAgreementId === agreement.id && (
                            <Card className="mb-4 overflow-hidden">
                              <CardContent className="p-0">
                                <EditableAgreementRow
                                  agreement={agreement}
                                  onCancel={() => setEditingAgreementId(null)}
                                  onSave={async (updatedAgreement) => {
                                    try {
                                      await updateAgreement(agreement.id, updatedAgreement)
                                      toast("The agreement has been successfully updated.")
                                      setEditingAgreementId(null)
                                      refresh()
                                    } catch (error) {
                                      toast("There was an error updating the agreement. Please try again.")
                                    }
                                  }}
                                />
                              </CardContent>
                            </Card>
                          )}
                        </React.Fragment>
                      ))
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
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {isLoading ? (
                          <TableRow>
                            <TableCell colSpan={7} className="h-24 text-center">
                              Loading agreements...
                            </TableCell>
                          </TableRow>
                        ) : isError ? (
                          <TableRow>
                            <TableCell colSpan={7} className="h-24 text-center">
                              <div className="flex flex-col items-center justify-center">
                                <p className="text-destructive mb-2">Failed to load agreements</p>
                                <Button variant="outline" size="sm" onClick={refresh}>
                                  Try again
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ) : filteredAgreements.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={7} className="h-24 text-center">
                              No agreements found
                            </TableCell>
                          </TableRow>
                        ) : (
                          paginatedAgreements.map((agreement: Agreement) => (
                            <React.Fragment key={agreement.id}>
                              <TableRow
                                onMouseEnter={() => handleAgreementHover(agreement.id)}
                                className={editingAgreementId === agreement.id ? "bg-muted/50" : ""}
                              >
                                <TableCell className="font-medium">{agreement.id}</TableCell>
                                <TableCell>{agreement.buyerId?.fullName || "Unknown"}</TableCell>
                                <TableCell>
                                  {agreement.createdAt ? format(new Date(agreement.createdAt), "MMM d, yyyy") : "N/A"}
                                </TableCell>
                                <TableCell>
                                  Site Name: {agreement?.siteId?.name ?? "Not available"}
                                  <br />
                                  <span className="text-xs text-muted-foreground">
                                    Lots: {agreement.lotIds?.map((lot) => lot?.lotNumber || "N/A").join(", ") || "No lots"}
                                  </span>
                                </TableCell>
                                <TableCell>LKR{agreement.totalPayment?.toLocaleString() || '0'}</TableCell>
                                <TableCell>
                                  <StatusBadge status={agreement.status} />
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
    { module: "main_navigation", submodule: "Agreements", action: "view" }
  ]}
>
                                      <DropdownMenuItem onClick={() => viewAgreementDetails(agreement)}>
                                        <FileText className="mr-2 h-4 w-4" />
                                        View Details
                                      </DropdownMenuItem>
</RoleGuard>
                                      <DropdownMenuItem onClick={() => handleDownload(agreement.id)}>
                                        <Download className="mr-2 h-4 w-4" />
                                        Download
                                      </DropdownMenuItem>
                                      <DropdownMenuSeparator />
                                      <RoleGuard
  requiredPermission={[
    { module: "main_navigation", submodule: "Agreements", action: "update" }
  ]}
>
                                      <DropdownMenuItem
                                        onClick={() =>
                                          setEditingAgreementId(
                                            editingAgreementId === agreement.id ? null : agreement.id,
                                          )
                                        }
                                      >
                                        <Filter className="mr-2 h-4 w-4" />
                                        {editingAgreementId === agreement.id ? "Cancel Edit" : "Edit Agreement"}
                                      </DropdownMenuItem>
</RoleGuard>
                                    </DropdownMenuContent>
                                  </DropdownMenu>
                                </TableCell>
                              </TableRow>
                              {editingAgreementId === agreement.id && (
                                <TableRow>
                                  <TableCell colSpan={7} className="p-0 border-t-0">
                                    <EditableAgreementRow
                                      agreement={agreement}
                                      onCancel={() => setEditingAgreementId(null)}
                                      onSave={async (updatedAgreement) => {
                                        try {
                                          await updateAgreement(agreement.id, updatedAgreement)
                                          toast("The agreement has been successfully updated.")
                                          setEditingAgreementId(null)
                                          refresh()
                                        } catch (error) {
                                          toast("There was an error updating the agreement. Please try again.")
                                        }
                                      }}
                                    />
                                  </TableCell>
                                </TableRow>
                              )}
                            </React.Fragment>
                          ))
                        )}
                      </TableBody>
                    </Table>
                    {!isLoading && !isError && filteredAgreements.length > 0 && (
                      <TablePagination
                        itemsPerPage={itemsPerPage}
                        setItemsPerPage={setItemsPerPage}
                        currentPage={currentPage}
                        setCurrentPage={setCurrentPage}
                        startingItem={(currentPage - 1) * parseInt(itemsPerPage) + 1}
                        endingItem={Math.min(currentPage * parseInt(itemsPerPage), filteredAgreements.length)}
                        totalItems={filteredAgreements.length}
                      />
                    )}
                  </div>
                )}
              </TabsContent>

              {/* Completed Agreements Tab */}
              <TabsContent value="completed" className="mt-4">
                {isMobile ? (
                  <div className="space-y-4">
                    {isLoading ? (
                      <div className="text-center py-8">
                        <p className="text-muted-foreground">Loading agreements...</p>
                      </div>
                    ) : isError ? (
                      <div className="text-center py-8">
                        <p className="text-destructive mb-2">Failed to load agreements</p>
                        <Button variant="outline" size="sm" onClick={refresh}>
                          Try again
                        </Button>
                      </div>
                    ) : getTotalAgreementsByStatus("Completed") === 0 ? (
                      <div className="text-center py-8">
                        <p className="text-muted-foreground">No completed agreements found</p>
                      </div>
                    ) : (
                      getPaginatedAgreementsByStatus("Completed").map((agreement) => (
                          <React.Fragment key={agreement.id}>
                            <AgreementCard
                              agreement={agreement}
                              onView={() => viewAgreementDetails(agreement)}
                              onMouseEnter={() => handleAgreementHover(agreement.id)}
                            />
                            {editingAgreementId === agreement.id && (
                              <Card className="mb-4 overflow-hidden">
                                <CardContent className="p-0">
                                  <EditableAgreementRow
                                    agreement={agreement}
                                    onCancel={() => setEditingAgreementId(null)}
                                    onSave={async (updatedAgreement) => {
                                      try {
                                        await updateAgreement(agreement.id, updatedAgreement)
                                        toast("The agreement has been successfully updated.")
                                        setEditingAgreementId(null)
                                        refresh()
                                      } catch (error) {
                                        toast("There was an error updating the agreement. Please try again.")
                                      }
                                    }}
                                  />
                                </CardContent>
                              </Card>
                            )}
                          </React.Fragment>
                        ))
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
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {isLoading ? (
                          <TableRow>
                            <TableCell colSpan={7} className="h-24 text-center">
                              Loading agreements...
                            </TableCell>
                          </TableRow>
                        ) : isError ? (
                          <TableRow>
                            <TableCell colSpan={7} className="h-24 text-center">
                              <div className="flex flex-col items-center justify-center">
                                <p className="text-destructive mb-2">Failed to load agreements</p>
                                <Button variant="outline" size="sm" onClick={refresh}>
                                  Try again
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ) : getTotalAgreementsByStatus("Completed") === 0 ? (
                          <TableRow>
                            <TableCell colSpan={7} className="h-24 text-center">
                              No completed agreements found
                            </TableCell>
                          </TableRow>
                        ) : (
                          getPaginatedAgreementsByStatus("Completed").map((agreement) => (
                              <React.Fragment key={agreement.id}>
                                <TableRow
                                  onMouseEnter={() => handleAgreementHover(agreement.id)}
                                  className={editingAgreementId === agreement.id ? "bg-muted/50" : ""}
                                >
                                  <TableCell className="font-medium">{agreement.id}</TableCell>
                                  <TableCell>{agreement.buyerId?.fullName || "Unknown"}</TableCell>
                                  <TableCell>
                                    {agreement.createdAt ? format(new Date(agreement.createdAt), "MMM d, yyyy") : "N/A"}
                                  </TableCell>
                                  <TableCell>
                                    Site Name: {agreement?.siteId?.name || "Unknown Project"}
                                    <br />
                                    <span className="text-xs text-muted-foreground">
                                      Lots: {agreement.lotIds?.map((lot) => lot?.lotNumber || "N/A").join(", ") || "No lots"}
                                    </span>
                                  </TableCell>
                                  <TableCell>LKR{agreement.totalPayment.toLocaleString()}</TableCell>
                                  <TableCell>
                                    <StatusBadge status={agreement.status} />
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
    { module: "main_navigation", submodule: "Agreements", action: "view" }
  ]}
>
                                        <DropdownMenuItem onClick={() => viewAgreementDetails(agreement)}>
                                          <FileText className="mr-2 h-4 w-4" />
                                          View Details
                                        </DropdownMenuItem>
</RoleGuard>
                                        <DropdownMenuItem onClick={() => handleDownload(agreement.id)}>
                                          <Download className="mr-2 h-4 w-4" />
                                          Download
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator />
                                        <RoleGuard
  requiredPermission={[
    { module: "main_navigation", submodule: "Agreements", action: "update" }
  ]}
>
                                        <DropdownMenuItem
                                          onClick={() =>
                                            setEditingAgreementId(
                                              editingAgreementId === agreement.id ? null : agreement.id,
                                            )
                                          }
                                        >
                                          <Filter className="mr-2 h-4 w-4" />
                                          {editingAgreementId === agreement.id ? "Cancel Edit" : "Edit Agreement"}
                                        </DropdownMenuItem>
</RoleGuard>
                                      </DropdownMenuContent>
                                    </DropdownMenu>
                                  </TableCell>
                                </TableRow>
                                {editingAgreementId === agreement.id && (
                                  <TableRow>
                                    <TableCell colSpan={7} className="p-0 border-t-0">
                                      <EditableAgreementRow
                                        agreement={agreement}
                                        onCancel={() => setEditingAgreementId(null)}
                                        onSave={async (updatedAgreement) => {
                                          try {
                                            await updateAgreement(agreement.id, updatedAgreement)
                                            toast("The agreement has been successfully updated.")
                                            setEditingAgreementId(null)
                                            refresh()
                                          } catch (error) {
                                            toast("There was an error updating the agreement. Please try again.")
                                          }
                                        }}
                                      />
                                    </TableCell>
                                  </TableRow>
                                )}
                              </React.Fragment>
                            ))
                        )}
                      </TableBody>
                    </Table>
                    {!isLoading && !isError && getTotalAgreementsByStatus("Completed") > 0 && (
                      <TablePagination
                        itemsPerPage={itemsPerPage}
                        setItemsPerPage={setItemsPerPage}
                        currentPage={currentPage}
                        setCurrentPage={setCurrentPage}
                        startingItem={(currentPage - 1) * parseInt(itemsPerPage) + 1}
                        endingItem={Math.min(currentPage * parseInt(itemsPerPage), getTotalAgreementsByStatus("Completed"))}
                        totalItems={getTotalAgreementsByStatus("Completed")}
                      />
                    )}
                  </div>
                )}
              </TabsContent>

              {/* Signed Agreements Tab */}
              <TabsContent value="signed" className="mt-4">
                {isMobile ? (
                  <div className="space-y-4">
                    {isLoading ? (
                      <div className="text-center py-8">
                        <p className="text-muted-foreground">Loading agreements...</p>
                      </div>
                    ) : isError ? (
                      <div className="text-center py-8">
                        <p className="text-destructive mb-2">Failed to load agreements</p>
                        <Button variant="outline" size="sm" onClick={refresh}>
                          Try again
                        </Button>
                      </div>
                    ) : getTotalAgreementsByStatus("Signed") === 0 ? (
                      <div className="text-center py-8">
                        <p className="text-muted-foreground">No signed agreements found</p>
                      </div>
                    ) : (
                      getPaginatedAgreementsByStatus("Signed").map((agreement) => (
                          <React.Fragment key={agreement.id}>
                            <AgreementCard
                              agreement={agreement}
                              onView={() => viewAgreementDetails(agreement)}
                              onMouseEnter={() => handleAgreementHover(agreement.id)}
                            />
                            {editingAgreementId === agreement.id && (
                              <Card className="mb-4 overflow-hidden">
                                <CardContent className="p-0">
                                  <EditableAgreementRow
                                    agreement={agreement}
                                    onCancel={() => setEditingAgreementId(null)}
                                    onSave={async (updatedAgreement) => {
                                      try {
                                        await updateAgreement(agreement.id, updatedAgreement)
                                        toast("The agreement has been successfully updated.")
                                        setEditingAgreementId(null)
                                        refresh()
                                      } catch (error) {
                                        toast("There was an error updating the agreement. Please try again.")
                                      }
                                    }}
                                  />
                                </CardContent>
                              </Card>
                            )}
                          </React.Fragment>
                        ))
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
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {isLoading ? (
                          <TableRow>
                            <TableCell colSpan={7} className="h-24 text-center">
                              Loading agreements...
                            </TableCell>
                          </TableRow>
                        ) : isError ? (
                          <TableRow>
                            <TableCell colSpan={7} className="h-24 text-center">
                              <div className="flex flex-col items-center justify-center">
                                <p className="text-destructive mb-2">Failed to load agreements</p>
                                <Button variant="outline" size="sm" onClick={refresh}>
                                  Try again
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ) : getTotalAgreementsByStatus("Signed") === 0 ? (
                          <TableRow>
                            <TableCell colSpan={7} className="h-24 text-center">
                              No signed agreements found
                            </TableCell>
                          </TableRow>
                        ) : (
                          getPaginatedAgreementsByStatus("Signed").map((agreement) => (
                              <React.Fragment key={agreement.id}>
                                <TableRow
                                  onMouseEnter={() => handleAgreementHover(agreement.id)}
                                  className={editingAgreementId === agreement.id ? "bg-muted/50" : ""}
                                >
                                  <TableCell className="font-medium">{agreement.id}</TableCell>
                                  <TableCell>{agreement.buyerId?.fullName || "Unknown"}</TableCell>
                                  <TableCell>
                                    {agreement.createdAt ? format(new Date(agreement.createdAt), "MMM d, yyyy") : "N/A"}
                                  </TableCell>
                                  <TableCell>
                                    Site Name: {agreement.siteId?.name || "Unknown Project"}
                                    <br />
                                    <span className="text-xs text-muted-foreground">
                                      Lots: {agreement.lotIds?.map((lot) => lot?.lotNumber || "N/A").join(", ") || "No lots"}
                                    </span>
                                  </TableCell>
                                  <TableCell>LKR{agreement.totalPayment.toLocaleString()}</TableCell>
                                  <TableCell>
                                    <StatusBadge status={agreement.status} />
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
    { module: "main_navigation", submodule: "Agreements", action: "view" }
  ]}
>
                                        <DropdownMenuItem onClick={() => viewAgreementDetails(agreement)}>
                                          <FileText className="mr-2 h-4 w-4" />
                                          View Details
                                        </DropdownMenuItem>
</RoleGuard>
                                        <DropdownMenuItem onClick={() => handleDownload(agreement.id)}>
                                          <Download className="mr-2 h-4 w-4" />
                                          Download
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator />
                                        <RoleGuard
  requiredPermission={[
    { module: "main_navigation", submodule: "Agreements", action: "update" }
  ]}
>
                                        <DropdownMenuItem
                                          onClick={() =>
                                            setEditingAgreementId(
                                              editingAgreementId === agreement.id ? null : agreement.id,
                                            )
                                          }
                                        >
                                          <Filter className="mr-2 h-4 w-4" />
                                          {editingAgreementId === agreement.id ? "Cancel Edit" : "Edit Agreement"}
                                        </DropdownMenuItem>
</RoleGuard>
                                      </DropdownMenuContent>
                                    </DropdownMenu>
                                  </TableCell>
                                </TableRow>
                                {editingAgreementId === agreement.id && (
                                  <TableRow>
                                    <TableCell colSpan={7} className="p-0 border-t-0">
                                      <EditableAgreementRow
                                        agreement={agreement}
                                        onCancel={() => setEditingAgreementId(null)}
                                        onSave={async (updatedAgreement) => {
                                          try {
                                            await updateAgreement(agreement.id, updatedAgreement)
                                            toast("The agreement has been successfully updated.")
                                            setEditingAgreementId(null)
                                            refresh()
                                          } catch (error) {
                                            toast("There was an error updating the agreement. Please try again.")
                                          }
                                        }}
                                      />
                                    </TableCell>
                                  </TableRow>
                                )}
                              </React.Fragment>
                            ))
                        )}
                      </TableBody>
                    </Table>
                    {!isLoading && !isError && getTotalAgreementsByStatus("Signed") > 0 && (
                      <TablePagination
                        itemsPerPage={itemsPerPage}
                        setItemsPerPage={setItemsPerPage}
                        currentPage={currentPage}
                        setCurrentPage={setCurrentPage}
                        startingItem={(currentPage - 1) * parseInt(itemsPerPage) + 1}
                        endingItem={Math.min(currentPage * parseInt(itemsPerPage), getTotalAgreementsByStatus("Signed"))}
                        totalItems={getTotalAgreementsByStatus("Signed")}
                      />
                    )}
                  </div>
                )}
              </TabsContent>

              {/* Reserved Agreements Tab */}
              <TabsContent value="reserved" className="mt-4">
                {isMobile ? (
                  <div className="space-y-4">
                    {isLoading ? (
                      <div className="text-center py-8">
                        <p className="text-muted-foreground">Loading agreements...</p>
                      </div>
                    ) : isError ? (
                      <div className="text-center py-8">
                        <p className="text-destructive mb-2">Failed to load agreements</p>
                        <Button variant="outline" size="sm" onClick={refresh}>
                          Try again
                        </Button>
                      </div>
                    ) : getTotalAgreementsByStatus("Reserved") === 0 ? (
                      <div className="text-center py-8">
                        <p className="text-muted-foreground">No reserved agreements found</p>
                      </div>
                    ) : (
                      getPaginatedAgreementsByStatus("Reserved").map((agreement) => (
                          <React.Fragment key={agreement.id}>
                            <AgreementCard
                              agreement={agreement}
                              onView={() => viewAgreementDetails(agreement)}
                              onMouseEnter={() => handleAgreementHover(agreement.id)}
                            />
                            {editingAgreementId === agreement.id && (
                              <Card className="mb-4 overflow-hidden">
                                <CardContent className="p-0">
                                  <EditableAgreementRow
                                    agreement={agreement}
                                    onCancel={() => setEditingAgreementId(null)}
                                    onSave={async (updatedAgreement) => {
                                      try {
                                        await updateAgreement(agreement.id, updatedAgreement)
                                        toast( "The agreement has been successfully updated.")
                                        setEditingAgreementId(null)
                                        refresh()
                                      } catch (error) {
                                        toast("There was an error updating the agreement. Please try again.")
                                      }
                                    }}
                                  />
                                </CardContent>
                              </Card>
                            )}
                          </React.Fragment>
                        ))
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
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {isLoading ? (
                          <TableRow>
                            <TableCell colSpan={7} className="h-24 text-center">
                              Loading agreements...
                            </TableCell>
                          </TableRow>
                        ) : isError ? (
                          <TableRow>
                            <TableCell colSpan={7} className="h-24 text-center">
                              <div className="flex flex-col items-center justify-center">
                                <p className="text-destructive mb-2">Failed to load agreements</p>
                                <Button variant="outline" size="sm" onClick={refresh}>
                                  Try again
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ) : getTotalAgreementsByStatus("Reserved") === 0 ? (
                          <TableRow>
                            <TableCell colSpan={7} className="h-24 text-center">
                              No reserved agreements found
                            </TableCell>
                          </TableRow>
                        ) : (
                          getPaginatedAgreementsByStatus("Reserved").map((agreement) => (
                              <React.Fragment key={agreement.id}>
                                <TableRow
                                  onMouseEnter={() => handleAgreementHover(agreement.id)}
                                  className={editingAgreementId === agreement.id ? "bg-muted/50" : ""}
                                >
                                  <TableCell className="font-medium">{agreement.id}</TableCell>
                                  <TableCell>{agreement.buyerId?.fullName || "Unknown"}</TableCell>
                                  <TableCell>
                                    {agreement.createdAt ? format(new Date(agreement.createdAt), "MMM d, yyyy") : "N/A"}
                                  </TableCell>
                                  <TableCell>
                                    Site Name: {agreement.siteId?.name || "Unknown Project"}
                                    <br />
                                    <span className="text-xs text-muted-foreground">
                                      Lots: {agreement.lotIds?.map((lot) => lot?.lotNumber || "N/A").join(", ") || "No lots"}
                                    </span>
                                  </TableCell>
                                  <TableCell>LKR{agreement.totalPayment.toLocaleString()}</TableCell>
                                  <TableCell>
                                    <StatusBadge status={agreement.status} />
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
    { module: "main_navigation", submodule: "Agreements", action: "view" }
  ]}
>
                                        <DropdownMenuItem onClick={() => viewAgreementDetails(agreement)}>
                                          <FileText className="mr-2 h-4 w-4" />
                                          View Details
                                        </DropdownMenuItem>
</RoleGuard>
                                        <DropdownMenuItem onClick={() => handleDownload(agreement.id)}>
                                          <Download className="mr-2 h-4 w-4" />
                                          Download
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator />
                                        <RoleGuard
  requiredPermission={[
    { module: "main_navigation", submodule: "Agreements", action: "update" }
  ]}
>
                                        <DropdownMenuItem
                                          onClick={() =>
                                            setEditingAgreementId(
                                              editingAgreementId === agreement.id ? null : agreement.id,
                                            )
                                          }
                                        >
                                          <Filter className="mr-2 h-4 w-4" />
                                          {editingAgreementId === agreement.id ? "Cancel Edit" : "Edit Agreement"}
                                        </DropdownMenuItem></RoleGuard>
                                      </DropdownMenuContent>
                                    </DropdownMenu>
                                  </TableCell>
                                </TableRow>
                                {editingAgreementId === agreement.id && (
                                  <TableRow>
                                    <TableCell colSpan={7} className="p-0 border-t-0">
                                      <EditableAgreementRow
                                        agreement={agreement}
                                        onCancel={() => setEditingAgreementId(null)}
                                        onSave={async (updatedAgreement) => {
                                          try {
                                            await updateAgreement(agreement.id, updatedAgreement)
                                            toast("The agreement has been successfully updated.")
                                            setEditingAgreementId(null)
                                            refresh()
                                          } catch (error) {
                                            toast("There was an error updating the agreement. Please try again.")
                                          }
                                        }}
                                      />
                                    </TableCell>
                                  </TableRow>
                                )}
                              </React.Fragment>
                            ))
                        )}
                      </TableBody>
                    </Table>
                    {!isLoading && !isError && getTotalAgreementsByStatus("Reserved") > 0 && (
                      <TablePagination
                        itemsPerPage={itemsPerPage}
                        setItemsPerPage={setItemsPerPage}
                        currentPage={currentPage}
                        setCurrentPage={setCurrentPage}
                        startingItem={(currentPage - 1) * parseInt(itemsPerPage) + 1}
                        endingItem={Math.min(currentPage * parseInt(itemsPerPage), getTotalAgreementsByStatus("Reserved"))}
                        totalItems={getTotalAgreementsByStatus("Reserved")}
                      />
                    )}
                  </div>
                )}
              </TabsContent>

              {/* Cancelled Agreements Tab */}
              <TabsContent value="cancelled" className="mt-4">
                {isMobile ? (
                  <div className="space-y-4">
                    {isLoading ? (
                      <div className="text-center py-8">
                        <p className="text-muted-foreground">Loading agreements...</p>
                      </div>
                    ) : isError ? (
                      <div className="text-center py-8">
                        <p className="text-destructive mb-2">Failed to load agreements</p>
                        <Button variant="outline" size="sm" onClick={refresh}>
                          Try again
                        </Button>
                      </div>
                    ) : getTotalAgreementsByStatus("Cancelled") === 0 ? (
                      <div className="text-center py-8">
                        <p className="text-muted-foreground">No cancelled agreements found</p>
                      </div>
                    ) : (
                      getPaginatedAgreementsByStatus("Cancelled").map((agreement) => (
                          <React.Fragment key={agreement.id}>
                            <AgreementCard
                              agreement={agreement}
                              onView={() => viewAgreementDetails(agreement)}
                              onMouseEnter={() => handleAgreementHover(agreement.id)}
                            />
                            {editingAgreementId === agreement.id && (
                              <Card className="mb-4 overflow-hidden">
                                <CardContent className="p-0">
                                  <EditableAgreementRow
                                    agreement={agreement}
                                    onCancel={() => setEditingAgreementId(null)}
                                    onSave={async (updatedAgreement) => {
                                      try {
                                        await updateAgreement(agreement.id, updatedAgreement)
                                        toast("The agreement has been successfully updated.")
                                        setEditingAgreementId(null)
                                        refresh()
                                      } catch (error) {
                                        toast("There was an error updating the agreement. Please try again.")
                                      }
                                    }}
                                  />
                                </CardContent>
                              </Card>
                            )}
                          </React.Fragment>
                        ))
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
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {isLoading ? (
                          <TableRow>
                            <TableCell colSpan={7} className="h-24 text-center">
                              Loading agreements...
                            </TableCell>
                          </TableRow>
                        ) : isError ? (
                          <TableRow>
                            <TableCell colSpan={7} className="h-24 text-center">
                              <div className="flex flex-col items-center justify-center">
                                <p className="text-destructive mb-2">Failed to load agreements</p>
                                <Button variant="outline" size="sm" onClick={refresh}>
                                  Try
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ) : getTotalAgreementsByStatus("Cancelled") === 0 ? (
                          <TableRow>
                            <TableCell colSpan={7} className="h-24 text-center">
                              No cancelled agreements found
                            </TableCell>
                          </TableRow>
                        ) : (
                          getPaginatedAgreementsByStatus("Cancelled").map((agreement) => (
                              <React.Fragment key={agreement.id}>
                                <TableRow
                                  onMouseEnter={() => handleAgreementHover(agreement.id)}
                                  className={editingAgreementId === agreement.id ? "bg-muted/50" : ""}
                                >
                                  <TableCell className="font-medium">{agreement.id}</TableCell>
                                  <TableCell>{agreement.buyerId?.fullName || "Unknown"}</TableCell>
                                  <TableCell>
                                    {agreement.createdAt ? format(new Date(agreement.createdAt), "MMM d, yyyy") : "N/A"}
                                  </TableCell>
                                  <TableCell>
                                    Site Name: {agreement.siteId?.name || "Unknown Project"}
                                    <br />
                                    <span className="text-xs text-muted-foreground">
                                      Lots: {agreement.lotIds?.map((lot) => lot?.lotNumber || "N/A").join(", ") || "No lots"}
                                    </span>
                                  </TableCell>
                                  <TableCell>LKR{agreement.totalPayment.toLocaleString()}</TableCell>
                                  <TableCell>
                                    <StatusBadge status={agreement.status} />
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
    { module: "main_navigation", submodule: "Agreements", action: "view" }
  ]}
>
                                        <DropdownMenuItem onClick={() => viewAgreementDetails(agreement)}>
                                          <FileText className="mr-2 h-4 w-4" />
                                          View Details
                                        </DropdownMenuItem>
</RoleGuard>
                                        <DropdownMenuItem onClick={() => handleDownload(agreement.id)}>
                                          <Download className="mr-2 h-4 w-4" />
                                          Download
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator />
                                        <RoleGuard
  requiredPermission={[
    { module: "main_navigation", submodule: "Agreements", action: "update" }
  ]}
>
                                        <DropdownMenuItem
                                          onClick={() =>
                                            setEditingAgreementId(
                                              editingAgreementId === agreement.id ? null : agreement.id,
                                            )
                                          }
                                        >
                                          <Filter className="mr-2 h-4 w-4" />
                                          {editingAgreementId === agreement.id ? "Cancel Edit" : "Edit Agreement"}
                                        </DropdownMenuItem>
                                        </RoleGuard>
                                      </DropdownMenuContent>
                                    </DropdownMenu>
                                  </TableCell>
                                </TableRow>
                                {editingAgreementId === agreement.id && (
                                  <TableRow>
                                    <TableCell colSpan={7} className="p-0 border-t-0">
                                      <EditableAgreementRow
                                        agreement={agreement}
                                        onCancel={() => setEditingAgreementId(null)}
                                        onSave={async (updatedAgreement) => {
                                          try {
                                            await updateAgreement(agreement.id, updatedAgreement)
                                            toast(
                                              // id: "updated",
                                              
                                               "The agreement has been successfully updated.")
                                            setEditingAgreementId(null)
                                            refresh()
                                          } catch (error) {
                                            toast(
                                              // id: "error",
                                              
                                              
                                                "There was an error updating the agreement. Please try again.")
                                          }
                                        }}
                                      />
                                    </TableCell>
                                  </TableRow>
                                )}
                              </React.Fragment>
                            ))
                        )}
                      </TableBody>
                    </Table>
                    {!isLoading && !isError && getTotalAgreementsByStatus("Cancelled") > 0 && (
                      <TablePagination
                        itemsPerPage={itemsPerPage}
                        setItemsPerPage={setItemsPerPage}
                        currentPage={currentPage}
                        setCurrentPage={setCurrentPage}
                        startingItem={(currentPage - 1) * parseInt(itemsPerPage) + 1}
                        endingItem={Math.min(currentPage * parseInt(itemsPerPage), getTotalAgreementsByStatus("Cancelled"))}
                        totalItems={getTotalAgreementsByStatus("Cancelled")}
                      />
                    )}
                  </div>
                )}
              </TabsContent>

              {/* Waiting Agreements Tab */}
              <TabsContent value="waiting" className="mt-4">
                {isMobile ? (
                  <div className="space-y-4">
                    {isLoading ? (
                      <div className="text-center py-8">
                        <p className="text-muted-foreground">Loading agreements...</p>
                      </div>
                    ) : isError ? (
                      <div className="text-center py-8">
                        <p className="text-destructive mb-2">Failed to load agreements</p>
                        <Button variant="outline" size="sm" onClick={refresh}>
                          Try again
                        </Button>
                      </div>
                    ) : getTotalAgreementsByStatus("Waiting") === 0 ? (
                      <div className="text-center py-8">
                        <p className="text-muted-foreground">No waiting agreements found</p>
                      </div>
                    ) : (
                      getPaginatedAgreementsByStatus("Waiting").map((agreement) => (
                          <React.Fragment key={agreement.id}>
                            <AgreementCard
                              agreement={agreement}
                              onView={() => viewAgreementDetails(agreement)}
                              onMouseEnter={() => handleAgreementHover(agreement.id)}
                            />
                            {editingAgreementId === agreement.id && (
                              <Card className="mb-4 overflow-hidden">
                                <CardContent className="p-0">
                                  <EditableAgreementRow
                                    agreement={agreement}
                                    onCancel={() => setEditingAgreementId(null)}
                                    onSave={async (updatedAgreement) => {
                                      try {
                                        await updateAgreement(agreement.id, updatedAgreement)
                                        toast("The agreement has been successfully updated.")
                                        setEditingAgreementId(null)
                                        refresh()
                                      } catch (error) {
                                        toast("There was an error updating the agreement. Please try again.")
                                      }
                                    }}
                                  />
                                </CardContent>
                              </Card>
                            )}
                          </React.Fragment>
                        ))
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
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {isLoading ? (
                          <TableRow>
                            <TableCell colSpan={7} className="h-24 text-center">
                              Loading agreements...
                            </TableCell>
                          </TableRow>
                        ) : isError ? (
                          <TableRow>
                            <TableCell colSpan={7} className="h-24 text-center">
                              <div className="flex flex-col items-center justify-center">
                                <p className="text-destructive mb-2">Failed to load agreements</p>
                                <Button variant="outline" size="sm" onClick={refresh}>
                                  Try again
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ) : getTotalAgreementsByStatus("Waiting") === 0 ? (
                          <TableRow>
                            <TableCell colSpan={7} className="h-24 text-center">
                              No waiting agreements found
                            </TableCell>
                          </TableRow>
                        ) : (
                          getPaginatedAgreementsByStatus("Waiting").map((agreement) => (
                              <React.Fragment key={agreement.id}>
                                <TableRow
                                  onMouseEnter={() => handleAgreementHover(agreement.id)}
                                  className={editingAgreementId === agreement.id ? "bg-muted/50" : ""}
                                >
                                  <TableCell className="font-medium">{agreement.id}</TableCell>
                                  <TableCell>{agreement.buyerId?.fullName || "Unknown"}</TableCell>
                                  <TableCell>
                                    {agreement.createdAt ? format(new Date(agreement.createdAt), "MMM d, yyyy") : "N/A"}
                                  </TableCell>
                                  <TableCell>
                                    Site Name: {agreement.siteId?.name || "Unknown Project"}
                                    <br />
                                    <span className="text-xs text-muted-foreground">
                                      Lots: {agreement.lotIds?.map((lot) => lot?.lotNumber || "N/A").join(", ") || "No lots"}
                                    </span>
                                  </TableCell>
                                  <TableCell>LKR{agreement.totalPayment.toLocaleString()}</TableCell>
                                  <TableCell>
                                    <StatusBadge status={agreement.status} />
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
                                            { module: "main_navigation", submodule: "Agreements", action: "view" }
                                          ]}
                                        >
                                          <DropdownMenuItem onClick={() => viewAgreementDetails(agreement)}>
                                            <FileText className="mr-2 h-4 w-4" />
                                            View Details
                                          </DropdownMenuItem>
                                        </RoleGuard>
                                        <DropdownMenuItem onClick={() => handleDownload(agreement.id)}>
                                          <Download className="mr-2 h-4 w-4" />
                                          Download
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator />
                                        <RoleGuard
                                          requiredPermission={[
                                            { module: "main_navigation", submodule: "Agreements", action: "update" }
                                          ]}
                                        >
                                          <DropdownMenuItem
                                            onClick={() =>
                                              setEditingAgreementId(
                                                editingAgreementId === agreement.id ? null : agreement.id,
                                              )
                                            }
                                          >
                                            <Filter className="mr-2 h-4 w-4" />
                                            {editingAgreementId === agreement.id ? "Cancel Edit" : "Edit Agreement"}
                                          </DropdownMenuItem>
                                        </RoleGuard>
                                      </DropdownMenuContent>
                                    </DropdownMenu>
                                  </TableCell>
                                </TableRow>
                                {editingAgreementId === agreement.id && (
                                  <TableRow>
                                    <TableCell colSpan={7} className="p-0 border-t-0">
                                      <EditableAgreementRow
                                        agreement={agreement}
                                        onCancel={() => setEditingAgreementId(null)}
                                        onSave={async (updatedAgreement) => {
                                          try {
                                            await updateAgreement(agreement.id, updatedAgreement)
                                            toast("The agreement has been successfully updated.")
                                            setEditingAgreementId(null)
                                            refresh()
                                          } catch (error) {
                                            toast("There was an error updating the agreement. Please try again.")
                                          }
                                        }}
                                      />
                                    </TableCell>
                                  </TableRow>
                                )}
                              </React.Fragment>
                            ))
                        )}
                      </TableBody>
                    </Table>
                    {!isLoading && !isError && getTotalAgreementsByStatus("Waiting") > 0 && (
                      <TablePagination
                        itemsPerPage={itemsPerPage}
                        setItemsPerPage={setItemsPerPage}
                        currentPage={currentPage}
                        setCurrentPage={setCurrentPage}
                        startingItem={(currentPage - 1) * parseInt(itemsPerPage) + 1}
                        endingItem={Math.min(currentPage * parseInt(itemsPerPage), getTotalAgreementsByStatus("Waiting"))}
                        totalItems={getTotalAgreementsByStatus("Waiting")}
                      />
                    )}
                  </div>
                )}
              </TabsContent>

              {/* Pending Agreements Tab */}
              <TabsContent value="pending" className="mt-4">
                {isMobile ? (
                  <div className="space-y-4">
                    {isLoading ? (
                      <div className="text-center py-8">
                        <p className="text-muted-foreground">Loading agreements...</p>
                      </div>
                    ) : isError ? (
                      <div className="text-center py-8">
                        <p className="text-destructive mb-2">Failed to load agreements</p>
                        <Button variant="outline" size="sm" onClick={refresh}>
                          Try again
                        </Button>
                      </div>
                    ) : getTotalAgreementsByStatus("Pending") === 0 ? (
                      <div className="text-center py-8">
                        <p className="text-muted-foreground">No pending agreements found</p>
                      </div>
                    ) : (
                      getPaginatedAgreementsByStatus("Pending").map((agreement) => (
                          <React.Fragment key={agreement.id}>
                            <AgreementCard
                              agreement={agreement}
                              onView={() => viewAgreementDetails(agreement)}
                              onMouseEnter={() => handleAgreementHover(agreement.id)}
                            />
                            {editingAgreementId === agreement.id && (
                              <Card className="mb-4 overflow-hidden">
                                <CardContent className="p-0">
                                  <EditableAgreementRow
                                    agreement={agreement}
                                    onCancel={() => setEditingAgreementId(null)}
                                    onSave={async (updatedAgreement) => {
                                      try {
                                        await updateAgreement(agreement.id, updatedAgreement)
                                        toast(
                                          // id: "updated",
                                          
                                           "The agreement has been successfully updated."
                                        )
                                        setEditingAgreementId(null)
                                        refresh()
                                      } catch (error) {
                                        toast(
                                          // id: "error",
                                          
                                           "There was an error updating the agreement. Please try again.")
                                      }
                                    }}
                                  />
                                </CardContent>
                              </Card>
                            )}
                          </React.Fragment>
                        ))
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
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {isLoading ? (
                          <TableRow>
                            <TableCell colSpan={7} className="h-24 text-center">
                              Loading agreements...
                            </TableCell>
                          </TableRow>
                        ) : isError ? (
                          <TableRow>
                            <TableCell colSpan={7} className="h-24 text-center">
                              <div className="flex flex-col items-center justify-center">
                                <p className="text-destructive mb-2">Failed to load agreements</p>
                                <Button variant="outline" size="sm" onClick={refresh}>
                                  Try again
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ) : getTotalAgreementsByStatus("Pending") === 0 ? (
                          <TableRow>
                            <TableCell colSpan={7} className="h-24 text-center">
                              No pending agreements found
                            </TableCell>
                          </TableRow>
                        ) : (
                          getPaginatedAgreementsByStatus("Pending").map((agreement) => (
                              <React.Fragment key={agreement.id}>
                                <TableRow
                                  onMouseEnter={() => handleAgreementHover(agreement.id)}
                                  className={editingAgreementId === agreement.id ? "bg-muted/50" : ""}
                                >
                                  <TableCell className="font-medium">{agreement.id}</TableCell>
                                  <TableCell>{agreement.buyerId?.fullName || "Unknown"}</TableCell>
                                  <TableCell>
                                    {agreement.createdAt ? format(new Date(agreement.createdAt), "MMM d, yyyy") : "N/A"}
                                  </TableCell>
                                  <TableCell>
                                    Site Name: {agreement?.siteId?.name ?? "Not available"}
                                    <br />
                                    <span className="text-xs text-muted-foreground">
                                      Lots: {agreement.lotIds?.map((lot) => lot?.lotNumber || "N/A").join(", ") || "No lots"}
                                    </span>
                                  </TableCell>
                                  <TableCell>LKR{agreement.totalPayment.toLocaleString()}</TableCell>
                                  <TableCell>
                                    <StatusBadge status={agreement.status} />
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
    { module: "main_navigation", submodule: "Agreements", action: "view" }
  ]}
>
                                        <DropdownMenuItem onClick={() => viewAgreementDetails(agreement)}>
                                          <FileText className="mr-2 h-4 w-4" />
                                          View Details
                                        </DropdownMenuItem>
                                        </RoleGuard>
                                        <DropdownMenuItem onClick={() => handleDownload(agreement.id)}>
                                          <Download className="mr-2 h-4 w-4" />
                                          Download
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator />
                                        <RoleGuard
  requiredPermission={[
    { module: "main_navigation", submodule: "Agreements", action: "update" }
  ]}
>
                                        <DropdownMenuItem
                                          onClick={() =>
                                            setEditingAgreementId(
                                              editingAgreementId === agreement.id ? null : agreement.id,
                                            )
                                          }
                                        >
                                          <Filter className="mr-2 h-4 w-4" />
                                          {editingAgreementId === agreement.id ? "Cancel Edit" : "Edit Agreement"}
                                        </DropdownMenuItem>
                                        </RoleGuard>
                                      </DropdownMenuContent>
                                    </DropdownMenu>
                                  </TableCell>
                                </TableRow>
                                {editingAgreementId === agreement.id && (
                                  <TableRow>
                                    <TableCell colSpan={7} className="p-0 border-t-0">
                                      <EditableAgreementRow
                                        agreement={agreement}
                                        onCancel={() => setEditingAgreementId(null)}
                                        onSave={async (updatedAgreement) => {
                                          try {
                                            await updateAgreement(agreement.id, updatedAgreement)
                                            toast(
                                              // id: "updated",
                                              
                                               "The agreement has been successfully updated."
                                            )
                                            setEditingAgreementId(null)
                                            refresh()
                                          } catch (error) {
                                            toast(
                                              // id: "error",
                                              
                                              
                                                "There was an error updating the agreement. Please try again."
                                              
                                          )
                                          }
                                        }}
                                      />
                                    </TableCell>
                                  </TableRow>
                                )}
                              </React.Fragment>
                            ))
                        )}
                      </TableBody>
                    </Table>
                    {!isLoading && !isError && getTotalAgreementsByStatus("Pending") > 0 && (
                      <TablePagination
                        itemsPerPage={itemsPerPage}
                        setItemsPerPage={setItemsPerPage}
                        currentPage={currentPage}
                        setCurrentPage={setCurrentPage}
                        startingItem={(currentPage - 1) * parseInt(itemsPerPage) + 1}
                        endingItem={Math.min(currentPage * parseInt(itemsPerPage), getTotalAgreementsByStatus("Pending"))}
                        totalItems={getTotalAgreementsByStatus("Pending")}
                      />
                    )}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>

      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="sm:max-w-[700px]">
          <DialogHeader>
            <DialogTitle>Agreement {selectedAgreement?.id}</DialogTitle>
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
    </div>
  )
}
