"use client"

import { useState, useMemo, useEffect } from "react"
import { Plus, Trash2, Save, Edit3, Check, X, Percent, DollarSign, Settings, AlertCircle } from "lucide-react"
import { useSites } from "@/hooks/use-sites"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { toast } from "react-hot-toast"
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
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { MobileNav } from "@/components/mobile-nav"
import { UserNav } from "@/components/user-nav"
import { useDiscounts } from "@/hooks/use-discounts"
import type { Discount, CreateDiscountPayload } from "@/types/Discount"
import { RoleGuard } from "@/components/role-guard"

const formatPercentage = (amount: number) => {
  return `${amount}%`
}

const DiscountRangeCard = ({
  discount,
  onEdit,
  onDelete,
  onToggleActive,
}: {
  discount: Discount
  onEdit: (discount: Discount) => void
  onDelete: (id: string) => void
  onToggleActive: (id: string, isActive: boolean) => void
}) => {
  const isActive = discount.type !== "inactive"

  return (
    <Card
      className={`transition-all duration-200 ${isActive ? "border-primary/50 bg-primary/5" : "border-muted bg-muted/30"}`}
    >
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={`h-3 w-3 rounded-full ${isActive ? "bg-green-500" : "bg-gray-400"}`} />
            <CardTitle className="text-base">
              {discount.minValue && discount.maxValue
                ? `${formatPercentage(discount.minValue)} - ${formatPercentage(discount.maxValue)}`
                : discount.type === "full_payment"
                  ? "Full Payment"
                  : "Discount Range"}
            </CardTitle>
          </div>
          <Badge variant={isActive ? "default" : "secondary"} className="text-xs">
            {discount.percentage}% OFF
          </Badge>
        </div>
        <CardDescription className="text-xs">
          {discount.type === "full_payment" ? "Full payment discount" : "Down payment percentage range"} • Created{" "}
          {discount.createdAt ? new Date(discount.createdAt).toLocaleDateString() : "Recently"}
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex items-center justify-between">
          
<RoleGuard
                  requiredPermission={[
                    { module: "sales_management", submodule: "Discount Management", action: "update" }
                  ]}
                >
          <div className="flex items-center gap-2">
            <Switch
              checked={isActive}
              onCheckedChange={(checked) => onToggleActive(discount._id, checked)}
              className="scale-75"
            />
            <Label className="text-sm text-muted-foreground">{isActive ? "Active" : "Inactive"}</Label>
          </div>
          </RoleGuard>
          <div className="flex gap-1">
            
<RoleGuard
                  requiredPermission={[
                    { module: "sales_management", submodule: "Discount Management", action: "update" }
                  ]}
                >
            <Button variant="ghost" size="sm" onClick={() => onEdit(discount)} className="h-8 w-8 p-0">
              <Edit3 className="h-3 w-3" />
            </Button>
            </RoleGuard>
            
<RoleGuard
                  requiredPermission={[
                    { module: "sales_management", submodule: "Discount Management", action: "delete" }
                  ]}
                >
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDelete(discount._id)}
              className="h-8 w-8 p-0 text-destructive hover:text-destructive"
            >
              <Trash2 className="h-3 w-3" />
            </Button>
            </RoleGuard>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

const DiscountRangeForm = ({
  discount,
  onSave,
  onCancel,
  existingDiscounts,
  discountMode,
  sites,
}: {
  discount?: Discount
  onSave: (discountData: CreateDiscountPayload) => void
  onCancel: () => void
  existingDiscounts: Discount[]
  discountMode: "global" | "site-specific"
  sites: any[]
}) => {
  const [formData, setFormData] = useState({
    minValue: discount?.minValue || 0,
    maxValue: discount?.maxValue || 0,
    percentage: discount?.percentage || 0,
    type: discount?.type || "range",
    siteId: (discount as any)?.siteId || "",
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (formData.type === "range") {
      if (formData.minValue <= 0 || formData.minValue > 100) {
        newErrors.minValue = "Minimum percentage must be between 1 and 100"
      }

      if (formData.maxValue <= formData.minValue || formData.maxValue > 100) {
        newErrors.maxValue = "Maximum percentage must be greater than minimum and not exceed 100"
      }

      // Check for overlapping ranges
      const overlapping = existingDiscounts.find((existing) => {
        if (discount && existing._id === discount._id) return false
        if (existing.type !== "range") return false

        return (
          (formData.minValue >= (existing.minValue || 0) && formData.minValue < (existing.maxValue || 0)) ||
          (formData.maxValue > (existing.minValue || 0) && formData.maxValue <= (existing.maxValue || 0)) ||
          (formData.minValue <= (existing.minValue || 0) && formData.maxValue >= (existing.maxValue || 0))
        )
      })

      if (overlapping) {
        newErrors.range = `Range overlaps with existing range: ${formatPercentage(overlapping.minValue || 0)} - ${formatPercentage(overlapping.maxValue || 0)}`
      }
    }

    if (formData.percentage <= 0 || formData.percentage > 100) {
      newErrors.percentage = "Discount percentage must be between 1 and 100"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSave = () => {
    if (validateForm()) {
      const discountData: CreateDiscountPayload = {
        percentage: formData.percentage,
        type: formData.type,
        ...(formData.type === "range" && {
          minValue: formData.minValue,
          maxValue: formData.maxValue,
        }),
        ...(discount && { _id: discount._id }),
      }

      onSave(discountData)
      toast.success(discount ? "Discount updated successfully" : "Discount created successfully")
    }
  }

  return (
    <div className="space-y-4">
      {errors.range && (
        <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-3 flex items-start gap-2">
          <AlertCircle className="h-4 w-4 text-destructive mt-0.5 flex-shrink-0" />
          <p className="text-sm text-destructive">{errors.range}</p>
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="type">Discount Type</Label>
        <select
          id="type"
          className="w-full p-2 border rounded-md"
          value={formData.type}
          onChange={(e) => setFormData((prev) => ({ ...prev, type: e.target.value }))}
        >
          <option value="range">Payment Range</option>
          <option value="full_payment">Full Payment</option>
        </select>
      </div>

      {formData.type === "range" && (
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="minValue">Minimum Down Payment Percentage (%)</Label>
            <div className="relative">
              <Input
                id="minValue"
                type="number"
                className="pr-8"
                value={formData.minValue}
                onChange={(e) => setFormData((prev) => ({ ...prev, minValue: Number(e.target.value) }))}
                placeholder="10"
                min="1"
                max="100"
              />
              <span className="absolute right-3 top-3 text-xs font-medium text-muted-foreground">%</span>
            </div>
            {errors.minValue && <p className="text-xs text-destructive">{errors.minValue}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="maxValue">Maximum Down Payment Percentage (%)</Label>
            <div className="relative">
              <Input
                id="maxValue"
                type="number"
                className="pr-8"
                value={formData.maxValue}
                onChange={(e) => setFormData((prev) => ({ ...prev, maxValue: Number(e.target.value) }))}
                placeholder="50"
                min="1"
                max="100"
              />
              <span className="absolute right-3 top-3 text-xs font-medium text-muted-foreground">%</span>
            </div>
            {errors.maxValue && <p className="text-xs text-destructive">{errors.maxValue}</p>}
          </div>
        </div>
      )}
      <div className="space-y-2">
        <Label htmlFor="percentage">Discount Percentage (%)</Label>
        <div className="relative">
          <Input
            id="percentage"
            type="number"
            className="pr-8"
            value={formData.percentage}
            onChange={(e) => setFormData((prev) => ({ ...prev, percentage: Number(e.target.value) }))}
            placeholder="5"
            min="1"
            max="100"
          />
          <span className="absolute right-3 top-3 text-xs font-medium text-muted-foreground">%</span>
        </div>
        {errors.percentage && <p className="text-xs text-destructive">{errors.percentage}</p>}
      </div>

      <div className="flex gap-2 pt-4">
        <Button onClick={handleSave} className="flex-1">
          <Save className="mr-2 h-4 w-4" />
          {discount ? "Update Discount" : "Create Discount"}
        </Button>
        <Button variant="outline" onClick={onCancel} className="flex-1 bg-transparent">
          <X className="mr-2 h-4 w-4" />
          Cancel
        </Button>
      </div>
    </div>
  )
}

export default function DiscountManagement() {
  const [showRangeForm, setShowRangeForm] = useState(false)
  const [editingDiscount, setEditingDiscount] = useState<Discount | undefined>()
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)
  

  const [discountMode, setDiscountMode] = useState<"global" | "site-specific">("global")
  const [selectedSiteId, setSelectedSiteId] = useState<string>("")
  const [fullPaymentPercentage, setFullPaymentPercentage] = useState<number>(25)

  // Separate discounts by type
  const { discounts, isLoading, isError, createDiscount, updateDiscount, deleteDiscount, pagination, error } =
    useDiscounts({
      limit: 50,
      sort: "createdAt",
    })

  const { sites, isLoading: sitesLoading } = useSites()

  const [localDiscounts, setLocalDiscounts] = useState<Discount[]>([])

  useEffect(() => {
    if (Array.isArray(discounts)) {
      setLocalDiscounts(discounts)
    } else if (discounts && Array.isArray((discounts as any).data)) {
      setLocalDiscounts((discounts as any).data)
    }
  }, [discounts])

  // Filter discounts based on mode and selected site
  const filteredDiscounts = useMemo(() => {
    if (discountMode === "global") {
      // In global mode, show only global discounts (no siteId)
      return localDiscounts.filter((d) => !(d as any).siteId)
    } else {
      // In site-specific mode, show only discounts for the selected site
      if (!selectedSiteId) return []
      return localDiscounts.filter((d) => (d as any).siteId === selectedSiteId)
    }
  }, [localDiscounts, discountMode, selectedSiteId])

  const fullPaymentDiscounts = useMemo(
    () => filteredDiscounts.filter((d) => d.type === "full_payment"),
    [filteredDiscounts],
  )

  const rangeDiscounts = useMemo(
    () => filteredDiscounts.filter((d) => d.type === "range" || (!d.type && d.minValue && d.maxValue)),
    [filteredDiscounts],
  )

  const activeRanges = rangeDiscounts.filter((d) => d.type !== "inactive")
  const inactiveRanges = rangeDiscounts.filter((d) => d.type === "inactive")

  // Get current full payment discount and update local percentage state
  const currentFullPaymentDiscount = fullPaymentDiscounts.find((d) => d.type === "full_payment")
  const isFullPaymentActive = !!currentFullPaymentDiscount && currentFullPaymentDiscount.type === "full_payment"

  // Update local percentage when current discount changes
  useEffect(() => {
    if (currentFullPaymentDiscount?.percentage) {
      setFullPaymentPercentage(currentFullPaymentDiscount.percentage)
    } else {
      setFullPaymentPercentage(25) // Default value
    }
  }, [currentFullPaymentDiscount])

  const handleSaveDiscount = async (discountData: CreateDiscountPayload) => {
    try {
      // Automatically include siteId when in site-specific mode
      const finalDiscountData = {
        ...discountData,
        ...(discountMode === "site-specific" && selectedSiteId && { siteId: selectedSiteId }),
      }

      let result
      if (editingDiscount) {
        result = await updateDiscount(editingDiscount._id, finalDiscountData)
        setLocalDiscounts((prev) =>
          prev.map((d) => (d._id === editingDiscount._id ? { ...d, ...finalDiscountData, updatedAt: new Date() } : d)),
        )
      } else {
        result = await createDiscount(finalDiscountData)
        const newDiscount = {
          _id: result?._id || `temp-${Date.now()}`,
          ...finalDiscountData,
          createdAt: new Date(),
          updatedAt: new Date(),
        }
        setLocalDiscounts((prev) => [...prev, newDiscount])
      }
      setShowRangeForm(false)
      setEditingDiscount(undefined)
    } catch (error) {
      toast.error("Failed to save discount. Please try again.")
    }
  }

  const handleEditDiscount = (discount: Discount) => {
    setEditingDiscount(discount)
    setShowRangeForm(true)
  }

  const handleDeleteDiscount = async (id: string) => {
    try {
      await deleteDiscount(id)
      // Optimistically remove from local state
      setLocalDiscounts((prev) => prev.filter((d) => d._id !== id))
      setDeleteConfirm(null)
      toast.success("Discount deleted successfully")
    } catch (error) {
      toast.error("Failed to delete discount. Please try again.")
    }
  }

  const handleToggleDiscountActive = async (id: string, isActive: boolean) => {
    try {
      await updateDiscount(id, { type: isActive ? "range" : "inactive" })
      // Optimistically update local state
      setLocalDiscounts((prev) =>
        prev.map((d) => (d._id === id ? { ...d, type: isActive ? "range" : "inactive", updatedAt: new Date() } : d)),
      )
      toast.success(`Discount ${isActive ? "activated" : "deactivated"} successfully`)
    } catch (error) {
      toast.error("Failed to update discount status. Please try again.")
    }
  }

  const handleFullPaymentPercentageChange = (percentage: number) => {
    setFullPaymentPercentage(percentage)
  }

  const handleFullPaymentToggle = async (isActive: boolean) => {
    try {
      if (currentFullPaymentDiscount) {
        if (isActive) {
          // Update existing discount with new percentage
          const updateData = {
            type: "full_payment",
            percentage: fullPaymentPercentage,
            ...(discountMode === "site-specific" && selectedSiteId && { siteId: selectedSiteId }),
          }
          await updateDiscount(currentFullPaymentDiscount._id, updateData)
          setLocalDiscounts((prev) =>
            prev.map((d) =>
              d._id === currentFullPaymentDiscount._id ? { ...d, ...updateData, updatedAt: new Date() } : d,
            ),
          )
        } else {
          // Delete existing discount
          await deleteDiscount(currentFullPaymentDiscount._id)
          setLocalDiscounts((prev) => prev.filter((d) => d._id !== currentFullPaymentDiscount._id))
        }
      } else if (isActive) {
        // Create new discount
        const discountData = {
          percentage: fullPaymentPercentage,
          type: "full_payment",
          ...(discountMode === "site-specific" && selectedSiteId && { siteId: selectedSiteId }),
        }
        const result = await createDiscount(discountData)
        const newDiscount = {
          _id: result?._id || `temp-${Date.now()}`,
          ...discountData,
          createdAt: new Date(),
          updatedAt: new Date(),
        }
        setLocalDiscounts((prev) => [...prev, newDiscount])
      }

      toast.success(`Full payment discount ${isActive ? "enabled" : "disabled"} successfully`)
    } catch (error) {
      toast.error("Failed to update full payment discount. Please try again.")
    }
  }

  // Filter ranges based on search term
  const filteredActiveRanges = activeRanges
  const filteredInactiveRanges = inactiveRanges

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading discounts...</p>
        </div>
      </div>
    )
  }

  // Only show error state for actual errors, not empty data
  if (isError && error) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <AlertCircle className="h-8 w-8 text-destructive mx-auto mb-4" />
          <p className="text-destructive mb-2">Failed to load discounts. Please try again.</p>
          <p className="text-sm text-muted-foreground">{error?.message || "An unexpected error occurred"}</p>
          <Button variant="outline" className="mt-4 bg-transparent" onClick={() => window.location.reload()}>
            Retry
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Header */}
        <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
          <div className="flex h-16 items-center justify-between px-4 md:px-6">
            <div className="flex items-center gap-2 md:gap-4">
              <div className="flex items-center">
                <MobileNav />
              </div>
            </div>
            <div className="flex items-center gap-2 md:gap-4">
              <Button onClick={() => setShowRangeForm(true)} className="w-fit">
                <Plus className="mr-2 h-4 w-4" />
                Add Discount Range
              </Button>
              <UserNav />
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto relative">
          <div className="container py-6 md:py-8">
            <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Discount Management</h2>
                <p className="text-muted-foreground">
                  Configure discount rules based on payment ranges and full payments
                </p>
              </div>
            </div>

            {/* Discount Mode Selector */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="text-lg">Discount Configuration Mode</CardTitle>
                <CardDescription>Choose whether to set discounts globally or for specific sites</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex gap-4">
                  <Button
                    variant={discountMode === "global" ? "default" : "outline"}
                    onClick={() => {
                      setDiscountMode("global")
                      setSelectedSiteId("")
                    }}
                    className="flex-1"
                  >
                    <Settings className="mr-2 h-4 w-4" />
                    Set Discount Globally
                  </Button>
                  <Button
                    variant={discountMode === "site-specific" ? "default" : "outline"}
                    onClick={() => setDiscountMode("site-specific")}
                    className="flex-1"
                  >
                    <DollarSign className="mr-2 h-4 w-4" />
                    Site Specific Discounts
                  </Button>
                </div>

                {discountMode === "site-specific" && (
                  <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm text-blue-800 font-medium">Site-Specific Mode Active</p>
                    <p className="text-xs text-blue-600 mt-1">
                      Discounts will be applied only to the selected site. You'll need to choose a site for each
                      discount.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Site Selection for Site-Specific Mode */}
            {discountMode === "site-specific" && (
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle className="text-lg">Select Site</CardTitle>
                  <CardDescription>Choose which site you want to manage discounts for</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="siteSelector">Site</Label>
                      <select
                        id="siteSelector"
                        className="w-full p-3 border rounded-md"
                        value={selectedSiteId}
                        onChange={(e) => {
                          setSelectedSiteId(e.target.value)
                        }}
                      >
                        <option value="">Choose a site to manage discounts...</option>
                        {sites.map((site) => (
                          <option key={site.id} value={site.id}>
                            {site.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {selectedSiteId && (
                      <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                        <p className="text-sm text-green-800 font-medium">
                          Managing discounts for: {sites.find((s) => s.id === selectedSiteId)?.name}
                        </p>
                        <p className="text-xs text-green-600 mt-1">
                          Only discounts specific to this site will be shown below.
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Placeholder when no site selected in site-specific mode */}
            {discountMode === "site-specific" && !selectedSiteId && (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Settings className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-lg font-medium text-muted-foreground text-center">Select a Site</p>
                  <p className="text-sm text-muted-foreground text-center mt-2">
                    Choose a site above to view and manage its specific discounts
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Only show discount management when site is selected in site-specific mode or in global mode */}
            {(discountMode === "global" || (discountMode === "site-specific" && selectedSiteId)) && (
              <div className="grid gap-6 lg:grid-cols-3">
                {/* Full Payment Discount Settings */}
                <div className="lg:col-span-1">
                  <Card className="h-fit">
                    <CardHeader>
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                          <Percent className="h-4 w-4 text-primary" />
                        </div>
                        <div>
                          <CardTitle className="text-lg">Full Payment Discount</CardTitle>
                          <CardDescription>Special discount for complete upfront payment</CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      
<RoleGuard
                  requiredPermission={[
                    { module: "sales_management", submodule: "Discount Management", action: "update" }
                  ]}
                >
                      <div className="space-y-2">
                        <Label htmlFor="fullPaymentDiscount">Discount Percentage (%)</Label>
                        <div className="relative">
                          <Input
                            id="fullPaymentDiscount"
                            type="number"
                            className="pr-8"
                            value={fullPaymentPercentage}
                            onChange={(e) => handleFullPaymentPercentageChange(Number(e.target.value))}
                            min="1"
                            max="100"
                          />
                          <span className="absolute right-3 top-3 text-xs font-medium text-muted-foreground">%</span>
                        </div>
                      </div>
                    </RoleGuard>

                    <RoleGuard
                  requiredPermission={[
                    { module: "sales_management", submodule: "Discount Management", action: "approve" }
                  ]}
                >
                      <div className="flex items-center justify-between p-3 border border-dashed rounded-md bg-muted/20">
                        <div>
                          <Label htmlFor="fullPaymentActive" className="text-sm font-medium">
                            Enable Full Payment Discount
                          </Label>
                          <p className="text-xs text-muted-foreground mt-1">
                            Apply discount when customer pays in full
                          </p>
                        </div>
                        <Switch
                          id="fullPaymentActive"
                          checked={isFullPaymentActive}
                          onCheckedChange={handleFullPaymentToggle}
                        />
                      </div>
                    </RoleGuard>

                      {isFullPaymentActive && (
                        <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                          <div className="flex items-center gap-2">
                            <Check className="h-4 w-4 text-green-600" />
                            <p className="text-sm font-medium text-green-800">
                              {currentFullPaymentDiscount?.percentage || fullPaymentPercentage}% discount active for
                              full payments
                            </p>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>

                {/* Discount Ranges */}
                <div className="lg:col-span-2">
                  <div className="space-y-6">
                    {/* Active Ranges */}
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold flex items-center gap-2">
                          <div className="h-3 w-3 rounded-full bg-green-500" />
                          Active Discount Ranges
                          <Badge variant="secondary" className="ml-2">
                            {filteredActiveRanges.length}
                          </Badge>
                        </h3>
                      </div>

                      {filteredActiveRanges.length === 0 ? (
                        <Card className="border-dashed">
                          <CardContent className="flex flex-col items-center justify-center py-8">
                            <Settings className="h-8 w-8 text-muted-foreground mb-2" />
                            <p className="text-muted-foreground text-center">No active discount ranges</p>
                            <p className="text-xs text-muted-foreground text-center mt-1">
                              Create discount ranges to offer tiered discounts based on down payment percentages
                            </p>
                          </CardContent>
                        </Card>
                      ) : (
                        <div className="grid gap-3 sm:grid-cols-2">
                          {filteredActiveRanges.map((discount) => (
                            <DiscountRangeCard
                              key={discount._id}
                              discount={discount}
                              onEdit={handleEditDiscount}
                              onDelete={(id) => setDeleteConfirm(id)}
                              onToggleActive={handleToggleDiscountActive}
                            />
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Inactive Ranges */}
                    {filteredInactiveRanges.length > 0 && (
                      <>
                        <Separator />
                        <div>
                          <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold flex items-center gap-2">
                              <div className="h-3 w-3 rounded-full bg-gray-400" />
                              Inactive Discount Ranges
                              <Badge variant="outline" className="ml-2">
                                {filteredInactiveRanges.length}
                              </Badge>
                            </h3>
                          </div>

                          <div className="grid gap-3 sm:grid-cols-2">
                            {filteredInactiveRanges.map((discount) => (
                              <DiscountRangeCard
                                key={discount._id}
                                discount={discount}
                                onEdit={handleEditDiscount}
                                onDelete={(id) => setDeleteConfirm(id)}
                                onToggleActive={handleToggleDiscountActive}
                              />
                            ))}
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Discount Preview */}
            <Card className="mt-8">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Discount Preview
                </CardTitle>
                <CardDescription>How discounts will be applied based on current settings</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {isFullPaymentActive && (
                    <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                      <div>
                        <p className="font-medium text-green-800">Full Payment</p>
                        <p className="text-xs text-green-600">Complete upfront payment</p>
                      </div>
                      <Badge className="bg-green-500 hover:bg-green-600">
                        {currentFullPaymentDiscount?.percentage || fullPaymentPercentage}% OFF
                      </Badge>
                    </div>
                  )}

                  {activeRanges
                    .sort((a, b) => (a.minValue || 0) - (b.minValue || 0))
                    .map((discount) => (
                      <div
                        key={discount._id}
                        className="flex items-center justify-between p-3 bg-primary/5 border border-primary/20 rounded-lg"
                      >
                        <div>
                          <p className="font-medium">
                            {discount.minValue && discount.maxValue
                              ? `${formatPercentage(discount.minValue)} - ${formatPercentage(discount.maxValue)}`
                              : "Payment Range"}
                          </p>
                          <p className="text-xs text-muted-foreground">Down payment percentage range</p>
                        </div>
                        <Badge variant="default">{discount.percentage}% OFF</Badge>
                      </div>
                    ))}

                  {activeRanges.length === 0 && !isFullPaymentActive && (
                    <div className="text-center py-4 text-muted-foreground">
                      <p>No active discounts configured</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>

      {/* Range Form Dialog */}
      <Dialog
        open={showRangeForm}
        onOpenChange={(open) => {
          setShowRangeForm(open)
          if (!open) {
            setEditingDiscount(undefined)
          }
        }}
      >
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{editingDiscount ? "Edit Discount" : "Create New Discount"}</DialogTitle>
            <DialogDescription>
              {editingDiscount
                ? "Update the discount settings below."
                : "Set up a new discount based on payment type or amount range."}
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[60vh]">
            <DiscountRangeForm
              discount={editingDiscount}
              onSave={handleSaveDiscount}
              onCancel={() => {
                setShowRangeForm(false)
                setEditingDiscount(undefined)
              }}
              existingDiscounts={filteredDiscounts}
              discountMode={discountMode}
              sites={sites}
            />
          </ScrollArea>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Discount</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this discount? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteConfirm && handleDeleteDiscount(deleteConfirm)}
              className="bg-destructive hover:bg-destructive/90"
            >
              Delete Discount
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
