"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import type React from "react"
// import { useRouter } from 'next/router'
import { useAgreements } from "@/contexts/agreement-context"
import { useAuth } from "@/contexts/auth-context"
import { UserProvider } from "@/contexts/user-context"
import { useMediaQuery } from "@/hooks/use-media-query"

import type { Discount } from "@/types/Discount"
import { addDays, addMonths, format, isBefore, parseISO } from "date-fns"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"

// Safe date formatting function
function safeFormatDate(date: Date | string | null | undefined, formatString: string): string {
  if (!date) {
    return ''
  }
  
  let dateObj: Date
  
  if (typeof date === 'string') {
    dateObj = new Date(date)
  } else {
    dateObj = date
  }
  
  if (isNaN(dateObj.getTime())) {
    return ''
  }
  
  try {
    return format(dateObj, formatString)
  } catch (error) {
    return ''
  }
}

import { useDiscounts } from "@/hooks/use-discounts"
import type { InstallmentWithError as Installment, Agreement } from "@/types/Agreement"
import {
    AlertCircleIcon,
    CalendarIcon,
    DollarSignIcon,
    HomeIcon,
    PlusCircleIcon,
    XCircleIcon
} from "lucide-react"





interface AgreementFormProps {

    readonly onClose: () => void
   
    readonly agreement?: any
    readonly selectedUser?: any


}

export function AgreementFormEdit(props: AgreementFormProps) {
    return (
        <UserProvider>
            <AgreementFormContent {...props} />
        </UserProvider>
    )
}

function formatNumber(value: string) {
    const num = Number.parseFloat(value.replace(/,/g, ""))
    if (isNaN(num)) return ""
    return num.toLocaleString()
}

// Helper function to safely convert date strings/objects
function safeParseDate(date: string | Date | undefined, fallback: Date): Date {
    if (!date) return fallback
    if (date instanceof Date) return date
    try {
        return parseISO(date)
    } catch {
        return fallback
    }
}

// Helper function to convert date to ISO string while preserving local date (no timezone shift)
function dateToLocalISOString(date: Date): string {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')

    // Set time to start of day in local timezone
    return `${year}-${month}-${day}T00:00:00.000Z`
}



function AgreementFormContent({ agreement, onClose, selectedUser }: AgreementFormProps) {


    console.log(agreement);


    const siteId = agreement?.siteId._id || ""


    const advancePaymentDate = agreement?.installments.find((i: any) => i.type === 'advancedpayment')?.date

    const downPaymentDate = agreement?.installments.find((i: any) => i.type === 'downpayment')?.date

    const extraDiscount = agreement?.extraDiscount || 0
    const paymentType = "custom"
    const { hasPermission } = useAuth()
    const { createAgreement , updateAgreement } = useAgreements()

    const { discounts: siteDiscounts, isLoading: siteDiscountsLoading } = useDiscounts({
        siteId,
        prefetch: true,
    })

    const { discounts: globalDiscounts, isLoading: globalDiscountsLoading } = useDiscounts({
        siteId: "null",
        prefetch: true,
    })

    const canCreateUser = true
    const canViewUsers = true

    const [customerName, setCustomerName] = useState(selectedUser?.fullName || "")
    const [advancePayment, setAdvancePayment] = useState<number>(agreement?.advancedPayment || 0)

    const [downPayment, setDownPayment] = useState<number>(agreement?.downPayment || 0)


    const [installments, setInstallments] = useState<Installment[]>(
        agreement?.installments?.map((installment: any) => ({
            ...installment,
            date: typeof installment.date === 'string' ? safeParseDate(installment.date, new Date()) : installment.date
        })) || []
    )
    const [isFormValid, setIsFormValid] = useState(false)
    const [formErrors, setFormErrors] = useState<{
        customerName?: string
        advancePayment?: string
        downPayment?: string
        extraDiscount?: string
        installments?: string
        planStartDate?: string
        planMonths?: string
        advancePaymentDate?: string
        downPaymentDate?: string
    }>({})

    const [planStartDate, setPlanStartDate] = useState<Date>(
        safeParseDate(new Date(), addDays(new Date(), 30))
    )
    const [planMonths, setPlanMonths] = useState<number>(12)

    const [userSuggestions, setUserSuggestions] = useState<any[]>([])
    const [showSuggestions, setShowSuggestions] = useState(false)

    const [selectedUserId, setSelectedUserId] = useState<string | null>(selectedUser?._id || null)






    const [customPaymentPeriods, setCustomPaymentPeriods] = useState<
        {
            amount: number
            months: number
            id: string
        }[]
    >([])
    const [newCustomPeriod, setNewCustomPeriod] = useState({
        amount: 0,
        months: 1,
    })
    const [remainderMonths, setRemainderMonths] = useState(1)

    const suggestionRef = useRef<HTMLDivElement>(null)
    const isMobile = useMediaQuery("(max-width: 640px)")
    const today = format(new Date(), "yyyy-MM-dd")



    // Handle clicking outside suggestions dropdown
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (suggestionRef.current && !suggestionRef.current.contains(event.target as Node)) {
                setShowSuggestions(false)
            }
        }

        if (showSuggestions) {
            document.addEventListener("mousedown", handleClickOutside)
            return () => document.removeEventListener("mousedown", handleClickOutside)
        }
    }, [showSuggestions])

    const totalLandValue = agreement?.totalBeforeDiscount || 0

    const combinedPaymentPercentage = useMemo(
        () => (totalLandValue > 0 ? ((advancePayment + downPayment) / totalLandValue) * 100 : 0),
        [totalLandValue, advancePayment, downPayment],
    )

    const remainingAmount = useMemo(
        () => Math.max(0, totalLandValue - downPayment),
        [totalLandValue, downPayment],
    )

    const { discount, discountAmount, discountsUsed } = useMemo(() => {
        let discountArray: Discount[] = []
        let discountSource = "none"

        if (
            siteDiscounts &&
            Array.isArray(siteDiscounts) &&
            siteDiscounts.length > 0
        ) {
            discountArray = siteDiscounts
            discountSource = "site-specific"
            // console.log("Using site-specific discounts:", discountArray)
        }

        else if (
            globalDiscounts &&
            Array.isArray(globalDiscounts) &&
            globalDiscounts.length > 0
        ) {
            discountArray = globalDiscounts
            discountSource = "global"
            // console.log("Using global discounts:", discountArray)
        }

        if (discountArray.length === 0) {
            // console.log("No discounts available - site response:", siteDiscounts, "global response:", globalDiscounts)
            return { discount: 0, discountAmount: 0, discountsUsed: "none" }
        }



        const totalPaidAmount = downPayment // Only consider downpayment for discount calculation
        const totalPaidPercentage = totalLandValue > 0 ? (totalPaidAmount / totalLandValue) * 100 : 0

        // console.log("Total paid percentage (advance + down):", totalPaidPercentage)

        const applicableDiscount = discountArray.find((d: Discount) => {
            // console.log("Checking discount:", d)

            if (d.type !== "range") return false
            if (!d.minValue || !d.maxValue) return false

            return totalPaidPercentage >= d.minValue && totalPaidPercentage <= d.maxValue
        })

        if (applicableDiscount) {
            const discountAmount = (remainingAmount * applicableDiscount.percentage) / 100
            // console.log(
            //   `Applied ${discountSource} range discount:`,
            //   applicableDiscount.percentage,
            //   "% on remaining amount:",
            //   remainingAmount,
            // )
            return { discount: applicableDiscount.percentage, discountAmount, discountsUsed: discountSource }
        }

        return { discount: 0, discountAmount: 0, discountsUsed: discountSource }
    }, [siteDiscounts, globalDiscounts, paymentType, remainingAmount, advancePayment, downPayment, totalLandValue])

    const finalAmount = useMemo(() => remainingAmount - discountAmount - extraDiscount, [remainingAmount, discountAmount, extraDiscount])

    // If agreement.totalPayment is provided, use it as the target total to distribute across installments
    const targetTotalPayment = useMemo(() => {
        const tv = agreement?.totalPayment
        if (typeof tv === 'number' && !isNaN(tv) && tv > 0) return tv
        return finalAmount
    }, [agreement?.totalPayment, finalAmount])

    const formatCurrency = useCallback(
        (amount: number) =>
            new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: "LKR",
                minimumFractionDigits: 0,
                maximumFractionDigits: 0,
            }).format(amount),
        [],
    )

    const calculateCustomPaymentTotal = useCallback(() => {
        return customPaymentPeriods.reduce((total, period) => total + period.amount * period.months, 0)
    }, [customPaymentPeriods])

    const calculateRemainingAmount = useCallback(() => {
        const customTotal = calculateCustomPaymentTotal()
        // Use targetTotalPayment (agreement.totalPayment if provided) as the base amount to satisfy
        return Math.max(0, targetTotalPayment - customTotal)
    }, [targetTotalPayment, calculateCustomPaymentTotal])

    // Installment management
    const generateInstallments = useCallback(() => {


        if (paymentType === "custom") {
            const installments: Installment[] = []
            let currentDate = new Date(planStartDate)

            // Add custom period installments
            customPaymentPeriods.forEach((period) => {
                for (let i = 0; i < period.months; i++) {
                    installments.push({
                        date: new Date(currentDate),
                        amount: period.amount,
                        paid: false,
                        type: "regular" as const,
                    })
                    currentDate = addMonths(currentDate, 1)
                }
            })

            // Add remainder installments
            const customTotal = customPaymentPeriods.reduce((total, period) => total + period.amount * period.months, 0)
            // Use targetTotalPayment (agreement.totalPayment if present) to calculate remainder
            const remainingAmount = Math.max(0, targetTotalPayment - customTotal)

            if (remainingAmount > 0 && remainderMonths > 0) {
                const monthlyRemainder = remainingAmount / remainderMonths
                for (let i = 0; i < remainderMonths; i++) {
                    installments.push({
                        date: new Date(currentDate),
                        amount: monthlyRemainder,
                        paid: false,
                        type: "regular" as const,
                    })
                    currentDate = addMonths(currentDate, 1)
                }
            }

            return installments.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
        }

        // Regular payment plan
        // For regular plans use targetTotalPayment so the installments add up to agreement.totalPayment when provided
        const monthlyAmount = targetTotalPayment / planMonths
        return Array.from({ length: planMonths }, (_, i) => ({
            date: addMonths(planStartDate, i),
            amount: monthlyAmount,
            paid: false,
            type: "regular" as const,
        }))
    }, [paymentType, planStartDate, planMonths, finalAmount, customPaymentPeriods, remainderMonths, downPayment, totalLandValue, remainingAmount, discountAmount, targetTotalPayment])

    const handleAddCustomPeriod = () => {
        if (newCustomPeriod.amount <= 0 || newCustomPeriod.months <= 0) return

        const newPeriod = {
            ...newCustomPeriod,
            id: Date.now().toString(),
        }

        setCustomPaymentPeriods([...customPaymentPeriods, newPeriod])
        setNewCustomPeriod({ amount: 0, months: 1 })
    }

    const handleRemoveCustomPeriod = (id: string) => {
        setCustomPaymentPeriods(customPaymentPeriods.filter((period) => period.id !== id))
    }

    // Update plan start date when down payment date changes
    useEffect(() => {
        if (downPaymentDate) {
            const downPaymentDateObj = new Date(downPaymentDate)
            const nextDay = addDays(downPaymentDateObj, 1)
            
            // If current plan start date is before or equal to down payment date, update it
            if (planStartDate <= downPaymentDateObj) {
                setPlanStartDate(nextDay)
            }
        }
    }, [downPaymentDate, planStartDate])

    // Form validation
    useEffect(() => {
        const errors: typeof formErrors = {}







        setFormErrors(errors)
        setIsFormValid(Object.keys(errors).length === 0)
    }, [
        customerName,
        advancePayment,
        downPayment,
        extraDiscount,
        installments,
        totalLandValue,
        paymentType,
        planStartDate,
        planMonths,
        finalAmount,



    ])






    // Form submission
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()



        if (!isFormValid) {
            alert("Please fix all form errors before submitting.")
            return
        }



        try {


            let buyerId = selectedUser?._id
            const advancePaymentObject = agreement?.installments.find((i: any) => i.type === 'advancedpayment')
            const downPaymentObject = agreement?.installments.filter((i: any) => i.type === 'downpayment')
            const allPayments = [
                ...(advancePaymentObject ? [advancePaymentObject] : []),
                ...(downPaymentObject ?? []),
                ...installments,
            ].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

            const installmentsNew = allPayments.map((i) => ({
                date: i.date instanceof Date ? dateToLocalISOString(i.date) : i.date,
                amount: i.amount,
                paid: i.paid,
                type: i.type || "regular",
            }))

            console.log(installmentsNew)


            // Create agreement data
            const agreementData: Partial<Agreement> = {
               
                installments: allPayments.map((i) => ({
                    date: i.date instanceof Date ? dateToLocalISOString(i.date) : i.date,
                    amount: i.amount,
                    paid: i.paid,
                    type: i.type || "regular",
                })),
                status: "Pending",
                nextPaymentDate:
                    allPayments[0]?.date instanceof Date ? dateToLocalISOString(allPayments[0].date) : allPayments[0]?.date,
            }

            console.log("Creating agreement with data:", agreementData)
            await updateAgreement(agreement.id, agreementData)



            onClose()
            // router.push('/agreements')
        } catch (error) {
            console.error("Error creating agreement:", error)
        }
    }

    // Recalculate installments when payment amounts change (use targetTotalPayment as base)
    useEffect(() => {
        if (targetTotalPayment > 0) {
            const newInstallments = generateInstallments()
            setInstallments(newInstallments)
        }
    }, [targetTotalPayment, paymentType, planStartDate, planMonths, customPaymentPeriods, remainderMonths, generateInstallments])


    const discountsLoading = siteDiscountsLoading || globalDiscountsLoading

    return (
        <form onSubmit={handleSubmit} className="space-y-6">



            {/* Property Details */}
            <Card className="shadow-sm">
                <CardContent className="p-4">
                    <h3 className="font-medium mb-4 flex items-center gap-2">
                        <HomeIcon className="h-4 w-4 text-primary" />
                        Property Details
                    </h3>

                    <div className="rounded-md bg-muted/50 p-4">
                        <div className="flex justify-between items-center mb-4">
                            <span className="text-sm text-muted-foreground">Total Property Value</span>
                            <span className="text-xl font-bold text-primary">{formatCurrency(totalLandValue)}</span>
                        </div>

                    </div>
                </CardContent>
            </Card>





            <Card className="shadow-sm">
                <CardContent className="p-4">
                    <h3 className="font-medium mb-4 flex items-center gap-2">
                        <DollarSignIcon className="h-4 w-4 text-primary" />
                        Down Payment
                    </h3>

                    <div className="space-y-4">
                        <div>
                            <label htmlFor="downPayment" className="text-sm text-muted-foreground">
                                Amount{" "}
                                {formErrors.downPayment && <span className="text-red-500 text-xs">({formErrors.downPayment})</span>}
                            </label>
                            <div className="flex items-center gap-2">
                                <p

                                >{downPayment}</p>
                                <div className="text-sm text-muted-foreground whitespace-nowrap">
                                    {formatCurrency(downPayment)} (Combined: {combinedPaymentPercentage.toFixed(1)}%)
                                </div>
                            </div>
                        </div>


                        {downPayment > 0 && (
                            <div>
                                <span className="text-sm text-muted-foreground">
                                    Payment Date
                                </span>
                                <p className="w-full rounded-md border border-input px-3 py-2 text-sm mt-1 bg-muted">
                                    {downPaymentDate ? safeFormatDate(new Date(downPaymentDate), "MMM d, yyyy") || "Invalid Date" : "Not scheduled"}
                                </p>
                            </div>
                        )}

                    </div>

                    {/* Down Payment Installments */}
                    <div className="mt-4">




                        {/* Discount Display */}
                        <div className="rounded-md bg-primary/5 p-4 space-y-2 mt-4">

                            <div>
                                <label htmlFor="extraDiscount" className="text-sm text-muted-foreground">
                                    Approved Discount{" "}
                                    {formErrors.extraDiscount && <span className="text-red-500 text-xs">({formErrors.extraDiscount})</span>}
                                </label>


                                <p


                                    className={`w-full rounded-md border ${formErrors.extraDiscount ? "border-red-500" : "border-input"} px-3 py-2 text-sm mt-1`}




                                > {formatCurrency(extraDiscount + agreement?.discountAmount)}</p>
                            </div>
                            <Separator className="my-2" />
                            <div className="flex justify-between">
                                <span className="text-sm font-medium">Remaining Amount:</span>
                                <span className="font-semibold text-primary">{formatCurrency(agreement?.totalPayment)}</span>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Advance Payment */}
            <Card className="shadow-sm">
                <CardContent className="p-4">
                    <h3 className="font-medium mb-4 flex items-center gap-2">
                        <DollarSignIcon className="h-4 w-4 text-primary" />
                        Advance Payment (Reservation)
                    </h3>

                    <div className="space-y-4">
                        <div>
                            <label htmlFor="advancePayment" className="text-sm text-muted-foreground">
                                Amount{" "}
                                {formErrors.advancePayment && <span className="text-red-500 text-xs">({formErrors.advancePayment})</span>}
                            </label>
                            <div className="flex items-center gap-2">
                                <p

                                    className={`w-full rounded-md border ${formErrors.advancePayment ? "border-red-500" : "border-input"
                                        } px-3 py-2 text-sm`}
                                > {formatCurrency(advancePayment)}
                                </p>
                                <div className="text-sm text-muted-foreground whitespace-nowrap">{formatCurrency(advancePayment)}</div>
                            </div>
                        </div>

                        {advancePayment > 0 && (
                            <div>
                                <span className="text-sm text-muted-foreground">
                                    Payment Date
                                </span>
                                <p className="w-full rounded-md border border-input px-3 py-2 text-sm mt-1 bg-muted">
                                    {advancePaymentDate ? safeFormatDate(new Date(advancePaymentDate), "MMM d, yyyy") || "Invalid Date" : "Not scheduled"}
                                </p>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* Payment Type */}
            <Card className="shadow-sm">
                <CardContent className="p-4">
                    <h3 className="font-medium mb-4 flex items-center gap-2">
                        <DollarSignIcon className="h-4 w-4 text-primary" />
                        Adjust Custom Payment Plan
                    </h3>


                    {paymentType === "custom" && (
                        <div className="space-y-4 mt-4 pt-4 border-t">
                            <div>
                                <label htmlFor="customPlanStartDate" className="text-sm text-muted-foreground">
                                    Start Date{" "}
                                    {formErrors.planStartDate && (
                                        <span className="text-red-500 text-xs">({formErrors.planStartDate})</span>
                                    )}
                                </label>
                                <input
                                    id="customPlanStartDate"
                                    type="date"
                                    className={`w-full rounded-md border ${formErrors.planStartDate ? "border-red-500" : "border-input"
                                        } px-3 py-2 text-sm mt-1`}
                                    value={safeFormatDate(planStartDate, "yyyy-MM-dd")}
                                    onChange={(e) => setPlanStartDate(parseISO(e.target.value))}
                                />
                            </div>

                            {/* Custom Payment Periods */}
                            <div className="rounded-md border p-4 bg-muted/50">
                                <h4 className="text-sm font-medium mb-4 flex items-center gap-1.5">
                                    <CalendarIcon className="h-4 w-4 text-primary" />
                                    Custom Payment Periods
                                </h4>

                                {customPaymentPeriods.length > 0 && (
                                    <div className="space-y-2 mb-4">
                                        {customPaymentPeriods.map((period) => (
                                            <div
                                                key={period.id}
                                                className="flex justify-between items-center text-sm p-3 rounded-md border bg-background hover:bg-muted transition-colors"
                                            >
                                                <span>
                                                    {formatCurrency(period.amount)} × {period.months} months ={" "}
                                                    {formatCurrency(period.amount * period.months)}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveCustomPeriod(period.id)}
                                                    className="text-muted-foreground hover:text-destructive"
                                                >
                                                    <XCircleIcon className="h-4 w-4" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                <div className="grid grid-cols-2 gap-4 mb-4">
                                    <div>
                                        <label htmlFor="customPeriodAmount" className="text-sm text-muted-foreground">
                                            Monthly Amount
                                        </label>
                                        <input
                                            id="customPeriodAmount"
                                            type="text"
                                            className="w-full rounded-md border border-input px-3 py-2 text-sm mt-1"
                                            value={formatNumber(String(newCustomPeriod.amount))}
                                            onChange={(e) => {
                                                const rawValue = e.target.value.replace(/,/g, "")
                                                setNewCustomPeriod((prev) => ({ ...prev, amount: Number(rawValue) }))
                                            }}
                                            placeholder="Enter amount"
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor="customPeriodMonths" className="text-sm text-muted-foreground">
                                            Number of Months
                                        </label>
                                        <input
                                            id="customPeriodMonths"
                                            type="number"
                                            className="w-full rounded-md border border-input px-3 py-2 text-sm mt-1"
                                            value={newCustomPeriod.months}
                                            onChange={(e) => setNewCustomPeriod((prev) => ({ ...prev, months: Number(e.target.value) }))}
                                            min="1"
                                            max="60"
                                        />
                                    </div>
                                </div>

                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={handleAddCustomPeriod}
                                    disabled={newCustomPeriod.amount <= 0 || newCustomPeriod.months <= 0 || (newCustomPeriod.amount * newCustomPeriod.months) > calculateRemainingAmount()}
                                    className="flex items-center gap-1 bg-transparent"
                                >
                                    <PlusCircleIcon className="h-4 w-4" />
                                    Add Payment Period
                                </Button>

                                {/* Remainder Section */}
                                <div className="mt-6 pt-4 border-t">
                                    <h5 className="text-sm font-medium mb-2">Remaining Amount</h5>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label htmlFor="remainingAmount" className="text-sm text-muted-foreground">
                                                Amount to Distribute
                                            </label>
                                            <input
                                                id="remainingAmount"
                                                type="text"
                                                className="w-full rounded-md border border-input px-3 py-2 text-sm mt-1 bg-muted"
                                                value={formatCurrency(calculateRemainingAmount())}
                                                readOnly
                                            />
                                        </div>
                                        <div>
                                            <label htmlFor="remainderMonths" className="text-sm text-muted-foreground">
                                                Divide Equally Over (Months)
                                            </label>
                                            <input
                                                id="remainderMonths"
                                                type="number"
                                                className="w-full rounded-md border border-input px-3 py-2 text-sm mt-1"
                                                value={remainderMonths}
                                                onChange={(e) => setRemainderMonths(Number(e.target.value))}
                                                min="1"
                                                max="60"
                                            />
                                        </div>
                                    </div>
                                    {calculateRemainingAmount() > 0 && remainderMonths > 0 && (
                                        <div className="mt-2 text-sm text-muted-foreground">
                                            Monthly remainder payment: {formatCurrency(calculateRemainingAmount() / remainderMonths)}
                                        </div>
                                    )}
                                </div>

                                {/* Summary */}
                                <div className="mt-4 pt-4 border-t bg-primary/5 p-3 rounded-md">
                                    <div className="flex justify-between text-sm">
                                        <span>Custom periods total:</span>
                                        <span>{formatCurrency(calculateCustomPaymentTotal())}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span>Remaining amount:</span>
                                        <span>{formatCurrency(calculateRemainingAmount())}</span>
                                    </div>
                                    <div className="flex justify-between text-sm font-medium border-t pt-2 mt-2">
                                        <span>Total:</span>
                                        <span>{formatCurrency(calculateCustomPaymentTotal() + calculateRemainingAmount())}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Custom Payment Schedule Preview */}
                            <div className="rounded-md border p-4 bg-muted/50">
                                <h4 className="text-sm font-medium mb-2 flex items-center gap-1.5">
                                    <CalendarIcon className="h-4 w-4 text-primary" />
                                    Payment Schedule Preview
                                </h4>
                                <div className="space-y-2 max-h-60 overflow-auto">
                                    {installments.filter(i => i.type === "regular" || !i.type).map((installment, index) => (
                                        <div
                                            key={index}
                                            className="flex justify-between text-sm p-2 rounded-md border hover:bg-muted transition-colors"
                                        >
                                            <span>{safeFormatDate(installment.date, "MMM d, yyyy") || 'Invalid Date'}</span>
                                            <span>{formatCurrency(installment.amount)}</span>
                                        </div>
                                    ))}
                                </div>

                                {formErrors.installments && (
                                    <div className="mt-2 text-sm text-red-500 flex items-center gap-1.5 bg-red-50 p-2 rounded">
                                        <AlertCircleIcon className="h-4 w-4" />
                                        {formErrors.installments}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Form Actions */}
            <div className="flex justify-between items-center">


                <div className="flex gap-4 ml-auto">
                    <Button type="button" variant="outline" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button type="submit" disabled={!isFormValid} variant={isFormValid ? "default" : "secondary"}>
                        Update Payment Plan
                    </Button>
                </div>
            </div>
        </form>
    )
}
