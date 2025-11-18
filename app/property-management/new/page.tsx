"use client"

import type React from "react"
import { Edit, ChevronLeft, ChevronRight, ArrowLeft } from "lucide-react"
import { X, Plus, Trash2 } from "lucide-react"

import { useCallback, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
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
import { toast } from "react-hot-toast"
import { UserNav } from "@/components/user-nav"
import { MobileNav } from "@/components/mobile-nav"
import type { Lot } from "@/types/Lot"
import { COMMON_AMENITIES } from "@/lib/data"
import { useSites } from "@/hooks/use-sites"
import type { AdvancedSite } from "@/types/Site"
import type { SiteStatus } from "@/types/Site"
import { COST_CATEGORIES_LIST, CATEGORY_TYPES_MAP } from "@/lib/cost-categories"

type LotFormData = {
  lotNumber: string
  size: string
  listingPrice: string
  status: "Available" | "Sold" | "Reserved"
}

// Custom hook for managing property form data
function usePropertyForm() {
  const [formData, setFormData] = useState<Partial<AdvancedSite> & { lots?: Lot[] }>({
    name: "",
    address: "",
    description: "",
    size: 0,
    priceRange: { min: 0, max: 0 },
    totalLots: 0,
    amenities: [],
    status: "active",
    imageUrl: "",
    deedNumber: "",
    lawyerName: "",
    deedDate: "",
    planNumber: "",
    surveyorName: "",
    planDate: "",
    availableLots: 0,
    city: "",
    lots: [],
    landExtent: 0,
    nonSaleable: 0,
    totalLandPurchasingValue: 0,
    ownership: 0,
    developmentCost: [],
    avgSalePricePerPerch: 0,
    discountPercentage: 0,
  })

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }, [])

  const handleNumberChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    if (value === "" || /^\d*\.?\d*$/.test(value)) {
      setFormData((prev) => ({ ...prev, [name]: value === "" ? 0 : value }))
    }
  }, [])

  // const handlePriceChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
  //   const { name, value } = e.target
  //   if (value === "" || /^\d+$/.test(value)) {
  //     const numValue = value === "" ? 0 : Number.parseInt(value)
  //     setFormData((prev) => ({
  //       ...prev,
  //       priceRange: {
  //         min: name === "priceMin" ? numValue : (prev.priceRange?.min ?? 0),
  //         max: name === "priceMax" ? numValue : (prev.priceRange?.max ?? 0),
  //       },
  //     }))
  //   }
  // }, [])

  const handlePriceChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    const rawValue = value.replace(/,/g, "")

    if (rawValue === "" || /^\d+$/.test(rawValue)) {
      const numValue = rawValue === "" ? 0 : Number.parseInt(rawValue, 10)

      setFormData((prev) => ({
        ...prev,
        priceRange: {
          min: name === "priceMin" ? numValue : (prev.priceRange?.min ?? 0),
          max: name === "priceMax" ? numValue : (prev.priceRange?.max ?? 0),
        },
      }))
    }
  }, [])

  const handleAmenityToggle = useCallback((amenity: string) => {
    setFormData((prev) => {
      const amenities = [...(prev.amenities || [])]
      if (amenities.includes(amenity)) {
        return { ...prev, amenities: amenities.filter((a) => a !== amenity) }
      } else {
        return { ...prev, amenities: [...amenities, amenity] }
      }
    })
  }, [])

  const updateFormData = useCallback((updates: Partial<AdvancedSite & { lots?: Lot[] }>) => {
    setFormData((prev) => ({ ...prev, ...updates }))
  }, [])

  return {
    formData,
    setFormData,
    handleInputChange,
    handleNumberChange,
    handlePriceChange,
    handleAmenityToggle,
    updateFormData,
  }
}

// Form steps configuration
const FORM_STEPS = [
  {
    id: "basic",
    title: "Basic Information",
    description: "Enter the basic details of the land site",
  },
  {
    id: "legal",
    title: "Legal & Survey",
    description: "Enter legal documentation details",
  },
  {
    id: "pricing",
    title: "Pricing & Amenities",
    description: "Set pricing and select amenities",
  },
  {
    id: "lots",
    title: "Define Lots",
    description: "Add individual lots for this land site",
  },
  {
    id: "cost",
    title: "Cost Estimation",
    description: "Expected costs & other fees",
  },
  {
    id: "review",
    title: "Review & Submit",
    description: "Review all information before submitting",
  },
]

// const COST_CATEGORIES_LIST = [
//   "COST OF PURCHASE",
//   "DEVELOPMENT COST",
//   "APPROVAL AND SURVEY COST",
//   "UTILITIES",
//   "TRAVELLING",
//   "COST OF SALES / ADVERTISING",
//   "COST OF ADMIN",
//   "GOVERNMENT TAX & LEVY",
// ]

// const CATEGORY_TYPES_MAP = {
//   "COST OF PURCHASE": [
//     "Total Land Purchasing Value - Insert Value",
//     "Deed Fee",
//     "Title Insurance",
//     "Stamps Fee",
//     "Attestation Fee",
//     "Valuation Report Fee",
//     "Title Checking & Reports Fee",
//     "Introducers Commission Fee",
//     "Other Charges",
//   ],
//   "DEVELOPMENT COST": [
//     "Survey Charges Fee",
//     "Clearing / Cutting / Filling & Leveling Cost",
//     "Construction of Culvert / Drains / Walls / Structures Cost",
//     "Common Area Development Cost",
//     "Construction of Roadways Cost",
//     "Construction of a Hut / Site Utility Items",
//     "Boundary Stones & Demarcation Poles / Fencing Cost",
//     "Project Maintenance, Piling Lowlands / Labor Cost",
//     "Contingencies Cost",
//     "Grass Planting Cost",
//     "Project Board and Lot Board Installation Cost",
//   ],
//   "APPROVAL AND SURVEY COST": ["Incidental Cost / Donation / Compensation", "Other Costs"],
//   UTILITIES: ["Providing Water Cost", "Providing Electricity", "Utility Maintenance"],
//   TRAVELLING: ["Head / AGM R/E / Manager Travelling Cost", "Entertainment / Sundry Exp Cost"],
//   "COST OF SALES / ADVERTISING": [
//     "Banners Cost",
//     "Banners Approval Cost",
//     "Hand Bills / Distributions Costs",
//     "Sales Opening Day Costs",
//     "Lot Boards Costs",
//     "Entertainment & Promotion Cost",
//     "Hoardings Cost",
//     "Facebook / Ikman / Newspaper / TV Advertising Cost",
//     "Mobile Unit / Approvals Cost",
//   ],
//   "COST OF ADMIN": [
//     "Office Rent Cost",
//     "Sales Commissions Cost",
//     "Recovery Commissions Cost",
//     "Sales Manager Commissions",
//     "Project Officer Salary Cost",
//     "Office Staff Cost",
//     "Others Cost",
//   ],
//   "GOVERNMENT TAX & LEVY": ["VAT Cost", "NBT Cost", "Other Tax Cost"],
// }

export default function NewPropertyPage() {
  const router = useRouter()
  
  const [siteId] = useState("new")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isLotDialogOpen, setIsLotDialogOpen] = useState(false)
  const [editingLot, setEditingLot] = useState<Lot | null>(null)
  const [lotFormData, setLotFormData] = useState<LotFormData>({
    lotNumber: "",
    size: "",
    listingPrice: "",
    status: "Available",
  })
  // Add this near the top of the component with other state declarations
  const [localLots, setLocalLots] = useState<Lot[]>([])
  const [mapPreviewUrl, setMapPreviewUrl] = useState<string>("")

  const [currentStep, setCurrentStep] = useState(0)
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set())

  // Navigation functions
  const goToNextStep = () => {
    if (currentStep < FORM_STEPS.length - 1) {
      setCompletedSteps((prev) => new Set(prev).add(currentStep))
      setCurrentStep(currentStep + 1)
    }
  }

  const goToPreviousStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const goToStep = (step: number) => {
    if (step <= currentStep || completedSteps.has(step - 1)) {
      setCurrentStep(step)
    }
  }

  // Validation for each step
  const validateCurrentStep = (): boolean => {
    switch (currentStep) {
      case 0:
        return !!(formData.name && formData.address && formData.city && formData.size)
      case 1:
        return !!(
          formData.deedNumber &&
          formData.lawyerName &&
          formData.deedDate &&
          formData.planNumber &&
          formData.surveyorName &&
          formData.planDate
        )
      case 2:
        return !!(formData.priceRange?.min && formData.priceRange?.max)
      case 3:
        return localLots.length > 0
      case 4:
        return !!(
          formData.landExtent &&
          formData.nonSaleable &&
          formData.totalLandPurchasingValue &&
          formData.ownership &&
          formData.developmentCost &&
          formData.avgSalePricePerPerch &&
          formData.discountPercentage
        )
      case 5:
        return true
      default:
        return false
    }
  }

  // Use our custom hooks
  const {
    formData,
    setFormData,
    handleInputChange,
    handleNumberChange,
    handlePriceChange,
    handleAmenityToggle,
    updateFormData,
  } = usePropertyForm()

  // Use the SWR hooks
  const { sites, createSite } = useSites()
  const handleLotInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setLotFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleLotNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    const rawValue = value.replace(/,/g, "")

    if (rawValue === "" || /^\d*\.?\d*$/.test(rawValue)) {
      setLotFormData((prev) => ({
        ...prev,
        [name]: rawValue === "" ? "" : rawValue,
      }))
    }
  }

  const openEditLotDialog = (lot: Lot) => {
    setEditingLot(lot)
    setLotFormData({
      lotNumber: lot.lotNumber,
      size: lot.size.toString(),
      listingPrice: lot.listingPrice.toString(),
      status: lot.status,
    })
    setIsLotDialogOpen(true)
  }

  const openAddLotDialog = () => {
    setEditingLot(null)
    setLotFormData({
      lotNumber: `${(localLots.length + 1).toString().padStart(3, "0")}`,
      size: "",
      listingPrice: "",
      status: "Available",
    })
    setIsLotDialogOpen(true)
  }

  const extractMapUrl = (url: string): string => {
    if (!url) return ""

    try {
      // Handle different Google Maps URL formats
      if (
        url.includes("google.com/maps") ||
        url.includes("maps.google.com") ||
        url.includes("goo.gl/maps") ||
        url.includes("maps.app.goo.gl")
      ) {
        // If it's already an embed URL, return as is
        if (url.includes("/embed")) {
          return url
        }

        // Extract coordinates from URL if present
        const coordMatch = url.match(/@(-?\d+\.?\d*),(-?\d+\.?\d*)/)
        if (coordMatch) {
          const [, lat, lng] = coordMatch
          return `https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3000!2d${lng}!3d${lat}!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2z`
        }

        // Extract place ID if present
        const placeMatch = url.match(/place\/([^/]+)/)
        if (placeMatch) {
          const place = encodeURIComponent(placeMatch[1].replace(/\+/g, " "))
          return `https://www.google.com/maps/embed/v1/place?q=${place}`
        }

        // Extract search query from URL
        const qMatch = url.match(/[?&]q=([^&]+)/)
        if (qMatch) {
          const query = decodeURIComponent(qMatch[1].replace(/\+/g, " "))
          return `https://www.google.com/maps/embed/v1/place?q=${encodeURIComponent(query)}`
        }

        // For shortened URLs or other formats, create a basic embed
        const encodedUrl = encodeURIComponent(url)
        return `https://www.google.com/maps/embed?pb=!1m14!1m12!1m3!1d3000!2d0!3d0!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!2m1!1s${encodedUrl}`
      }

      return ""
    } catch (error) {
      console.error("Error processing map URL:", error)
      return ""
    }
  }

  const handleAddressChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))

    if (name === "address" && value) {
      const embedUrl = extractMapUrl(value)
      setMapPreviewUrl(embedUrl)
    } else if (name === "address" && !value) {
      setMapPreviewUrl("")
    }
  }, [])

  // Save lot (only to local state, not to backend)
  const saveLot = () => {
    if (!lotFormData.lotNumber || !lotFormData.size || !lotFormData.listingPrice) {
      toast.error("Please fill in all required lot fields.")
      return
    }

    try {
      const tempLot = {
        id: editingLot ? editingLot.id : `temp-${Date.now()}`,
        siteId: siteId,
        lotNumber: lotFormData.lotNumber,
        size: Number.parseFloat(lotFormData.size),
        listingPrice: Number.parseInt(lotFormData.listingPrice),
        status: lotFormData.status as "Available" | "Sold" | "Reserved",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      // Update local state without API calls
      if (editingLot) {
        const updatedLots = localLots.map((lot) => (lot.id === editingLot.id ? tempLot : lot))
        setLocalLots(updatedLots)
        updateFormData({ lots: updatedLots })
      } else {
        const newLots = [...localLots, tempLot]
        setLocalLots(newLots)
        updateFormData({ lots: newLots, totalLots: newLots.length })
      }

      // Close dialog
      setIsLotDialogOpen(false)

      toast.success(`Lot ${editingLot ? "updated" : "added"} successfully.`)
    } catch (error) {
      toast.error("An error occurred while saving the lot.")
    }
  }

  // Delete lot (only from local state, not from backend)
  const handleDeleteLot = (lotId: string) => {
    try {
      const filteredLots = localLots.filter((lot) => lot.id !== lotId)
      setLocalLots(filteredLots)
      updateFormData({ lots: filteredLots, totalLots: filteredLots.length })

      toast.success("Lot removed successfully.")
    } catch (error) {
      toast.error("An error occurred while removing the lot.")
    }
  }

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      if (
        !formData.name ||
        !formData.address ||
        !formData.size ||
        !formData.priceRange?.min ||
        !formData.priceRange?.max ||
        !formData.deedNumber ||
        !formData.lawyerName ||
        !formData.deedDate ||
        !formData.planNumber ||
        !formData.surveyorName ||
        !formData.planDate
      ) {
        toast.error("Please fill in all required fields.")
        setIsSubmitting(false)
        return
      }

      // Check if lots are defined
      if (localLots.length === 0) {
        toast.error("Please define at least one lot for the site.")
        setIsSubmitting(false)
        return
      }

      // Prepare the site data with lots
      const now = new Date().toISOString()
      const siteData: Omit<AdvancedSite, "id"> = {
        name: formData.name || "",
        address: formData.address || "",
        description: formData.description || "",
        size: formData.size || 0,
        priceRange: {
          min: formData.priceRange?.min || 0,
          max: formData.priceRange?.max || 0,
        },
        totalLots: localLots.length,
        availableLots: localLots.filter((lot) => lot.status === "Available").length,
        amenities: formData.amenities || [],
        status: (formData.status as SiteStatus) || "active",
        deedNumber: formData.deedNumber || "",
        lawyerName: formData.lawyerName || "",
        deedDate: formData.deedDate || "",
        planNumber: formData.planNumber || "",
        surveyorName: formData.surveyorName || "",
        planDate: formData.planDate || "",
        imageUrl: formData.imageUrl || "",
        city: formData.city || "",
        createdAt: now,
        updatedAt: now,
        lots: localLots.map((lot) => ({
          lotNumber: lot.lotNumber,
          size: lot.size,
          listingPrice: lot.listingPrice,
          status: lot.status,
        })),
        landExtent: formData.landExtent || 0,
        nonSaleable: formData.nonSaleable || 0,
        totalLandPurchasingValue: formData.totalLandPurchasingValue || 0,
        ownership: formData.ownership || 0,
        developmentCost: formData.developmentCost || [],
        avgSalePricePerPerch: formData.avgSalePricePerPerch || 0,
        discountPercentage: formData.discountPercentage || 0,
      }

      console.log("Submitting site data:", siteData)
      // Create the site with lots - this is the only API call we make
      const newSite = await createSite(siteData)

      toast.success("Site created successfully.")

      // Redirect to property management page
      router.push("/property-management")
    } catch (error) {
      toast.error("An error occurred while creating the site.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const updateLocalLots = (newLots: Lot[]) => {
    setLocalLots(newLots)
    updateFormData({ totalLots: newLots.length })
  }

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Main Navigation */}
      {/* <MainNav /> */}

      {/* Main Content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Header */}
        <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
          <div className="flex h-16 items-center justify-between px-4 md:px-6">
            <div className="flex items-center gap-2">
              <MobileNav />
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" onClick={() => router.back()} className="mr-2">
                  <ArrowLeft className="h-4 w-4" />
                </Button>
                <div>
                  <h1 className="text-xl font-bold">Add New Land Site</h1>
                  <p className="text-muted-foreground text-sm">Create a new land site for your property portfolio</p>
                </div>
              </div>
            </div>
            <UserNav />
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto">
          <div className="container py-6 md:py-8">
            <form onSubmit={handleSubmit}>
              {/* Progress Bar */}
              <div className="mb-8">
                <div className="flex items-center justify-between mb-4">
                  {FORM_STEPS.map((step, index) => (
                    <div key={step.id} className={`flex items-center ${index < FORM_STEPS.length - 1 ? "flex-1" : ""}`}>
                      <button
                        type="button"
                        onClick={() => goToStep(index)}
                        disabled={index > currentStep && !completedSteps.has(index - 1)}
                        className={`
                          flex h-10 w-10 items-center justify-center rounded-full border-2 text-sm font-medium
                          ${
                            index === currentStep
                              ? "border-primary bg-primary text-primary-foreground"
                              : completedSteps.has(index)
                                ? "border-primary bg-primary/10 text-primary"
                                : "border-muted-foreground/25 bg-background text-muted-foreground"
                          }
                          ${index <= currentStep || completedSteps.has(index - 1) ? "cursor-pointer" : "cursor-not-allowed opacity-50"}
                        `}
                      >
                        {index + 1}
                      </button>
                      {index < FORM_STEPS.length - 1 && (
                        <div
                          className={`h-0.5 flex-1 mx-2 ${
                            completedSteps.has(index) ? "bg-primary" : "bg-muted-foreground/25"
                          }`}
                        />
                      )}
                    </div>
                  ))}
                </div>
                <div className="text-center">
                  <h2 className="text-lg font-semibold">{FORM_STEPS[currentStep].title}</h2>
                  <p className="text-sm text-muted-foreground">{FORM_STEPS[currentStep].description}</p>
                </div>
              </div>

              {/* Step Content */}
              <div className="min-h-[400px]">
                {/* Step 1: Basic Information */}
                {currentStep === 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Basic Information</CardTitle>
                      <CardDescription>Enter the basic details of the land site.</CardDescription>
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
                          value={formData?.name ?? ""}
                          onChange={handleInputChange}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="address">
                          Location link <span className="text-red-500">*</span>
                        </Label>
                        <Input
                          id="address"
                          name="address"
                          placeholder="Paste Google Maps link here"
                          value={formData?.address ?? ""}
                          onChange={handleAddressChange}
                          required
                        />
                        <p className="text-xs text-muted-foreground">
                          Paste a Google Maps link to show location preview
                        </p>

                        {/* Map Preview */}
                        {mapPreviewUrl && (
                          <div className="mt-4">
                            <div className="relative w-full h-64 rounded-md overflow-hidden border">
                              <iframe
                                src={mapPreviewUrl}
                                width="100%"
                                height="100%"
                                style={{ border: 0 }}
                                allowFullScreen
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                                title="Location Preview"
                              />
                              <Button
                                type="button"
                                variant="destructive"
                                size="icon"
                                className="absolute top-2 right-2 h-8 w-8"
                                onClick={() => {
                                  setMapPreviewUrl("")
                                  updateFormData({ address: "" })
                                }}
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </div>
                            <p className="text-xs text-muted-foreground mt-2">
                              Location preview - Click the X to remove
                            </p>
                          </div>
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="city">
                          Project City <span className="text-red-500">*</span>
                        </Label>
                        <Input
                          id="city"
                          name="city"
                          placeholder="Enter project city"
                          value={formData?.city ?? ""}
                          onChange={handleInputChange}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="description">Description</Label>
                        <Textarea
                          id="description"
                          name="description"
                          placeholder="Enter site description"
                          value={formData?.description ?? ""}
                          onChange={handleInputChange}
                          rows={4}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="size">
                            Total Size (perch) <span className="text-red-500">*</span>
                          </Label>
                          <Input
                            id="size"
                            name="size"
                            placeholder="Enter size in perch"
                            value={formData.size?.toString() || ""}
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
                            value={formData?.totalLots?.toString() ?? ""}
                            onChange={handleNumberChange}
                            disabled
                          />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Step 2: Legal & Survey Information */}
                {currentStep === 1 && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Legal & Survey Information</CardTitle>
                      <CardDescription>Enter legal documentation details.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="pt-2">
                        <h4 className="text-sm font-medium mb-2">Deed Information</h4>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                          <div className="space-y-2">
                            <Label htmlFor="deedNumber">
                              Deed Number <span className="text-red-500">*</span>
                            </Label>
                            <Input
                              id="deedNumber"
                              name="deedNumber"
                              placeholder="Enter deed number"
                              value={formData?.deedNumber ?? ""}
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
                              value={formData?.lawyerName ?? ""}
                              onChange={handleInputChange}
                              required
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="deedDate">
                              Deed Date <span className="text-red-500">*</span>
                            </Label>
                            <Input
                              id="deedDate"
                              name="deedDate"
                              type="date"
                              value={formData?.deedDate}
                              onChange={handleInputChange}
                              required
                            />
                          </div>
                        </div>
                      </div>

                      <div className="pt-2 border-t">
                        <h4 className="text-sm font-medium mb-2">Survey Information</h4>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                          <div className="space-y-2">
                            <Label htmlFor="planNumber">
                              Plan Number <span className="text-red-500">*</span>
                            </Label>
                            <Input
                              id="planNumber"
                              name="planNumber"
                              placeholder="Enter plan number"
                              value={formData?.planNumber}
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
                              value={formData?.surveyorName ?? ""}
                              onChange={handleInputChange}
                              required
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="planDate">
                              Plan Date <span className="text-red-500">*</span>
                            </Label>
                            <Input
                              id="planDate"
                              name="planDate"
                              type="date"
                              value={formData?.planDate}
                              onChange={handleInputChange}
                              required
                            />
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Step 3: Pricing & Amenities */}
                {currentStep === 2 && (
                  <div className="space-y-6">
                    <Card>
                      <CardHeader>
                        <CardTitle>Pricing & Media</CardTitle>
                        <CardDescription>Set pricing details and upload site images.</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="priceMin">
                              Minimum Price (LKR) <span className="text-red-500">*</span>
                            </Label>
                            {/* <Input
                              id="priceMin"
                              name="priceMin"
                              placeholder="Enter minimum price"
                              value={formData.priceRange?.min?.toString() || ""}
                              onChange={handlePriceChange}
                              required
                            /> */}
                            <required />
                            <Input
                              id="priceMin"
                              name="priceMin"
                              placeholder="Enter minimum price"
                              value={
                                formData.priceRange?.min
                                  ? formData.priceRange.min.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                                  : ""
                              }
                              onChange={handlePriceChange}
                              required
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="priceMax">
                              Maximum Price (LKR) <span className="text-red-500">*</span>
                            </Label>
                            {/* <Input
                              id="priceMax"
                              name="priceMax"
                              placeholder="Enter maximum price"
                              value={formData.priceRange?.max?.toString() || ""}
                              onChange={handlePriceChange}
                              required
                            /> */}
                            <Input
                              id="priceMax"
                              name="priceMax"
                              placeholder="Enter maximum price"
                              value={
                                formData.priceRange?.max
                                  ? formData.priceRange.max.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                                  : ""
                              }
                              onChange={handlePriceChange}
                              required
                            />
                          </div>
                        </div>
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
                                <Button
                                  type="button"
                                  variant="destructive"
                                  size="icon"
                                  className="absolute top-2 right-2 h-8 w-8"
                                  onClick={() => updateFormData({ imageUrl: "" })}
                                >
                                  <X className="h-4 w-4" />
                                </Button>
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
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle>Amenities</CardTitle>
                        <CardDescription>Select the amenities available at this land site.</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                          {COMMON_AMENITIES.map((amenity) => (
                            <div key={amenity} className="flex items-center space-x-2">
                              <Checkbox
                                id={`amenity-${amenity}`}
                                checked={formData?.amenities?.includes(amenity)}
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
                )}

                {/* Step 4: Define Lots */}
                {currentStep === 3 && (
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                      <div>
                        <CardTitle>Define Lots</CardTitle>
                        <CardDescription>Add individual lots for this land site.</CardDescription>
                      </div>
                      <div className="flex gap-2">
                        {/* <Button type="button" variant="outline" onClick={handleGenerateLotsAutomatically}>
                          Auto Generate
                        </Button> */}
                        <Button type="button" onClick={openAddLotDialog}>
                          <Plus className="mr-2 h-4 w-4" />
                          Add Lot
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="overflow-x-auto rounded-md border">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Lot Number</TableHead>
                              <TableHead className="text-right">Size (perch)</TableHead>
                              <TableHead className="text-right">Price</TableHead>
                              <TableHead>Status</TableHead>
                              <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {localLots?.length === 0 ? (
                              <TableRow>
                                <TableCell colSpan={5} className="h-24 text-center">
                                  No lots defined yet. Add lots manually or use Auto Generate.
                                </TableCell>
                              </TableRow>
                            ) : (
                              localLots?.map((lot) => (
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
                                      variant={
                                        lot.status === "Available"
                                          ? "default"
                                          : lot.status === "Reserved"
                                            ? "secondary"
                                            : "outline"
                                      }
                                      className={
                                        lot.status === "Available"
                                          ? "bg-green-100 text-green-800"
                                          : lot.status === "Reserved"
                                            ? "bg-yellow-100 text-yellow-800"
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
                                        <Edit className="h-4 w-4" />
                                        <span className="sr-only">Edit</span>
                                      </Button>
                                      <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => lot.id && handleDeleteLot(lot.id)}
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
                      <div className="text-sm text-muted-foreground">
                        {localLots?.length > 0 ? (
                          <>
                            Defined: {localLots?.length} lots
                            {formData?.totalLots && (
                              <span
                                className={
                                  localLots?.length === formData?.totalLots ? "text-green-600" : "text-amber-600"
                                }
                              >
                                {" "}
                                / {formData?.totalLots} total
                              </span>
                            )}
                          </>
                        ) : (
                          "No lots defined yet"
                        )}
                      </div>
                      {localLots?.length > 0 && (
                        <div className="flex gap-2">
                          <Badge variant="outline" className="bg-green-50">
                            <div className="flex items-center gap-1">
                              <div className="h-2 w-2 rounded-full bg-green-500"></div>
                              <span>{localLots?.filter((lot) => lot.status === "Available").length} Available</span>
                            </div>
                          </Badge>
                          <Badge variant="outline" className="bg-red-50">
                            <div className="flex items-center gap-1">
                              <div className="h-2 w-2 rounded-full bg-red-500"></div>
                              <span>{localLots?.filter((lot) => lot.status === "Sold").length} Sold</span>
                            </div>
                          </Badge>
                        </div>
                      )}
                    </CardFooter>
                  </Card>
                )}

                {currentStep === 4 && (
                  <div className="space-y-6">
                    <Card>
                      <CardHeader>
                        <CardTitle>Land Details</CardTitle>
                        <CardDescription>Enter land extent and ownership details.</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="landExtent">
                              Land Extent (perches) <span className="text-red-500">*</span>
                            </Label>
                            <Input
                              id="landExtent"
                              name="landExtent"
                              placeholder="Enter land extent in perches"
                              value={formData.landExtent?.toString() || ""}
                              onChange={handleNumberChange}
                              required
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="nonSaleable">
                              Non-Saleable Area (perches) <span className="text-red-500">*</span>
                            </Label>
                            <Input
                              id="nonSaleable"
                              name="nonSaleable"
                              placeholder="Enter non-saleable area"
                              value={formData.nonSaleable?.toString() || ""}
                              onChange={handleNumberChange}
                              required
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="totalLandPurchasingValue">
                              Total Land Purchasing Value (LKR) <span className="text-red-500">*</span>
                            </Label>
                            <Input
                              id="totalLandPurchasingValue"
                              name="totalLandPurchasingValue"
                              placeholder="Enter total purchasing value"
                              value={
                                formData.totalLandPurchasingValue
                                  ? formData.totalLandPurchasingValue.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                                  : ""
                              }
                              onChange={(e) => {
                                const value = e.target.value.replace(/,/g, "") // Remove commas for processing
                                if (value === "" || /^\d+$/.test(value)) {
                                  updateFormData({
                                    totalLandPurchasingValue: value === "" ? 0 : Number.parseInt(value),
                                  })
                                }
                              }}
                              required
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="ownership">
                              Ownership Percentage (%) <span className="text-red-500">*</span>
                            </Label>
                            <Input
                              id="ownership"
                              name="ownership"
                              placeholder="Enter ownership percentage"
                              value={formData.ownership?.toString() || ""}
                              onChange={handleNumberChange}
                              min="0"
                              max="100"
                              required
                            />
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* <Card>
                      <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                          <CardTitle>Development Costs</CardTitle>
                          <CardDescription>
                            Add cost ranges for specific cost types under each category.
                          </CardDescription>
                        </div>
                        <Button
                          type="button"
                          onClick={() => {
                            const newCost = { category: "", type: "", amount: 0 }
                            const updatedCosts = [...(formData.developmentCost || []), newCost]
                            updateFormData({ developmentCost: updatedCosts })
                          }}
                        >
                          <Plus className="mr-2 h-4 w-4" />
                          Add Cost Range
                        </Button>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {formData.developmentCost && formData.developmentCost.length > 0 ? (
                            formData.developmentCost.map((cost, index) => (
                              <div key={index} className="flex gap-4 items-end">
                                <div className="flex-1 space-y-2">
                                  <Label htmlFor={`costCategory-${index}`}>Cost Category</Label>
                                  <select
                                    id={`costCategory-${index}`}
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                    value={cost.category || ""}
                                    onChange={(e) => {
                                      const updatedCosts = [...(formData.developmentCost || [])]
                                      updatedCosts[index] = { ...cost, category: e.target.value, type: "" }
                                      updateFormData({ developmentCost: updatedCosts })
                                    }}
                                  >
                                    <option value="">Select category</option>
                                    {COST_CATEGORIES_LIST.map((category) => (
                                      <option key={category} value={category}>
                                        {category}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                                <div className="flex-1 space-y-2">
                                  <Label htmlFor={`costType-${index}`}>Cost Type</Label>
                                  <Input
                                    id={`costType-${index}`}
                                    placeholder={
                                      cost.category
                                        ? "Enter custom type or select from suggestions"
                                        : "Select category first"
                                    }
                                    value={cost.type || ""}
                                    disabled={!cost.category}
                                    onChange={(e) => {
                                      const updatedCosts = [...(formData.developmentCost || [])]
                                      updatedCosts[index] = { ...cost, type: e.target.value }
                                      updateFormData({ developmentCost: updatedCosts })
                                    }}
                                    list={`costTypeOptions-${index}`}
                                  />
                                  <datalist id={`costTypeOptions-${index}`}>
                                    {cost.category &&
                                      CATEGORY_TYPES_MAP[cost.category as keyof typeof CATEGORY_TYPES_MAP]?.map(
                                        (costType) => <option key={costType} value={costType} />,
                                      )}
                                  </datalist>
                                </div>
                                <div className="flex-1 space-y-2">
                                  <Label htmlFor={`costMaxAmount-${index}`}>Max Amount (LKR)</Label>
                                  <Input
                                    id={`costMaxAmount-${index}`}
                                    placeholder="Enter max amount"
                                    value={
                                      cost.amount
                                        ? cost.amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                                        : ""
                                    }
                                    onChange={(e) => {
                                      const value = e.target.value.replace(/,/g, "")
                                      if (value === "" || /^\d+$/.test(value)) {
                                        const updatedCosts = [...(formData.developmentCost || [])]
                                        updatedCosts[index] = {
                                          ...cost,
                                          amount: value === "" ? 0 : Number.parseInt(value),
                                        }
                                        updateFormData({ developmentCost: updatedCosts })
                                      }
                                    }}
                                  />
                                </div>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => {
                                    const updatedCosts = formData.developmentCost?.filter((_, i) => i !== index) || []
                                    updateFormData({ developmentCost: updatedCosts })
                                  }}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            ))
                          ) : (
                            <div className="text-center py-8 text-muted-foreground">
                              No development cost ranges added yet. Click "Add Cost Range" to get started.
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card> */}

                    <Card>
                      <CardHeader>
                        <CardTitle>Pricing Strategy</CardTitle>
                        <CardDescription>Set average pricing and discount information.</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="avgSalePricePerPerch">
                              Average Sale Price per Perch (LKR) <span className="text-red-500">*</span>
                            </Label>
                            <Input
                              id="avgSalePricePerPerch"
                              name="avgSalePricePerPerch"
                              placeholder="Enter average price per perch"
                              value={
                                formData.avgSalePricePerPerch
                                  ? formData.avgSalePricePerPerch.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                                  : ""
                              }
                              onChange={(e) => {
                                const value = e.target.value.replace(/,/g, "") // Remove commas for processing
                                if (value === "" || /^\d+$/.test(value)) {
                                  updateFormData({
                                    avgSalePricePerPerch: value === "" ? 0 : Number.parseInt(value),
                                  })
                                }
                              }}
                              required
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="discountPercentage">
                              Discount Percentage (%) <span className="text-red-500">*</span>
                            </Label>
                            <Input
                              id="discountPercentage"
                              name="discountPercentage"
                              placeholder="Enter discount percentage"
                              value={formData.discountPercentage?.toString() || ""}
                              onChange={handleNumberChange}
                              min="0"
                              max="100"
                              required
                            />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                )}

                {/* Step 6: Review & Submit */}
                {currentStep === 5 && (
                  <div className="space-y-6">
                    <Card>
                      <CardHeader>
                        <CardTitle>Review Site Information</CardTitle>
                        <CardDescription>Please review all the information before submitting.</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        {/* Basic Information Review */}
                        <div>
                          <h3 className="font-semibold mb-3">Basic Information</h3>
                          <dl className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                            <div>
                              <dt className="text-sm text-muted-foreground">Project Name</dt>
                              <dd className="text-sm font-medium">{formData.name || "-"}</dd>
                            </div>
                            <div>
                              <dt className="text-sm text-muted-foreground">Address</dt>
                              <dd className="text-sm font-medium">{formData.address || "-"}</dd>
                            </div>
                            <div>
                              <dt className="text-sm text-muted-foreground">City</dt>
                              <dd className="text-sm font-medium">{formData.city || "-"}</dd>
                            </div>
                            <div>
                              <dt className="text-sm text-muted-foreground">Total Size</dt>
                              <dd className="text-sm font-medium">{formData.size?.toLocaleString() || 0} perch</dd>
                            </div>
                          </dl>
                        </div>

                        {/* Legal Information Review */}
                        <div className="border-t pt-4">
                          <h3 className="font-semibold mb-3">Legal & Survey Information</h3>
                          <dl className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                            <div>
                              <dt className="text-sm text-muted-foreground">Deed Number</dt>
                              <dd className="text-sm font-medium">{formData.deedNumber || "-"}</dd>
                            </div>
                            <div>
                              <dt className="text-sm text-muted-foreground">Lawyer Name</dt>
                              <dd className="text-sm font-medium">{formData.lawyerName || "-"}</dd>
                            </div>
                            <div>
                              <dt className="text-sm text-muted-foreground">Plan Number</dt>
                              <dd className="text-sm font-medium">{formData.planNumber || "-"}</dd>
                            </div>
                            <div>
                              <dt className="text-sm text-muted-foreground">Surveyor Name</dt>
                              <dd className="text-sm font-medium">{formData.surveyorName || "-"}</dd>
                            </div>
                          </dl>
                        </div>

                        {/* Pricing Review */}
                        <div className="border-t pt-4">
                          <h3 className="font-semibold mb-3">Pricing & Lots</h3>
                          <dl className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                            <div>
                              <dt className="text-sm text-muted-foreground">Price Range</dt>
                              <dd className="text-sm font-medium">
                                LKR {formData.priceRange?.min?.toLocaleString() || 0} -{" "}
                                {formData.priceRange?.max?.toLocaleString() || 0}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-sm text-muted-foreground">Total Lots</dt>
                              <dd className="text-sm font-medium">{localLots.length} lots defined</dd>
                            </div>
                          </dl>
                        </div>

                        {/* Amenities Review */}
                        {formData.amenities && formData.amenities.length > 0 && (
                          <div className="border-t pt-4">
                            <h3 className="font-semibold mb-3">Amenities</h3>
                            <div className="flex flex-wrap gap-2">
                              {formData.amenities.map((amenity) => (
                                <Badge key={amenity} variant="secondary">
                                  {amenity}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </div>
                )}
              </div>

              {/* Navigation Buttons */}
              <div className="mt-8 flex justify-between">
                <Button type="button" variant="outline" onClick={goToPreviousStep} disabled={currentStep === 0}>
                  <ChevronLeft className="mr-2 h-4 w-4" />
                  Previous
                </Button>

                <div className="flex gap-4">
                  <Button type="button" variant="outline" onClick={() => router.back()}>
                    Cancel
                  </Button>

                  {currentStep < FORM_STEPS.length - 1 ? (
                    <Button type="button" onClick={goToNextStep} disabled={!validateCurrentStep()}>
                      Next
                      <ChevronRight className="ml-2 h-4 w-4" />
                    </Button>
                  ) : (
                    <Button type="submit" disabled={isSubmitting || !validateCurrentStep()}>
                      {isSubmitting ? "Creating..." : "Create Site"}
                    </Button>
                  )}
                </div>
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
                Size (perch) <span className="text-red-500">*</span>
              </Label>
              <Input
                id="size"
                name="size"
                placeholder="Enter size in perch"
                value={lotFormData.size}
                onChange={handleLotNumberChange}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="listingPrice">
                Price Per Perch (LKR) <span className="text-red-500">*</span>
              </Label>
              {/* <Input
                id="listingPrice"
                name="listingPrice"
                placeholder="Enter price"
                value={lotFormData.listingPrice}
                onChange={handleLotNumberChange}
                required
              /> */}
              <Input
                id="listingPrice"
                name="listingPrice"
                placeholder="Enter price"
                value={
                  lotFormData.listingPrice
                    ? lotFormData.listingPrice.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                    : ""
                }
                onChange={handleLotNumberChange}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="totalPrice">
                Total Price (LKR) <span className="text-red-500">*</span>
              </Label>
              <Input
                id="totalPrice"
                name="totalPrice"
                placeholder="Total price will be calculated"
                value={
                  lotFormData.size && lotFormData.listingPrice
                    ? (Number(lotFormData.size) * Number(lotFormData.listingPrice))
                        .toString()
                        .replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                    : ""
                }
                readOnly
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
                <option value="Reserved">Reserved</option>
              </select>
            </div>
          </div>
          <DialogFooter className="flex-col space-y-2 sm:flex-row sm:space-x-2 sm:space-y-0">
            <Button variant="outline" onClick={() => setIsLotDialogOpen(false)} className="w-full sm:w-auto">
              Cancel
            </Button>
            <Button onClick={saveLot} className="w-full sm:w-auto">
              {editingLot ? "Update Lot" : "Add Lot"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
