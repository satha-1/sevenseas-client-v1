"use client"

import type React from "react"
import { useState, useEffect, use } from "react"
import { useRouter } from "next/navigation"
import { Building2, ArrowLeft, X, Plus, Trash2, Calendar, Loader2, AlertCircle, MapPin, Edit } from "lucide-react"
import { format } from "date-fns"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar as CalendarComponent } from "@/components/ui/calendar"
import { toast } from "react-hot-toast"
import { RoleGuard } from "@/components/role-guard"
import { UserNav } from "@/components/user-nav"
import { MobileNav } from "@/components/mobile-nav"
import { COMMON_AMENITIES } from "@/lib/data"
import { useSite } from "@/hooks/use-sites"
import { useSiteLots } from "@/hooks/use-lots"
import type { SiteStatus } from "@/types/Site"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { COST_CATEGORIES_LIST, CATEGORY_TYPES_MAP } from "@/lib/cost-categories"

export default function SiteDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const { id } = use(params)
  

  // Use SWR hook to fetch property data
  const { site, isLoading, isError, updateSite, refresh } = useSite(id)
  const {
    lots: lotss,
    isLoading: lotsLoading,
    isError: lotsError,
    createLot,
    updateLot,
    deleteLot: removeLot,
    refresh: refreshLots,
  } = useSiteLots(id)

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    address: "",
    description: "",
    size: "",
    priceMin: "",
    priceMax: "",
    totalLots: "",
    imageUrl: "",
    amenities: [] as string[],
    status: "active" as SiteStatus,
    city: "",
    deedNumber: "",
    lawyerName: "",
    deedDate: null as Date | null,
    planNumber: "",
    surveyorName: "",
    planDate: null as Date | null,
    landExtent: 0,
    nonSaleable: 0,
    totalLandPurchasingValue: 0,
    ownership: 0,
    avgSalePricePerPerch: 0,
    discountPercentage: 0,
  })

  // Lots state
  const [editingLot, setEditingLot] = useState<any | null>(null)
  const [isLotDialogOpen, setIsLotDialogOpen] = useState(false)
  const [lotFormData, setLotFormData] = useState({
    lotNumber: "",
    size: "",
    listingPrice: "",
    status: "Available" as "Available" | "Sold" | "Reserved",
  })

  // Cost state
  const [developmentCost, setDevelopmentCost] = useState<any[]>([])
  const [showCostForm, setShowCostForm] = useState(false)
  const [newCost, setNewCost] = useState({
    category: "",
    type: "",
    amount: "",
  })
  const [editingCostIndex, setEditingCostIndex] = useState<number | null>(null)

  // Image upload state
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [lotssState, setLotss] = useState(lotss)

  // Set form data when property is loaded
  useEffect(() => {
    if (site) {
      setFormData({
        name: site.name,
        address: site.address,
        description: site.description || "",
        size: site.size.toString(),
        priceMin: site.priceRange.min.toString(),
        priceMax: site.priceRange.max.toString(),
        totalLots: site.totalLots.toString(),
        imageUrl: site.imageUrl ?? "",
        amenities: site.amenities || [],
        status: site.status,
        city: site.city,
        deedNumber: site.deedNumber || "",
        lawyerName: site.lawyerName || "",
        deedDate: site.deedDate ? new Date(site.deedDate) : null,
        planNumber: site.planNumber || "",
        surveyorName: site.surveyorName || "",
        planDate: site.planDate ? new Date(site.planDate) : null,
        landExtent: site.landExtent,
        nonSaleable: site.nonSaleable,
        totalLandPurchasingValue: site.totalLandPurchasingValue,
        ownership: site.ownership,
        avgSalePricePerPerch: site.avgSalePricePerPerch,
        discountPercentage: site.discountPercentage,
      })
      setImagePreview(site.imageUrl || null)
      if (site.developmentCost && Array.isArray(site.developmentCost)) {
        setDevelopmentCost(site.developmentCost)
      }
    }
  }, [site])

  // Handle input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  // Handle number input change
  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    if (value === "" || /^\d+$/.test(value)) {
      setFormData((prev) => ({ ...prev, [name]: value }))
    }
  }

  // Handle date change
  const handleDateChange = (date: Date | null, fieldName: string) => {
    setFormData((prev) => ({ ...prev, [fieldName]: date }))
  }

  // Handle amenity toggle
  const handleAmenityToggle = (amenity: string) => {
    setFormData((prev) => {
      const amenities = [...prev.amenities]
      if (amenities.includes(amenity)) {
        return { ...prev, amenities: amenities.filter((a) => a !== amenity) }
      } else {
        return { ...prev, amenities: [...amenities, amenity] }
      }
    })
  }

  // Clear image preview
  const clearImagePreview = () => {
    setImagePreview(null)
  }

  // Handle lot form input change
  const handleLotInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setLotFormData((prev) => ({ ...prev, [name]: value }))
  }

  // Handle lot form number input change
  const handleLotNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    // Allow empty string or valid numbers
    if (value === "" || /^\d+$/.test(value)) {
      setLotFormData((prev) => ({ ...prev, [name]: value }))
    }
  }

  // Open lot dialog for editing
  const openEditLotDialog = (lot: any) => {
    setEditingLot(lot)
    setLotFormData({
      lotNumber: lot.lotNumber,
      size: lot.size.toString(),
      listingPrice: lot.listingPrice.toString(),
      status: lot.status,
    })
    setIsLotDialogOpen(true)
  }

  // Open lot dialog for adding
  const openAddLotDialog = () => {
    setEditingLot(null)
    setLotFormData({
      lotNumber: `L${id}-${(lotssState.length + 1).toString().padStart(3, "0")}`,
      size: "",
      listingPrice: "",
      status: "Available",
    })
    setIsLotDialogOpen(true)
  }

  // Save lot
  const saveLot = async () => {
    console.log(">>>>>>>>>>>>>>>>>>",lotFormData)

    if (!lotFormData.lotNumber || !lotFormData.size || !lotFormData.listingPrice) {
      toast.error("Please fill in all required lot fields.")
      return
    }

    try {
      if (editingLot) {
        // Update existing lot in local state
        const updatedLots = lotssState.map((lot) =>
          lot.id === editingLot.id
            ? {
                ...lot,
                lotNumber: lotFormData.lotNumber,
                size: Number.parseInt(lotFormData.size),
                listingPrice: Number.parseInt(lotFormData.listingPrice),
                status: lotFormData.status as "Available" | "Sold" | "Reserved",
              }
            : lot,
        )
        setLotss(updatedLots)
      } else {
        // Add new lot to local state with temporary ID
        const newLot = {
          id: `temp-${Date.now()}`,
          siteId: id,
          lotNumber: lotFormData.lotNumber,
          size: Number.parseInt(lotFormData.size),
          listingPrice: Number.parseInt(lotFormData.listingPrice),
          status: lotFormData.status as "Available" | "Sold" | "Reserved",
        }
        setLotss([...lotssState, newLot])
      }

      setIsLotDialogOpen(false)
      toast.success(`Lot ${editingLot ? "updated" : "added"} successfully.`)
    } catch (error) {
      toast.error("An error occurred while saving the lot.")
    }
  }

  // Delete lot
  const deleteLot = async (lotId: string) => {
    try {
      await removeLot(lotId)
      toast.success("Lot deleted successfully.")
    } catch (error) {
      toast.error("An error occurred while deleting the lot.")
    }
  }

  const handleAddCost = () => {
    if (newCost.category && newCost.type && newCost.amount) {
      if (editingCostIndex !== null) {
        const updatedCosts = [...developmentCost]
        updatedCosts[editingCostIndex] = {
          category: newCost.category,
          type: newCost.type,
          amount: Number(newCost.amount),
        }
        setDevelopmentCost(updatedCosts)
        setEditingCostIndex(null)
      } else {
        const updatedCosts = [
          ...developmentCost,
          {
            category: newCost.category,
            type: newCost.type,
            amount: Number(newCost.amount),
          },
        ]
        setDevelopmentCost(updatedCosts)
      }
      setNewCost({ category: "", type: "", amount: "" })
      setShowCostForm(false)
    }
  }

  const handleEditCost = (index: number) => {
    const cost = developmentCost[index]
    setNewCost({
      category: cost.category,
      type: cost.type,
      amount: cost.amount.toString(),
    })
    setEditingCostIndex(index)
    setShowCostForm(true)
  }

  const handleDeleteCost = (index: number) => {
    const updatedCosts = developmentCost.filter((_, i) => i !== index)
    setDevelopmentCost(updatedCosts)
  }

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      // Validate form
      if (
        !formData.name ||
        !formData.address ||
        !formData.size ||
        !formData.priceMin ||
        !formData.priceMax ||
        !formData.totalLots
      ) {
        toast.error("Please fill in all required fields.")
        setIsSubmitting(false)
        return
      }

      // Prepare data for update
      const updatedProperty = {
        name: formData.name,
        address: formData.address,
        description: formData.description,
        size: Number.parseInt(formData.size),
        priceRange: {
          min: Number.parseInt(formData.priceMin),
          max: Number.parseInt(formData.priceMax),
        },
        totalLots: Number.parseInt(formData.totalLots),
        amenities: formData.amenities,
        status: formData.status,
        city: formData.city,
        deedNumber: formData.deedNumber,
        lawyerName: formData.lawyerName,
        deedDate: formData.deedDate ? formData.deedDate.toISOString() : undefined,
        planNumber: formData.planNumber,
        surveyorName: formData.surveyorName,
        planDate: formData.planDate ? formData.planDate.toISOString() : undefined,
        imageUrl: formData.imageUrl,
        landExtent: formData.landExtent,
        nonSaleable: formData.nonSaleable,
        totalLandPurchasingValue: formData.totalLandPurchasingValue,
        ownership: formData.ownership,
        avgSalePricePerPerch: formData.avgSalePricePerPerch,
        discountPercentage: formData.discountPercentage,
        developmentCost: developmentCost,
      }

      // Update site using the hook
      await updateSite(id, updatedProperty)
      saveLot()

      toast.success("Property updated successfully.")

      router.push("/property-management")
    } catch (error) {
      console.error("Error updating property:", error)
      toast.error("An error occurred while updating the property.")
    } finally {
      setIsSubmitting(false)
    }
  }

  // Render loading state
  if (isLoading) {
    return (
      <RoleGuard requiredRole="super_admin">
        <div className="flex-1 overflow-auto">
          <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
            <div className="flex h-16 items-center justify-between px-4 md:px-6">
              <div className="flex items-center gap-2">
                <MobileNav />
                <Building2 className="h-6 w-6 text-primary" />
                <h1 className="text-xl font-bold">SevenSeas Lands</h1>
              </div>
              <UserNav />
            </div>
          </header>
          <main className="flex-1 overflow-auto">
            <div className="container py-6 md:py-8">
              <div className="mb-6 flex items-center gap-2">
                <Button variant="ghost" size="icon" className="mr-2">
                  <ArrowLeft className="h-4 w-4" />
                </Button>
                <div>
                  <Skeleton className="h-8 w-48" />
                  <Skeleton className="h-4 w-32 mt-1" />
                </div>
              </div>

              <div className="space-y-8">
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
                  <Skeleton className="h-[400px] w-full" />
                  <Skeleton className="h-[400px] w-full" />
                  <Skeleton className="h-[200px] w-full" />
                </div>
              </div>
            </div>
          </main>
        </div>
      </RoleGuard>
    )
  }

  // Render error state
  if (isError) {
    return (
      <RoleGuard requiredRole="super_admin">
        <div className="flex-1 overflow-auto">
          <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
            <div className="flex h-16 items-center justify-between px-4 md:px-6">
              <div className="flex items-center gap-2">
                <MobileNav />
                <Building2 className="h-6 w-6 text-primary" />
                <h1 className="text-xl font-bold">SevenSeas Lands</h1>
              </div>
              <UserNav />
            </div>
          </header>
          <main className="flex-1 overflow-auto">
            <div className="container py-6 md:py-8">
              <Alert variant="destructive" className="mb-6">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>Failed to load property data. Please try again.</AlertDescription>
              </Alert>

              <div className="flex gap-4">
                <Button
                  onClick={() => {
                    refresh()
                    refreshLots()
                  }}
                >
                  Retry
                </Button>
                <Button variant="outline" onClick={() => router.push("/property-management")}>
                  Back to Properties
                </Button>
              </div>
            </div>
          </main>
        </div>
      </RoleGuard>
    )
  }

  if (!site) {
    return (
      <RoleGuard requiredRole="super_admin">
        <div className="flex h-screen flex-col items-center justify-center">
          <h2 className="text-2xl font-bold">Property Not Found</h2>
          <p className="text-muted-foreground">The property you're trying to edit doesn't exist.</p>
          <Button className="mt-4" onClick={() => router.push("/property-management")}>
            Back to Property Management
          </Button>
        </div>
      </RoleGuard>
    )
  }

  const saveCosts = async () => {
    try {
      // Update site with new development costs
      await updateSite({
        ...site,
        developmentCost: developmentCost,
      })

      toast
    } catch (error) {
      toast.error("An error occurred while saving development costs.")
    }
  }

  return (
    <RoleGuard requiredRole="super_admin">
      <div className="flex-1 overflow-auto">
        <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
          <div className="flex h-16 items-center justify-between px-4 md:px-6">
            <div className="flex items-center gap-3">
              <MobileNav />
              <Button variant="ghost" size="icon" onClick={() => router.back()} className="mr-2">
                <ArrowLeft className="h-4 w-4" />
                <span className="sr-only">Go back</span>
              </Button>
              <div>
                <h2 className="text-xl font-semibold tracking-tight">{formData.name || "Edit Property"}</h2>
                <p className="text-muted-foreground flex items-center gap-1 text-sm">
                  <MapPin className="h-3 w-3" /> {formData.city || "Address not specified"}
                </p>
              </div>
            </div>
            <UserNav />
          </div>
        </header>
        <main className="flex-1 overflow-auto">
          <div className="container py-6 md:py-8">
            <form onSubmit={handleSubmit}>
              <Tabs defaultValue="details" className="w-full">
                <TabsList className="grid w-full grid-cols-3 mb-4 md:mb-8">
                  <TabsTrigger value="details">Site Details</TabsTrigger>
                  <TabsTrigger value="lots">Manage Lots</TabsTrigger>
                  <TabsTrigger value="costs">Manage Costs</TabsTrigger>
                </TabsList>

                {/* Site Details Management */}
                <TabsContent value="details" className="space-y-8">
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
                    {/* Basic Information */}
                    <Card>
                      <CardHeader>
                        <CardTitle>Basic Information</CardTitle>
                        <CardDescription>Update the basic details of the land site.</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="name">
                            Project/Site Name <span className="text-red-500">*</span>
                          </Label>
                          <Input
                            id="name"
                            name="name"
                            placeholder="Enter project/site name"
                            value={formData.name}
                            onChange={handleInputChange}
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="address">
                            Address <span className="text-red-500">*</span>
                          </Label>
                          <Input
                            id="address"
                            name="address"
                            placeholder="Enter full address"
                            value={formData.address}
                            onChange={handleInputChange}
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="city">
                            City <span className="text-red-500">*</span>
                          </Label>
                          <Input
                            id="city"
                            name="city"
                            placeholder="Enter city"
                            value={formData.city}
                            onChange={handleInputChange}
                            required
                          />
                        </div>
                        {/* <div className="space-y-2">
                          <Label htmlFor="projectLocation">
                            Project Location <span className="text-red-500">*</span>
                          </Label>
                          <Input
                            id="projectLocation"
                            name="projectLocation"
                            placeholder="Enter detailed project location"
                            value={formData.projectLocation}
                            onChange={handleInputChange}
                          />
                        </div> */}
                        <div className="space-y-2">
                          <Label htmlFor="description">Description</Label>
                          <Textarea
                            id="description"
                            name="description"
                            placeholder="Enter site description"
                            value={formData.description}
                            onChange={handleInputChange}
                            rows={4}
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="size">
                              Total Size (sqft) <span className="text-red-500">*</span>
                            </Label>
                            <Input
                              id="size"
                              name="size"
                              placeholder="Enter size in sqft"
                              value={formData.size}
                              onChange={handleNumberChange}
                              required
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="totalLots">
                              Total Lots <span className="text-red-500">*</span>
                            </Label>
                            <Input
                              id="totalLots"
                              name="totalLots"
                              placeholder="Enter number of lots"
                              value={lotssState.length.toString()}
                              disabled
                              required
                            />
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Pricing and Media */}
                    <Card>
                      <CardHeader>
                        <CardTitle>Pricing & Media</CardTitle>
                        <CardDescription>Update pricing details and site images.</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="priceMin">
                              Minimum Price (LKR) <span className="text-red-500">*</span>
                            </Label>
                            <Input
                              id="priceMin"
                              name="priceMin"
                              placeholder="Enter minimum price"
                              value={formData.priceMin}
                              onChange={handleNumberChange}
                              disabled
                              required
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="priceMax">
                              Maximum Price (LKR) <span className="text-red-500">*</span>
                            </Label>
                            <Input
                              id="priceMax"
                              name="priceMax"
                              placeholder="Enter maximum price"
                              value={formData.priceMax}
                              onChange={handleNumberChange}
                              disabled
                              required
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label>Site Image</Label>
                          <div className="mt-1 flex justify-center rounded-md border-2 border-dashed border-gray-300 px-6 pt-5 pb-6">
                            {imagePreview ? (
                              <div className="relative w-full">
                                <img
                                  src={imagePreview || "/placeholder.svg"}
                                  alt="Preview"
                                  className="h-48 w-full rounded-md object-cover"
                                />
                                <Button
                                  type="button"
                                  variant="destructive"
                                  size="icon"
                                  className="absolute top-2 right-2 h-8 w-8"
                                  onClick={clearImagePreview}
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              </div>
                            ) : (
                              // <div className="space-y-1 text-center">
                              //   <Upload className="mx-auto h-12 w-12 text-muted-foreground" />
                              //   <div className="flex text-sm text-muted-foreground">
                              //     <label
                              //       htmlFor="image-upload"
                              //       className="relative cursor-pointer rounded-md font-medium text-primary hover:text-primary/80 focus-within:outline-none"
                              //     >
                              //       <span>Upload an image</span>
                              //       <input
                              //         id="image-upload"
                              //         name="image-upload"
                              //         type="file"
                              //         accept="image/*"
                              //         className="sr-only"
                              //         onChange={handleImageUpload}
                              //       />
                              //     </label>
                              //     <p className="pl-1">or drag and drop</p>
                              //   </div>
                              //   <p className="text-xs text-muted-foreground">PNG, JPG, GIF up to 10MB</p>
                              // </div>
                              <div className="space-y-2">
                                <Label htmlFor="imageUrl">Site Image URL</Label>
                                <div className="space-y-4">
                                  {formData.imageUrl ? (
                                    <div className="relative w-full">
                                      <img
                                        src={formData.imageUrl || "/placeholder.svg"}
                                        alt="Preview"
                                        className="h-48 w-full rounded-md object-cover"
                                      />
                                      {/* <Button
                                        type="button"
                                        variant="destructive"
                                        size="icon"
                                        className="absolute top-2 right-2 h-8 w-8"
                                        onClick={() => updateFormData({ imageUrl: "" })}
                                      >
                                        <X className="h-4 w-4" />
                                      </Button> */}
                                    </div>
                                  ) : null}
                                  <Input
                                    id="imageUrl"
                                    name="imageUrl"
                                    type="url"
                                    placeholder="Enter image URL (e.g., https://example.com/image.jpg)"
                                    value={formData.imageUrl || ""}
                                    onChange={handleInputChange}
                                  />
                                  <p className="text-xs text-muted-foreground">
                                    Provide a direct URL to an image for the property
                                  </p>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Legal & Survey Information */}
                    <Card className="col-span-1 md:col-span-2">
                      <CardHeader>
                        <CardTitle>Legal & Survey Information</CardTitle>
                        <CardDescription>Update legal and survey details for this land site.</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        {/* Deed Information */}
                        <div>
                          <h3 className="text-md font-medium mb-4">Deed Information</h3>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor="deedNumber">
                                Deed Number <span className="text-red-500">*</span>
                              </Label>
                              <Input
                                id="deedNumber"
                                name="deedNumber"
                                placeholder="Enter deed number"
                                value={formData.deedNumber}
                                onChange={handleInputChange}
                                required
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="lawyerName">
                                Lawyer Name <span className="text-red-500">*</span>
                              </Label>
                              <Input
                                id="lawyerName"
                                name="lawyerName"
                                placeholder="Enter lawyer name"
                                value={formData.lawyerName}
                                onChange={handleInputChange}
                                required
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="deedDate">
                                Deed Date <span className="text-red-500">*</span>
                              </Label>
                              <Popover>
                                <PopoverTrigger asChild>
                                  <Button
                                    variant="outline"
                                    className="w-full justify-start text-left font-normal bg-transparent"
                                    id="deedDate"
                                  >
                                    <Calendar className="mr-2 h-4 w-4" />
                                    {formData.deedDate ? (
                                      format(formData.deedDate, "PPP")
                                    ) : (
                                      <span className="text-muted-foreground">Select date</span>
                                    )}
                                  </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0">
                                  <CalendarComponent
                                    mode="single"
                                    selected={formData.deedDate || undefined}
                                    onSelect={(date) =>
                                      handleDateChange(date instanceof Date ? date : null, "deedDate")
                                    }
                                  />
                                </PopoverContent>
                              </Popover>
                            </div>
                          </div>
                        </div>

                        {/* Survey Information */}
                        <div>
                          <h3 className="text-md font-medium mb-4">Survey Information</h3>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor="planNumber">
                                Plan Number <span className="text-red-500">*</span>
                              </Label>
                              <Input
                                id="planNumber"
                                name="planNumber"
                                placeholder="Enter plan number"
                                value={formData.planNumber}
                                onChange={handleInputChange}
                                required
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="surveyorName">
                                Surveyor Name <span className="text-red-500">*</span>
                              </Label>
                              <Input
                                id="surveyorName"
                                name="surveyorName"
                                placeholder="Enter surveyor name"
                                value={formData.surveyorName}
                                onChange={handleInputChange}
                                required
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="planDate">
                                Plan Date <span className="text-red-500">*</span>
                              </Label>
                              <Popover>
                                <PopoverTrigger asChild>
                                  <Button
                                    variant="outline"
                                    className="w-full justify-start text-left font-normal bg-transparent"
                                    id="planDate"
                                  >
                                    <Calendar className="mr-2 h-4 w-4" />
                                    {formData.planDate ? (
                                      format(formData.planDate, "PPP")
                                    ) : (
                                      <span className="text-muted-foreground">Select date</span>
                                    )}
                                  </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0">
                                  <CalendarComponent
                                    mode="single"
                                    selected={formData.planDate || undefined}
                                    onSelect={(date) =>
                                      handleDateChange(date instanceof Date ? date : null, "planDate")
                                    }
                                  />
                                </PopoverContent>
                              </Popover>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Land Statistics */}
                    <Card className="col-span-1 md:col-span-2">
                      <CardHeader>
                        <CardTitle>Land Statistics</CardTitle>
                        <CardDescription>Update land statistics related info.</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        {/* Land Information */}
                        <div>
                          <h3 className="text-md font-medium mb-4">Land Information</h3>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor="deedNumber">
                                Land Extent <span className="text-red-500">*</span>
                              </Label>
                              <Input
                                id="landExtent"
                                name="landExtent"
                                placeholder="Enter land extent"
                                value={formData.landExtent}
                                onChange={handleNumberChange}
                                required
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="lawyerName">
                                Non Saleable <span className="text-red-500">*</span>
                              </Label>
                              <Input
                                id="nonSaleable"
                                name="nonSaleable"
                                placeholder="Enter non saleable area"
                                value={formData.nonSaleable}
                                onChange={handleNumberChange}
                                required
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="lawyerName">
                                Total Land Purchasing Value <span className="text-red-500">*</span>
                              </Label>
                              <Input
                                id="totalLandPurchasingValue"
                                name="totalLandPurchasingValue"
                                placeholder="Enter non saleable area"
                                value={formData.totalLandPurchasingValue}
                                onChange={handleNumberChange}
                                required
                              />
                            </div>
                          </div>
                        </div>

                        {/* Custom Information */}
                        <div>
                          <h3 className="text-md font-medium mb-4">Custom Information</h3>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor="planNumber">
                                Ownership <span className="text-red-500">*</span>
                              </Label>
                              <Input
                                id="ownership"
                                name="ownership"
                                placeholder="Enter ownership percentage"
                                value={formData.ownership}
                                onChange={handleNumberChange}
                                required
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="surveyorName">
                                Average Sale Price Per Perch <span className="text-red-500">*</span>
                              </Label>
                              <Input
                                id="surveyorName"
                                name="surveyorName"
                                placeholder="Enter surveyor name"
                                value={formData.avgSalePricePerPerch}
                                onChange={handleNumberChange}
                                required
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor="surveyorName">
                                Discount Percentage <span className="text-red-500">*</span>
                              </Label>
                              <Input
                                id="discountPercentage"
                                name="discountPercentage"
                                placeholder="Enter discount percentage"
                                value={formData.discountPercentage}
                                onChange={handleNumberChange}
                                required
                              />
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Amenities */}
                    <Card className="col-span-1 md:col-span-2">
                      <CardHeader>
                        <CardTitle>Amenities</CardTitle>
                        <CardDescription>Update the amenities available at this land site.</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                          {COMMON_AMENITIES.map((amenity) => (
                            <div key={amenity} className="flex items-center space-x-2">
                              <Checkbox
                                id={`amenity-${amenity}`}
                                checked={formData.amenities.includes(amenity)}
                                onCheckedChange={() => handleAmenityToggle(amenity)}
                              />
                              <label
                                htmlFor={`amenity-${amenity}`}
                                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                              >
                                {amenity}
                              </label>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </TabsContent>

                {/* Lots Management */}
                <TabsContent value="lots" className="space-y-6">
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                      <div>
                        <CardTitle>Manage Lots</CardTitle>
                        <CardDescription>Edit, add, or remove lots for this land site.</CardDescription>
                      </div>
                      <Button type="button" onClick={openAddLotDialog}>
                        <Plus className="mr-2 h-4 w-4" />
                        Add Lot
                      </Button>
                    </CardHeader>
                    <CardContent>
                      <div className="overflow-x-auto rounded-md border">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Lot Number</TableHead>
                              <TableHead className="text-right">Size (sqft)</TableHead>
                              <TableHead className="text-right">Price</TableHead>
                              <TableHead>Status</TableHead>
                              <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {lotssState.length === 0 ? (
                              <TableRow>
                                <TableCell colSpan={5} className="h-24 text-center">
                                  No lots found. Add some lots to this site.
                                </TableCell>
                              </TableRow>
                            ) : (
                              lotssState.map((lot) => (
                                <TableRow key={lot.id}>
                                  <TableCell className="font-medium">{lot.lotNumber}</TableCell>
                                  <TableCell className="text-right">{lot.size.toLocaleString()}</TableCell>
                                  <TableCell className="text-right">
                                    {new Intl.NumberFormat("en-US", {
                                      style: "currency",
                                      currency: "LKR",
                                      minimumFractionDigits: 0,
                                      maximumFractionDigits: 0,
                                    }).format(lot.listingPrice)}
                                  </TableCell>
                                  <TableCell>
                                    <Badge
                                      variant={lot.status === "Available" ? "default" : "secondary"}
                                      className={
                                        lot.status === "Available"
                                          ? "bg-green-100 text-green-800"
                                          : "bg-red-100 text-red-800"
                                      }
                                    >
                                      {lot.status}
                                    </Badge>
                                  </TableCell>
                                  <TableCell className="text-right">
                                    <div className="flex justify-end gap-2">
                                      <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => openEditLotDialog(lot)}
                                      >
                                        <Plus className="h-4 w-4" />
                                        <span className="sr-only">Edit</span>
                                      </Button>
                                      <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => lot.id && deleteLot(lot.id)}
                                      >
                                        <Trash2 className="h-4 w-4" />
                                        <span className="sr-only">Delete</span>
                                      </Button>
                                    </div>
                                  </TableCell>
                                </TableRow>
                              ))
                            )}
                          </TableBody>
                        </Table>
                      </div>
                    </CardContent>
                    <CardFooter className="flex justify-between">
                      <div className="text-sm text-muted-foreground">Total: {lotssState.length} lots</div>
                      <div className="flex gap-2">
                        <Badge variant="outline" className="bg-green-50">
                          <div className="flex items-center gap-1">
                            <div className="h-2 w-2 rounded-full bg-green-500"></div>
                            <span>{lotssState.filter((lot) => lot.status === "Available").length} Available</span>
                          </div>
                        </Badge>
                        <Badge variant="outline" className="bg-red-50">
                          <div className="flex items-center gap-1">
                            <div className="h-2 w-2 rounded-full bg-red-500"></div>
                            <span>{lotssState.filter((lot) => lot.status === "Sold").length} Sold</span>
                          </div>
                        </Badge>
                      </div>
                    </CardFooter>
                  </Card>
                </TabsContent>

                {/* Cost Management */}
                <TabsContent value="costs" className="space-y-8">
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold">Development Costs</h3>
                      <Button onClick={() => setShowCostForm(!showCostForm)} variant="outline" type="button">
                        <Plus className="h-4 w-4 mr-2" />
                        Add Cost
                      </Button>
                    </div>

                    {/* Add Cost Form */}
                    {showCostForm && (
                      <Card className="p-6">
                        <div className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <Label htmlFor="costCategory">Cost Category</Label>
                              <Select
                                value={newCost.category}
                                onValueChange={(value) => setNewCost({ ...newCost, category: value, type: "" })}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Select category" />
                                </SelectTrigger>
                                <SelectContent>
                                  {COST_CATEGORIES_LIST.map((category) => (
                                    <SelectItem key={category} value={category}>
                                      {category}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <Label htmlFor="costType">Cost Type</Label>
                              <Input
                                list="cost-types"
                                value={newCost.type}
                                onChange={(e) => setNewCost({ ...newCost, type: e.target.value })}
                                placeholder="Enter or select cost type"
                              />
                              <datalist id="cost-types">
                                {newCost.category &&
                                  CATEGORY_TYPES_MAP[newCost.category as keyof typeof CATEGORY_TYPES_MAP]?.map(
                                    (type) => <option key={type} value={type} />,
                                  )}
                              </datalist>
                            </div>
                          </div>
                          <div>
                            {/* <Label htmlFor="costAmount">Maximum Amount (LKR)</Label>
                            <Input
                              type="number"
                              value={newCost.amount}
                              onChange={(e) => setNewCost({ ...newCost, amount: e.target.value })}
                              placeholder="Enter maximum amount"
                            /> */}
                            <Label htmlFor="costAmount">Maximum Amount (LKR)</Label>
                            <Input
                              id="costAmount"
                              type="text"
                              inputMode="numeric"
                              value={
                                newCost.amount
                                  ? Number(newCost.amount).toLocaleString("en-US")
                                  : ""
                              }
                              onChange={(e) => {
                                // remove commas and non-digits
                                const raw = e.target.value.replace(/,/g, "").replace(/\D/g, "")
                                setNewCost({ ...newCost, amount: raw })
                              }}
                              placeholder="Enter maximum amount"
                            />
                          </div>
                          <div className="flex gap-2">
                            <Button type="button" onClick={handleAddCost}>
                              {editingCostIndex !== null ? "Update Cost" : "Add Cost"}
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => {
                                setShowCostForm(false)
                                setEditingCostIndex(null)
                                setNewCost({ category: "", type: "", amount: "" })
                              }}
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      </Card>
                    )}

                    {/* Existing Costs List */}
                    <div className="space-y-4">
                      {developmentCost.map((cost, index) => (
                        <Card key={index} className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <Badge variant="secondary">{cost.category}</Badge>
                                <span className="text-sm font-medium">{cost.type}</span>
                              </div>
                              <p className="text-sm text-muted-foreground">
                                Maximum: LKR {cost.amount ? Number(cost.amount).toLocaleString() : "Not set"}
                              </p>
                            </div>
                            <div className="flex gap-2">
                              <Button variant="outline" size="sm" onClick={() => handleEditCost(index)} type="button">
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button variant="outline" size="sm" onClick={() => handleDeleteCost(index)} type="button">
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </Card>
                      ))}
                      {developmentCost.length === 0 && (
                        <div className="text-center py-8 text-muted-foreground">
                          No development costs added yet. Click "Add Cost" to get started.
                        </div>
                      )}
                    </div>
                  </div>
                </TabsContent>
              </Tabs>

              <div className="mt-8 flex justify-end gap-4">
                <Button type="button" variant="outline" onClick={() => router.back()} disabled={isSubmitting}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "Save Changes"
                  )}
                </Button>
              </div>
            </form>
          </div>
        </main>
      </div>

      {/* Lot Edit/Add Dialog */}
      <Dialog open={isLotDialogOpen} onOpenChange={setIsLotDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingLot ? "Edit Lot" : "Add New Lot"}</DialogTitle>
            <DialogDescription>
              {editingLot ? "Update the details for this lot." : "Add a new lot to this land site."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="lotNumber">
                Lot Number <span className="text-red-500">*</span>
              </Label>
              <Input
                id="lotNumber"
                name="lotNumber"
                placeholder="Enter lot number"
                value={lotFormData.lotNumber}
                onChange={handleLotInputChange}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="size">
                Size (sqft) <span className="text-red-500">*</span>
              </Label>
              <Input
                id="size"
                name="size"
                placeholder="Enter size in sqft"
                value={lotFormData.size}
                onChange={handleLotNumberChange}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="listingPrice">
                Price (LKR) <span className="text-red-500">*</span>
              </Label>
              <Input
                id="listingPrice"
                name="listingPrice"
                placeholder="Enter price"
                value={lotFormData.listingPrice}
                onChange={handleLotNumberChange}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <select
                id="status"
                name="status"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                value={lotFormData.status}
                onChange={handleLotInputChange}
              >
                <option value="Available">Available</option>
                <option value="Sold">Sold</option>
              </select>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setIsLotDialogOpen(false)}>
              Cancel
            </Button>
            <Button type="button" onClick={saveLot}>
              {editingLot ? "Update Lot" : "Add Lot"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </RoleGuard>
  )
}
