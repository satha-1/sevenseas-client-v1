"use client"

import type React from "react"
import { useState, useMemo } from "react"
import {
  Search,
  MapPin,
  Building2,
  Plus,
  DollarSign,
  Receipt,
  Car,
  Zap,
  FileCheck,
  Hammer,
  ShoppingCart,
  Eye,
  Trash2,
  Save,
  X,
  RefreshCw,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { toast } from "react-hot-toast"
import { useMediaQuery } from "@/hooks/use-media-query"
import { MobileNav } from "@/components/mobile-nav"
import { UserNav } from "@/components/user-nav"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useSites } from "@/hooks/use-sites"
import { useSiteCostsBySiteId, useCreateSiteCost, useDeleteSiteCost } from "@/hooks/use-costs"
import type { SiteCostCreateData } from "@/types/Cost"
import { RoleGuard } from "@/components/role-guard"

// Cost Categories and Types Configuration - Backend Compatible
const COST_CATEGORIES_LIST = [
  "COST OF PURCHASE",
  "DEVELOPMENT COST",
  "APPROVAL AND SURVEY COST",
  "UTILITIES",
  "TRAVELLING",
  "COST OF SALES / ADVERTISING",
  "COST OF ADMIN",
  "GOVERNMENT TAX & LEVY",
]

const COST_TYPES_LIST = [
  // COST OF PURCHASE
  "Total Land Purchasing Value - Insert Value",
  "Deed Fee",
  "Title Insurance",
  "Stamps Fee",
  "Attestation Fee",
  "Valuation Report Fee",
  "Title Checking & Reports Fee",
  "Introducers Commission Fee",
  "Other Charges",
  // DEVELOPMENT COST
  "Survey Charges Fee",
  "Clearing / Cutting / Filling & Leveling Cost",
  "Construction of Culvert / Drains / Walls / Structures Cost",
  "Common Area Development Cost",
  "Construction of Roadways Cost",
  "Construction of a Hut / Site Utility Items",
  "Boundary Stones & Demarcation Poles / Fencing Cost",
  "Project Maintenance, Piling Lowlands / Labor Cost",
  "Contingencies Cost",
  "Grass Planting Cost",
  "Project Board and Lot Board Installation Cost",
  // APPROVAL AND SURVEY COST
  "Incidental Cost / Donation / Compensation",
  "Other Costs",
  // UTILITIES
  "Providing Water Cost",
  "Providing Electricity",
  "Utility Maintenance",
  // TRAVELLING
  "Head / AGM R/E / Manager Travelling Cost",
  "Entertainment / Sundry Exp Cost",
  // COST OF SALES / ADVERTISING
  "Banners Cost",
  "Banners Approval Cost",
  "Hand Bills / Distributions Costs",
  "Sales Opening Day Costs",
  "Lot Boards Costs",
  "Entertainment & Promotion Cost",
  "Hoardings Cost",
  "Facebook / Ikman / Newspaper / TV Advertising Cost",
  "Mobile Unit / Approvals Cost",
  // COST OF ADMIN
  "Office Rent Cost",
  "Sales Commissions Cost",
  "Recovery Commissions Cost",
  "Sales Manager Commissions",
  "Project Officer Salary Cost",
  "Office Staff Cost",
  "Others Cost",
  // GOVERNMENT TAX & LEVY
  "L/A Tax (1%) Cost",
  "VAT Cost",
  "Other Tax Cost",
]

// Category to Types Mapping
const CATEGORY_TYPES_MAP = {
  "COST OF PURCHASE": [
    "Total Land Purchasing Value - Insert Value",
    "Deed Fee",
    "Title Insurance",
    "Stamps Fee",
    "Attestation Fee",
    "Valuation Report Fee",
    "Title Checking & Reports Fee",
    "Introducers Commission Fee",
    "Other Charges",
  ],
  "DEVELOPMENT COST": [
    "Survey Charges Fee",
    "Clearing / Cutting / Filling & Leveling Cost",
    "Construction of Culvert / Drains / Walls / Structures Cost",
    "Common Area Development Cost",
    "Construction of Roadways Cost",
    "Construction of a Hut / Site Utility Items",
    "Boundary Stones & Demarcation Poles / Fencing Cost",
    "Project Maintenance, Piling Lowlands / Labor Cost",
    "Contingencies Cost",
    "Grass Planting Cost",
    "Project Board and Lot Board Installation Cost",
  ],
  "APPROVAL AND SURVEY COST": ["Incidental Cost / Donation / Compensation", "Other Costs"],
  UTILITIES: ["Providing Water Cost", "Providing Electricity", "Utility Maintenance"],
  TRAVELLING: ["Head / AGM R/E / Manager Travelling Cost", "Entertainment / Sundry Exp Cost"],
  "COST OF SALES / ADVERTISING": [
    "Banners Cost",
    "Banners Approval Cost",
    "Hand Bills / Distributions Costs",
    "Sales Opening Day Costs",
    "Lot Boards Costs",
    "Entertainment & Promotion Cost",
    "Hoardings Cost",
    "Facebook / Ikman / Newspaper / TV Advertising Cost",
    "Mobile Unit / Approvals Cost",
  ],
  "COST OF ADMIN": [
    "Office Rent Cost",
    "Sales Rent Cost",
    "Recovery Commissions Cost",
    "Sales Manager Commissions",
    "Project Officer Salary Cost",
    "Office Staff Cost",
    "Others Cost",
  ],
  "GOVERNMENT TAX & LEVY": ["L/A Tax (1%) Cost", "VAT Cost", "Other Tax Cost"],
}

const COST_CATEGORIES = [
  {
    id: "COST OF PURCHASE",
    label: "Cost of Purchase",
    icon: DollarSign,
    color: "text-pink-500",
    types: CATEGORY_TYPES_MAP["COST OF PURCHASE"],
  },
  {
    id: "DEVELOPMENT COST",
    label: "Development Cost",
    icon: Hammer,
    color: "text-orange-500",
    types: CATEGORY_TYPES_MAP["DEVELOPMENT COST"],
  },
  {
    id: "APPROVAL AND SURVEY COST",
    label: "Approval & Survey Cost",
    icon: FileCheck,
    color: "text-indigo-500",
    types: CATEGORY_TYPES_MAP["APPROVAL AND SURVEY COST"],
  },
  {
    id: "UTILITIES",
    label: "Utilities",
    icon: Zap,
    color: "text-yellow-500",
    types: CATEGORY_TYPES_MAP["UTILITIES"],
  },
  {
    id: "TRAVELLING",
    label: "Travelling Costs",
    icon: Car,
    color: "text-purple-500",
    types: CATEGORY_TYPES_MAP["TRAVELLING"],
  },
  {
    id: "COST OF SALES / ADVERTISING",
    label: "Sales/Advertising",
    icon: ShoppingCart,
    color: "text-green-500",
    types: CATEGORY_TYPES_MAP["COST OF SALES / ADVERTISING"],
  },
  {
    id: "COST OF ADMIN",
    label: "Admin Costs",
    icon: Building2,
    color: "text-blue-500",
    types: CATEGORY_TYPES_MAP["COST OF ADMIN"],
  },
  {
    id: "GOVERNMENT TAX & LEVY",
    label: "Government Tax & Levy",
    icon: Receipt,
    color: "text-red-500",
    types: CATEGORY_TYPES_MAP["GOVERNMENT TAX & LEVY"],
  },
]

interface CostEntry {
  id: string
  category: string
  type: string
  calculationType: "percentage" | "amount"
  value: number
  amount: number
  description?: string
  createdAt: string
}

export default function SiteLibraryPage() {
  
  const isMobile = useMediaQuery("(max-width: 768px)")
  const { sites, isLoading, isError, refresh, getSiteById } = useSites()
  const { createSiteCost, isMutating } = useCreateSiteCost()
  const { deleteSiteCost } = useDeleteSiteCost()
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedSite, setSelectedSite] = useState<any>(null)
  const [isAddCostDialogOpen, setIsAddCostDialogOpen] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState("")
  const [selectedType, setSelectedType] = useState("")
  const [calculationType, setCalculationType] = useState<"percentage" | "amount">("amount")
  const [costValue, setCostValue] = useState("")
  const [costDescription, setCostDescription] = useState("")
  const [activeTab, setActiveTab] = useState("search")
  const [activeSite, setActiveSite] = useState()

  // Fetch costs for selected site
  const {
    costs: costEntries,
    isLoading: costsLoading,
    isError: costsError,
    refresh: refreshCosts,
  } = useSiteCostsBySiteId(selectedSite?.id || null)

  // console.log(costEntries)

  // Filter sites based on search term
  const filteredSites = useMemo(() => {
    if (!sites) return []
    if (!searchTerm.trim()) return sites

    const term = searchTerm.toLowerCase()
    return sites.filter(
      (site) =>
        site.name.toLowerCase().includes(term) ||
        site.address?.toLowerCase().includes(term) ||
        site.id.toLowerCase().includes(term),
    )
  }, [sites, searchTerm])

  const handleSearch = () => {
    if (!searchTerm.trim()) {
      toast.error("Please enter a search term")
      return
    }
    // Search is handled by the filteredSites memo
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch()
    }
  }

  const handleSelectSite = async (site: any) => {
    // console.log(">>>>>>>>>>>>>>>>", site.id)
    const activeSite = await getSiteById(site.id)

    setSelectedSite(site)
    setActiveTab("costs")
    setActiveSite(activeSite)
    toast.success(`Selected site: ${site.name}`)
  }

  const handleAddCost = () => {
    if (!selectedSite) {
      toast.error("Please select a site first")
      return
    }
    setIsAddCostDialogOpen(true)
  }

  const handleSaveCost = async () => {
    if (!selectedCategory || !selectedType || !costValue || !selectedSite) {
      toast.error("Please fill in all required fields")
      return
    }

    const numericValue = Number.parseFloat(costValue)
    if (isNaN(numericValue) || numericValue <= 0) {
      toast.error("Please enter a valid positive number for the cost value")
      return
    }

    // Calculate final amount based on calculation type
    let finalAmount = numericValue
    if (calculationType === "percentage" && selectedSite) {
      // For percentage, calculate based on site's total value or a base amount
      const baseAmount = selectedSite.totalValue || 1000000 // Default base amount
      finalAmount = (baseAmount * numericValue) / 100
    }

    const costData: SiteCostCreateData = {
      siteId: selectedSite.id,
      costCategory: selectedCategory,
      costType: selectedType,
      method: calculationType,
      amount: finalAmount,
      description: costDescription || undefined,
    }

    try {
      await createSiteCost(costData)

      // Reset form
      setSelectedCategory("")
      setSelectedType("")
      setCalculationType("amount")
      setCostValue("")
      setCostDescription("")
      setIsAddCostDialogOpen(false)

      toast.success("Cost entry added successfully")

      // Refresh costs
      refreshCosts()
    } catch (error) {
      toast.error("Failed to add cost entry. Please try again.")
    }
  }

  const handleDeleteCost = async (costId: string) => {
    console.log("Deleting cost:", costId)

    try {
      await deleteSiteCost(costId)

      toast.success("Cost entry deleted successfully")
    } catch (error) {
      toast.error("Failed to delete cost entry. Please try again.")
    }
  }

  const getCategoryIcon = (categoryId: string) => {
    const category = COST_CATEGORIES.find((cat) => cat.id === categoryId)
    return category ? category.icon : Receipt
  }

  const getCategoryColor = (categoryId: string) => {
    const category = COST_CATEGORIES.find((cat) => cat.id === categoryId)
    return category ? category.color : "text-gray-500"
  }

  const getTypesForCategory = (categoryId: string) => {
    return CATEGORY_TYPES_MAP[categoryId as keyof typeof CATEGORY_TYPES_MAP] || []
  }

  const totalCosts = costEntries.reduce((sum, cost) => sum + cost.amount, 0)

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
              {/* <div className="flex items-center gap-2">
                <Database className="h-5 w-5 text-primary" />
                <h1 className="text-lg font-semibold">Site Cost Management</h1>
              </div> */}
            </div>
            <div className="flex items-center gap-2 md:gap-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  refresh()
                  if (typeof refreshCosts === "function") {
                    refreshCosts()
                  }
                }}
                disabled={isLoading}
                className="flex items-center gap-2"
              >
                <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
                <span className="hidden sm:inline">Refresh</span>
              </Button>
              {/* <Badge variant="outline" className="hidden md:flex">
                Admin Access
              </Badge> */}
              {selectedSite && (
                <Badge variant="default" className="hidden md:flex">
                  {selectedSite.name}
                </Badge>
              )}
              <UserNav />
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto">
          <div className="container mx-auto px-4 py-6">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="search">Search Sites</TabsTrigger>
                <TabsTrigger value="costs" disabled={!selectedSite}>
                  Manage Costs {selectedSite && `(${selectedSite.name})`}
                </TabsTrigger>
              </TabsList>

              {/* Search Sites Tab */}
              <TabsContent value="search" className="space-y-6">
                <div className="mb-6">
                  <h2 className="text-2xl font-bold tracking-tight mb-2">Search Sites</h2>
                  <p className="text-muted-foreground">
                    Find and select a site to manage its costs and financial details
                  </p>
                </div>

                {/* Search Bar */}
                <Card>
                  <CardContent className="p-6">
                    <div className="flex flex-col md:flex-row gap-4">
                      <div className="flex-1">
                        <div className="relative">
                          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input
                            type="search"
                            placeholder="Search by site name, address, or ID..."
                            className="pl-10 h-12 text-base"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            onKeyPress={handleKeyPress}
                          />
                        </div>
                      </div>
                      <Button size="lg" onClick={handleSearch} className="px-8">
                        <Search className="mr-2 h-4 w-4" />
                        Search
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Sites Results */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span>Sites ({filteredSites.length})</span>
                      {isLoading && <span className="text-sm text-muted-foreground">Loading...</span>}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {isError ? (
                      <div className="text-center py-8">
                        <p className="text-destructive mb-2">Failed to load sites</p>
                        <Button variant="outline" size="sm" onClick={refresh}>
                          Try again
                        </Button>
                      </div>
                    ) : filteredSites.length === 0 ? (
                      <div className="text-center py-8">
                        <p className="text-muted-foreground">
                          {searchTerm ? "No sites found matching your search" : "No sites available"}
                        </p>
                      </div>
                    ) : (
                      <div className="rounded-md border">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Site Name</TableHead>
                              <TableHead>Location</TableHead>
                              <TableHead>Total Lots</TableHead>
                              <TableHead>Available Lots</TableHead>
                              <TableHead>Status</TableHead>
                              <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {filteredSites.map((site) => (
                              <TableRow key={site.id}>
                                <TableCell className="font-medium">{site.name}</TableCell>
                                <TableCell>
                                  <div className="flex items-center">
                                    <MapPin className="mr-1 h-3 w-3 text-muted-foreground" />
                                    {site.address || "N/A"}
                                  </div>
                                </TableCell>
                                <TableCell>{site.totalLots || 0}</TableCell>
                                <TableCell>{site.availableLots || 0}</TableCell>
                                <TableCell>
                                  <Badge variant="outline">{site.status || "Active"}</Badge>
                                </TableCell>
                                <TableCell className="text-right">
                                <RoleGuard
                  requiredPermission={[
                    { module: "main_navigation", submodule: "Cost Management", action: "view" }
                  ]}
                >
                                  <Button size="sm" onClick={() => handleSelectSite(site)} className="mr-2">
                                    <Eye className="mr-1 h-3 w-3" />
                                    Select
                                  </Button>
                                  </RoleGuard>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Manage Costs Tab */}
              <TabsContent value="costs" className="space-y-6">
                {selectedSite && (
                  <>
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-2xl font-bold tracking-tight">Cost Management</h2>
                        <p className="text-muted-foreground">
                          Managing costs for <strong>{selectedSite.name}</strong>
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="text-right">
                          <p className="text-sm text-muted-foreground">Total Costs</p>
                          <p className="text-lg font-bold">LKR {totalCosts.toLocaleString()}</p>
                        </div>
                        <RoleGuard
                  requiredPermission={[
                    { module: "main_navigation", submodule: "Cost Management", action: "create" }
                  ]}
                >
                        <Button onClick={handleAddCost}>
                          <Plus className="mr-2 h-4 w-4" />
                          Add Cost
                        </Button>
                        </RoleGuard>
                      </div>
                    </div>

                    {/* Cost Categories Overview */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      {COST_CATEGORIES.map((category) => {
                        const categoryTotal = costEntries
                          .filter((cost) => cost.costCategory === category.id)
                          .reduce((sum, cost) => sum + cost.amount, 0)
                        const categoryCount = costEntries.filter((cost) => cost.costCategory === category.id).length

                        const categoryBudgets =
                          activeSite?.data?.developmentCost?.filter((cost) => cost.category === category.id) || []

                        const totalCategoryBudget = categoryBudgets.reduce((sum, cost) => sum + (cost.amount || 0), 0)

                        const isExceeding = categoryTotal > totalCategoryBudget && totalCategoryBudget > 0
                        const utilizationPercentage =
                          totalCategoryBudget > 0 ? Math.min((categoryTotal / totalCategoryBudget) * 100, 100) : 0
                        const isNearLimit = utilizationPercentage >= 80 && utilizationPercentage < 100
                        const isEmpty = categoryTotal === 0

                        return (
                          <Card
                            key={category.id}
                            className={`relative overflow-hidden transition-all duration-300 hover:shadow-lg ${
                              isExceeding
                                ? "border-red-200 bg-red-50/50 hover:bg-red-50"
                                : isNearLimit
                                  ? "border-amber-200 bg-amber-50/50 hover:bg-amber-50"
                                  : isEmpty
                                    ? "border-gray-200 bg-gray-50/50 hover:bg-gray-50"
                                    : "border-green-200 bg-green-50/50 hover:bg-green-50"
                            }`}
                          >
                            {/* Status Indicator Strip */}
                            <div
                              className={`absolute top-0 left-0 right-0 h-1 ${
                                isExceeding
                                  ? "bg-gradient-to-r from-red-500 to-red-600"
                                  : isNearLimit
                                    ? "bg-gradient-to-r from-amber-500 to-amber-600"
                                    : isEmpty
                                      ? "bg-gray-300"
                                      : "bg-gradient-to-r from-green-500 to-green-600"
                              }`}
                            />
                            <CardContent className="p-4">
                              {/* Header with Icon and Status */}
                              <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-2">
                                  <div
                                    className={`p-2 rounded-lg ${
                                      isExceeding
                                        ? "bg-red-100"
                                        : isNearLimit
                                          ? "bg-amber-100"
                                          : isEmpty
                                            ? "bg-gray-100"
                                            : "bg-green-100"
                                    }`}
                                  >
                                    <category.icon
                                      className={`h-4 w-4 ${
                                        isExceeding
                                          ? "text-red-600"
                                          : isNearLimit
                                            ? "text-amber-600"
                                            : isEmpty
                                              ? "text-gray-500"
                                              : "text-green-600"
                                      }`}
                                    />
                                  </div>
                                  <Badge
                                    variant={isExceeding ? "destructive" : isNearLimit ? "secondary" : "outline"}
                                    className="text-xs"
                                  >
                                    {categoryCount} {categoryCount === 1 ? "entry" : "entries"}
                                  </Badge>
                                </div>

                                {/* Status Badge */}
                                {totalCategoryBudget > 0 && (
                                  <Badge
                                    variant="outline"
                                    className={`text-xs font-medium ${
                                      isExceeding
                                        ? "border-red-300 text-red-700 bg-red-50"
                                        : isNearLimit
                                          ? "border-amber-300 text-amber-700 bg-amber-50"
                                          : isEmpty
                                            ? "border-gray-300 text-gray-600 bg-gray-50"
                                            : "border-green-300 text-green-700 bg-green-50"
                                    }`}
                                  >
                                    {isExceeding
                                      ? "Over Budget"
                                      : isNearLimit
                                        ? "Near Limit"
                                        : isEmpty
                                          ? "Unused"
                                          : "On Track"}
                                  </Badge>
                                )}
                              </div>

                              {/* Category Name */}
                              <h3 className="font-semibold text-sm mb-2 text-gray-900 leading-tight">
                                {category.label}
                              </h3>

                              {categoryBudgets.length > 0 && (
                                <div className="mb-3 space-y-1">
                                  <p className="text-xs text-gray-600 font-medium">Budget Types:</p>
                                  <div className="space-y-1">
                                    {categoryBudgets.map((budget, index) => (
                                      <div key={index} className="flex justify-between items-center text-xs">
                                        <span className="text-gray-700 truncate flex-1 mr-2" title={budget.type}>
                                          {budget.type}
                                        </span>
                                        <span className="text-gray-600 font-medium whitespace-nowrap">
                                          {budget.amount ? `LKR ${budget.amount.toLocaleString()}` : "No limit"}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* Amount Display */}
                              <div className="space-y-2">
                                <div className="flex items-baseline justify-between">
                                  <span className="text-lg font-bold text-gray-900">
                                    LKR {categoryTotal.toLocaleString()}
                                  </span>
                                  {totalCategoryBudget > 0 && (
                                    <span className="text-xs text-gray-500">
                                      / {totalCategoryBudget.toLocaleString()}
                                    </span>
                                  )}
                                </div>

                                {/* Progress Bar */}
                                {totalCategoryBudget > 0 && (
                                  <div className="space-y-1">
                                    <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                                      <div
                                        className={`h-full transition-all duration-500 ease-out ${
                                          isExceeding
                                            ? "bg-gradient-to-r from-red-500 to-red-600"
                                            : isNearLimit
                                              ? "bg-gradient-to-r from-amber-500 to-amber-600"
                                              : "bg-gradient-to-r from-green-500 to-green-600"
                                        }`}
                                        style={{
                                          width: `${Math.min(utilizationPercentage, 100)}%`,
                                          animation: isExceeding ? "pulse 2s infinite" : "none",
                                        }}
                                      />
                                      {/* Overflow indicator */}
                                      {isExceeding && (
                                        <div
                                          className="h-full bg-red-600 opacity-60 animate-pulse"
                                          style={{
                                            width: `${Math.min((categoryTotal / totalCategoryBudget) * 100 - 100, 20)}%`,
                                            marginTop: "-8px",
                                          }}
                                        />
                                      )}
                                    </div>
                                    <div className="flex justify-between items-center text-xs">
                                      <span
                                        className={`font-medium ${
                                          isExceeding
                                            ? "text-red-600"
                                            : isNearLimit
                                              ? "text-amber-600"
                                              : "text-green-600"
                                        }`}
                                      >
                                        {utilizationPercentage.toFixed(1)}% utilized
                                      </span>
                                      {isExceeding && (
                                        <span className="text-red-600 font-medium">
                                          +
                                          {(
                                            ((categoryTotal - totalCategoryBudget) / totalCategoryBudget) *
                                            100
                                          ).toFixed(1)}
                                          % over
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                )}

                                {/* No Budget Set Indicator */}
                                {totalCategoryBudget === 0 && categoryTotal > 0 && (
                                  <div className="text-xs text-amber-600 bg-amber-50 px-2 py-1 rounded">
                                    No budget set
                                  </div>
                                )}
                              </div>

                              {/* Hover Effect Overlay */}
                              <div className="absolute inset-0 bg-gradient-to-br from-transparent to-black/5 opacity-0 hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                            </CardContent>
                          </Card>
                        )
                      })}
                    </div>

                    {/* Cost Entries Table */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center justify-between">
                          <span>Cost Entries ({costEntries.length})</span>
                          {costsLoading && <span className="text-sm text-muted-foreground">Loading costs...</span>}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        {costsError ? (
                          <div className="text-center py-8">
                            <p className="text-destructive mb-2">Failed to load cost entries</p>
                            <Button variant="outline" size="sm" onClick={refreshCosts}>
                              Try again
                            </Button>
                          </div>
                        ) : costEntries.length === 0 ? (
                          <div className="text-center py-8">
                            <p className="text-muted-foreground mb-4">No cost entries added yet</p>
                            <RoleGuard
                  requiredPermission={[
                    { module: "main_navigation", submodule: "Cost Management", action: "create" }
                  ]}
                >
                            <Button onClick={handleAddCost}>
                              <Plus className="mr-2 h-4 w-4" />
                              Add First Cost Entry
                            </Button>
                            </RoleGuard>
                          </div>
                        ) : (
                          <div className="rounded-md border">
                            <Table>
                              <TableHeader>
                                <TableRow>
                                  <TableHead>Category</TableHead>
                                  <TableHead>Type</TableHead>
                                  <TableHead>Method</TableHead>
                                  <TableHead>Amount</TableHead>
                                  <TableHead>Description</TableHead>
                                  <TableHead>Date Added</TableHead>
                                  <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {costEntries.map((cost) => {
                                  const CategoryIcon = getCategoryIcon(cost.costCategory)
                                  const categoryColor = getCategoryColor(cost.costCategory)

                                  return (
                                    <TableRow key={cost._id}>
                                      <TableCell>
                                        <div className="flex items-center">
                                          <CategoryIcon className={`mr-2 h-4 w-4 ${categoryColor}`} />
                                          {COST_CATEGORIES.find((cat) => cat.id === cost.costCategory)?.label}
                                        </div>
                                      </TableCell>
                                      <TableCell className="font-medium">{cost.costType}</TableCell>
                                      <TableCell>
                                        <Badge variant="outline" className="capitalize">
                                          {cost.method}
                                        </Badge>
                                      </TableCell>
                                      <TableCell className="font-bold">LKR {cost.amount.toLocaleString()}</TableCell>
                                      <TableCell>{cost.description || "-"}</TableCell>
                                      <TableCell>{new Date(cost.createdAt).toLocaleDateString()}</TableCell>
                                      <TableCell className="text-right">
                                      <RoleGuard
                  requiredPermission={[
                    { module: "main_navigation", submodule: "Cost Management", action: "delete" }
                  ]}
                >
                                        <Button
                                          variant="ghost"
                                          size="sm"
                                          onClick={() => handleDeleteCost(cost._id)}
                                          className="text-destructive hover:text-destructive"
                                        >
                                          <Trash2 className="h-4 w-4" />
                                        </Button>
                                        </RoleGuard>
                                      </TableCell>
                                    </TableRow>
                                  )
                                })}
                              </TableBody>
                            </Table>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </>
                )}
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>

      {/* Add Cost Dialog */}
      <RoleGuard
                  requiredPermission={[
                    { module: "main_navigation", submodule: "Cost Management", action: "create" }
                  ]}
                >
      <Dialog open={isAddCostDialogOpen} onOpenChange={setIsAddCostDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Add Cost Entry</DialogTitle>
            <DialogDescription>Add a new cost or tax entry for {selectedSite?.name}</DialogDescription>
          </DialogHeader>

          <ScrollArea className="max-h-[60vh] pr-4">
            <div className="space-y-6">
              {/* Category Selection */}
              <div className="space-y-2">
                <Label htmlFor="category">Cost Category *</Label>
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a cost category" />
                  </SelectTrigger>
                  <SelectContent>
                    {COST_CATEGORIES.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        <div className="flex items-center">
                          <category.icon className={`mr-2 h-4 w-4 ${category.color}`} />
                          {category.label}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Type Selection */}
              {selectedCategory && (
                <div className="space-y-2">
                  <Label htmlFor="type">Cost Type *</Label>
                  <Select value={selectedType} onValueChange={setSelectedType}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a cost type" />
                    </SelectTrigger>
                    <SelectContent>
                      {getTypesForCategory(selectedCategory).map((type) => (
                        <SelectItem key={type} value={type}>
                          {type}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* Calculation Type */}
              {selectedType && (
                <div className="space-y-3">
                  <Label>Calculation Method *</Label>
                  <RadioGroup
                    value={calculationType}
                    onValueChange={(value: "percentage" | "amount") => setCalculationType(value)}
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="amount" id="amount" />
                      <Label htmlFor="amount">Fixed Amount (LKR)</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="percentage" id="percentage" />
                      <Label htmlFor="percentage">Percentage (%)</Label>
                    </div>
                  </RadioGroup>
                </div>
              )}

              {/* Value Input */}
              {/* <div className="space-y-2">
                <Label htmlFor="value">
                  {calculationType === "percentage" ? "Percentage Value *" : "Amount (LKR) *"}
                </Label>
                <div className="relative">
                  {calculationType === "amount" && (
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
                      LKR
                    </span>
                  )}
                  {calculationType === "percentage" && (
                    <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">%</span>
                  )}
                  <Input
                    id="value"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder={calculationType === "percentage" ? "Enter percentage" : "Enter amount"}
                    className={calculationType === "amount" ? "pl-12" : "pr-8"}
                    value={costValue}
                    onChange={(e) => setCostValue(e.target.value)}
                  />
                </div>
              </div> */}

              <div className="space-y-2">
                <Label htmlFor="value">
                  {calculationType === "percentage" ? "Percentage Value *" : "Amount (LKR) *"}
                </Label>
                <div className="relative">
                  {calculationType === "amount" && (
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
                      LKR
                    </span>
                  )}
                  {calculationType === "percentage" && (
                    <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">%</span>
                  )}
                  <Input
                    id="value"
                    type="text" // Use text so commas can be typed and displayed
                    placeholder={calculationType === "percentage" ? "Enter percentage" : "Enter amount"}
                    className={calculationType === "amount" ? "pl-12" : "pr-8"}
                    value={calculationType === "amount" ? Number(costValue).toLocaleString() : costValue}
                    onChange={(e) => {
                      const rawValue = e.target.value.replace(/,/g, "") // remove commas
                      if (rawValue === "" || /^\d*\.?\d*$/.test(rawValue)) {
                        setCostValue(rawValue)
                      }
                    }}
                  />
                </div>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description">Description (Optional)</Label>
                <Input
                  id="description"
                  placeholder="Add any additional notes or description"
                  value={costDescription}
                  onChange={(e) => setCostDescription(e.target.value)}
                />
              </div>

              {/* Preview */}
              {costValue && selectedType && (
                <div className="p-4 bg-muted rounded-lg">
                  <h4 className="font-medium mb-2">Preview</h4>
                  <div className="space-y-1 text-sm">
                    <p>
                      <strong>Category:</strong> {COST_CATEGORIES.find((cat) => cat.id === selectedCategory)?.label}
                    </p>
                    <p>
                      <strong>Type:</strong> {selectedType}
                    </p>
                    <p>
                      <strong>Calculation:</strong>{" "}
                      {calculationType === "percentage"
                        ? `${costValue}%`
                        : `LKR ${Number.parseFloat(costValue || "0").toLocaleString()}`}
                    </p>
                    {calculationType === "percentage" && selectedSite && (
                      <p>
                        <strong>Estimated Amount:</strong> LKR{" "}
                        {((selectedSite.totalValue || 1000000) * Number.parseFloat(costValue || "0")) / 100}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddCostDialogOpen(false)} disabled={isMutating}>
              <X className="mr-2 h-4 w-4" />
              Cancel
            </Button>
            <Button onClick={handleSaveCost} disabled={isMutating}>
              {isMutating ? (
                <>
                  <span className="animate-spin mr-2 h-4 w-4 border-2 border-current border-t-transparent rounded-full"></span>
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save Cost Entry
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      </RoleGuard>
    </div>
  )
}
