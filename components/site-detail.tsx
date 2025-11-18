"use client"

import { useState, useEffect, useMemo, useCallback } from "react"
import {
  ArrowDown,
  ArrowUp,
  Check,
  FileText,
  Search,
  Maximize2,
  ChevronLeft,
  ChevronRight,
  FileSignature,
  Filter,
} from "lucide-react"
import { useMediaQuery } from "@/hooks/use-media-query"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Checkbox } from "@/components/ui/checkbox"
import { SiteVisualization } from "./site-visualization"
import { Separator } from "@/components/ui/separator"
import { Slider } from "@/components/ui/slider"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"
import { AgreementForm } from "./agreement-form"
import { toast } from "react-hot-toast"

// Sample lot data
const generateLots = (siteId: number, count: number) => {
  const lots = []
  const priceBase = 100000 + siteId * 50000
  const sizeBase = 1000 + siteId * 200

  for (let i = 1; i <= count; i++) {
    // Randomize price and size a bit
    const priceVariation = Math.floor(Math.random() * 50000)
    const sizeVariation = Math.floor(Math.random() * 500)
    const price = priceBase + priceVariation
    const size = sizeBase + sizeVariation

    lots.push({
      id: i,
      lotNumber: `L${siteId}-${i.toString().padStart(3, "0")}`,
      listingPrice: price,
      size: size,
      status: Math.random() > 0.3 ? "Available" : "Sold",
    })
  }

  return lots
}

const ITEMS_PER_PAGE = 10

interface SiteDetailProps {
  site: any
}

export function SiteDetail({ site }: SiteDetailProps) {
  const [lots, setLots] = useState<any[]>([])
  const [filteredLots, setFilteredLots] = useState<any[]>([])
  const [selectedLots, setSelectedLots] = useState<string[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [sortConfig, setSortConfig] = useState<{ key: string; direction: "ascending" | "descending" } | null>(null)
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000000])
  const [statusFilter, setStatusFilter] = useState<"all" | "available" | "sold">("all")
  const [isVisualizationModalOpen, setIsVisualizationModalOpen] = useState(false)
  const [selectedLotForDetail, setSelectedLotForDetail] = useState<any | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [hoveredRow, setHoveredRow] = useState<string | null>(null)
  const [isAgreementModalOpen, setIsAgreementModalOpen] = useState(false)
  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false)
  

  const isDesktop = useMediaQuery("(min-width: 1024px)")
  const isMobile = useMediaQuery("(max-width: 640px)")

  // Generate lots when site changes
  useEffect(() => {
    if (site) {
      const newLots = generateLots(site.id, 20 + site.id * 5)
      setLots(newLots)
      setFilteredLots(newLots)
      setSelectedLots([])

      // Set initial price range based on lots
      const minPrice = Math.min(...newLots.map((lot: any) => lot.listingPrice))
      const maxPrice = Math.max(...newLots.map((lot: any) => lot.listingPrice))
      setPriceRange([minPrice, maxPrice])
    }
  }, [site])

  // Filter and sort lots
  useEffect(() => {
    if (!lots.length) return

    let result = [...lots]

    // Filter by search query
    if (searchQuery) {
      result = result.filter((lot) => lot.lotNumber.toLowerCase().includes(searchQuery.toLowerCase()))
    }

    // Filter by price range
    result = result.filter((lot) => lot.listingPrice >= priceRange[0] && lot.listingPrice <= priceRange[1])

    // Filter by status
    if (statusFilter !== "all") {
      result = result.filter((lot) =>
        statusFilter === "available" ? lot.status === "Available" : lot.status === "Sold",
      )
    }

    // Sort if needed
    if (sortConfig) {
      result.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === "ascending" ? -1 : 1
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === "ascending" ? 1 : -1
        }
        return 0
      })
    }

    setFilteredLots(result)
  }, [lots, searchQuery, sortConfig, priceRange, statusFilter])

  // Calculate paginated lots
  const paginatedLots = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE
    return filteredLots.slice(startIndex, startIndex + ITEMS_PER_PAGE)
  }, [filteredLots, currentPage])

  // Calculate total pages
  const totalPages = useMemo(() => Math.ceil(filteredLots.length / ITEMS_PER_PAGE), [filteredLots.length])

  // Handle page change
  const handlePageChange = useCallback((page: number) => {
    setCurrentPage(page)
  }, [])

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1)
  }, [searchQuery, priceRange, statusFilter, sortConfig])

  // Handle sort
  const requestSort = (key: string) => {
    let direction: "ascending" | "descending" = "ascending"

    if (sortConfig && sortConfig.key === key && sortConfig.direction === "ascending") {
      direction = "descending"
    }

    setSortConfig({ key, direction })
  }

  // Handle lot selection
  const toggleLotSelection = (lotNumber: string) => {
    setSelectedLots((prev) => (prev.includes(lotNumber) ? prev.filter((id) => id !== lotNumber) : [...prev, lotNumber]))
  }

  // Handle select all
  const toggleSelectAll = () => {
    if (selectedLots.length === filteredLots.filter((lot) => lot.status === "Available").length) {
      setSelectedLots([])
    } else {
      setSelectedLots(filteredLots.filter((lot) => lot.status === "Available").map((lot) => lot.lotNumber))
    }
  }

  // Format price as currency
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "LKR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price)
  }

  // Get selected lots details
  const selectedLotsDetails = lots.filter((lot) => selectedLots.includes(lot.lotNumber))

  // Calculate selected lots summary
  const selectedLotsSummary = {
    count: selectedLots.length,
    totalSize: selectedLotsDetails.reduce((sum, lot) => sum + lot.size, 0),
    totalValue: selectedLotsDetails.reduce((sum, lot) => sum + lot.listingPrice, 0),
    averagePrice: selectedLots.length
      ? selectedLotsDetails.reduce((sum, lot) => sum + lot.listingPrice, 0) / selectedLots.length
      : 0,
  }

  // Open lot detail modal
  const openLotDetail = (lot: any) => {
    setSelectedLotForDetail(lot)
  }

  // Open agreement modal
  const openAgreementModal = () => {
    if (selectedLots.length === 0) {
      toast.error("Please select at least one lot to create an agreement.")
      return
    }
    setIsAgreementModalOpen(true)
  }

  // Handle agreement submission
  const handleAgreementSubmit = (agreementData: any) => {
    // In a real app, you would save this to a database
    console.log("Agreement created:", agreementData)

    toast.success("Agreement created successfully!")

    // Close the modal and update lots status
    setIsAgreementModalOpen(false)

    // Mark selected lots as sold
    const updatedLots = lots.map((lot) => {
      if (selectedLots.includes(lot.lotNumber)) {
        return { ...lot, status: "Sold" }
      }
      return lot
    })

    setLots(updatedLots)
    setSelectedLots([])
  }

  // Reset all filters
  const resetFilters = () => {
    const minPrice = Math.min(...lots.map((lot) => lot.listingPrice))
    const maxPrice = Math.max(...lots.map((lot) => lot.listingPrice))
    setPriceRange([minPrice, maxPrice])
    setSearchQuery("")
    setSortConfig(null)
    setStatusFilter("all")
  }

  if (!site) return null

  return (
    <div className="flex h-full flex-col">
      <div className="border-b bg-background p-3 md:p-4 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold">{site.name}</h2>
            <p className="text-sm text-muted-foreground">{site.address}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <Badge variant="outline" className="bg-primary/10">
                {site.size.toLocaleString()} sqft
              </Badge>
              <Badge variant="outline" className="bg-primary/10">
                {lots.filter((lot) => lot.status === "Available").length} Available
              </Badge>
              <Badge variant="outline" className="bg-primary/10">
                {lots.filter((lot) => lot.status === "Sold").length} Sold
              </Badge>
            </div>
          </div>

          {selectedLots.length > 0 && (
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
              <Card className="border-primary/20 bg-primary/5 w-full sm:w-auto">
                <CardContent className="p-3">
                  <div className="grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-4">
                    <div>
                      <div className="text-xs text-muted-foreground">Selected</div>
                      <div className="font-bold">{selectedLots.length} Lots</div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground">Total Area</div>
                      <div className="font-bold">{selectedLotsSummary.totalSize.toLocaleString()} sqft</div>
                    </div>
                    <div>
                      <div className="text-xs text-muted-foreground">Total Value</div>
                      <div className="font-bold">{formatPrice(selectedLotsSummary.totalValue)}</div>
                    </div>
                    <div className="hidden md:block">
                      <div className="text-xs text-muted-foreground">Lot Numbers</div>
                      <ScrollArea className="h-6">
                        <div className="text-xs font-medium">
                          {selectedLots.slice(0, 3).join(", ")}
                          {selectedLots.length > 3 && ` +${selectedLots.length - 3} more`}
                        </div>
                      </ScrollArea>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <div className="flex flex-row sm:flex-col gap-2 w-full sm:w-auto">
                <Button size="sm" variant="outline" className="gap-1 flex-1 sm:flex-none" onClick={openAgreementModal}>
                  <FileSignature className="h-4 w-4" />
                  <span className="hidden sm:inline">Create Agreement</span>
                  <span className="sm:hidden">Agreement</span>
                </Button>
                <Button size="sm" variant="outline" className="gap-1 flex-1 sm:flex-none">
                  <FileText className="h-4 w-4" />
                  <span className="hidden sm:inline">Generate Report</span>
                  <span className="sm:hidden">Report</span>
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mobile view with tabs */}
      {!isDesktop && (
        <Tabs defaultValue="list" className="flex-1 flex flex-col overflow-hidden">
          <div className="border-b px-2">
            <TabsList className="w-full h-12 bg-transparent">
              <TabsTrigger value="list" className="flex-1">
                List View
              </TabsTrigger>
              <TabsTrigger value="map" className="flex-1">
                Map View
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent
            value="list"
            className="flex-1 overflow-auto m-0 p-0 data-[state=active]:flex data-[state=active]:flex-col"
          >
            <div className="p-3 flex items-center gap-2 border-b bg-muted/30">
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search lots..."
                  className="pl-8"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <Sheet open={isFilterSheetOpen} onOpenChange={setIsFilterSheetOpen}>
                <SheetTrigger asChild>
                  <Button variant="outline" size="icon">
                    <Filter className="h-4 w-4" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="bottom" className="h-[80vh]">
                  <SheetHeader className="mb-4">
                    <SheetTitle>Filter Lots</SheetTitle>
                  </SheetHeader>

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Price Range:</span>
                        <span className="text-xs">
                          {formatPrice(priceRange[0])} - {formatPrice(priceRange[1])}
                        </span>
                      </div>
                      <Slider
                        className="w-full"
                        min={Math.min(...lots.map((lot) => lot.listingPrice))}
                        max={Math.max(...lots.map((lot) => lot.listingPrice))}
                        step={10000}
                        value={priceRange}
                        onValueChange={(value) => setPriceRange(value as [number, number])}
                      />
                    </div>

                    <div className="space-y-2">
                      <span className="text-sm font-medium">Status:</span>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant={statusFilter === "all" ? "default" : "outline"}
                          onClick={() => setStatusFilter("all")}
                          className="flex-1"
                        >
                          All
                        </Button>
                        <Button
                          size="sm"
                          variant={statusFilter === "available" ? "default" : "outline"}
                          onClick={() => setStatusFilter("available")}
                          className="flex-1"
                        >
                          Available
                        </Button>
                        <Button
                          size="sm"
                          variant={statusFilter === "sold" ? "default" : "outline"}
                          onClick={() => setStatusFilter("sold")}
                          className="flex-1"
                        >
                          Sold
                        </Button>
                      </div>
                    </div>

                    <div className="pt-4 flex justify-between">
                      <Button variant="outline" onClick={resetFilters}>
                        Reset Filters
                      </Button>
                      <Button onClick={() => setIsFilterSheetOpen(false)}>Apply Filters</Button>
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </div>

            <div className="flex-1 overflow-auto">
              {filteredLots.length === 0 ? (
                <div className="p-8 text-center">
                  <p className="text-muted-foreground">No lots found matching your criteria.</p>
                  <Button variant="link" onClick={resetFilters}>
                    Reset filters
                  </Button>
                </div>
              ) : (
                <div className="divide-y">
                  {paginatedLots.map((lot) => (
                    <div
                      key={lot.lotNumber}
                      className={`p-3 flex items-center gap-3 ${
                        lot.status === "Sold" ? "bg-red-50" : ""
                      } ${selectedLots.includes(lot.lotNumber) ? "bg-primary/5" : ""}`}
                    >
                      {lot.status === "Available" ? (
                        <Checkbox
                          checked={selectedLots.includes(lot.lotNumber)}
                          onCheckedChange={() => toggleLotSelection(lot.lotNumber)}
                          aria-label={`Select lot ${lot.lotNumber}`}
                        />
                      ) : (
                        <div className="w-4" />
                      )}

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="font-medium">{lot.lotNumber}</span>
                          <span
                            className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                              lot.status === "Available" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                            }`}
                          >
                            {lot.status === "Available" && <Check className="mr-1 h-3 w-3" />}
                            {lot.status}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm mt-1">
                          <span>{lot.size.toLocaleString()} sqft</span>
                          <span className="font-medium">{formatPrice(lot.listingPrice)}</span>
                        </div>
                      </div>

                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openLotDetail(lot)}>
                        <Maximize2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {filteredLots.length > ITEMS_PER_PAGE && (
              <div className="p-3 border-t bg-muted/30 flex items-center justify-between">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="text-sm">
                  Page {currentPage} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage >= totalPages}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </TabsContent>

          <TabsContent
            value="map"
            className="flex-1 overflow-hidden m-0 p-0 data-[state=active]:flex data-[state=active]:flex-col"
          >
            <div className="flex-1 p-3">
              <SiteVisualization lots={lots} selectedLots={selectedLots} onLotSelect={toggleLotSelection} />
            </div>
          </TabsContent>
        </Tabs>
      )}

      {/* Desktop view with split layout */}
      {isDesktop && (
        <div className="flex flex-1 overflow-hidden">
          <div className="flex-1 overflow-auto p-4">
            <div className="mb-4 flex flex-wrap items-center gap-3 bg-muted/30 p-3 rounded-md">
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search by lot number..."
                  className="pl-8"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">Price:</span>
                <span className="min-w-12 text-xs">{formatPrice(priceRange[0])}</span>
                <Slider
                  className="w-32"
                  min={Math.min(...lots.map((lot) => lot.listingPrice))}
                  max={Math.max(...lots.map((lot) => lot.listingPrice))}
                  step={10000}
                  value={priceRange}
                  onValueChange={(value) => setPriceRange(value as [number, number])}
                />
                <span className="min-w-12 text-xs">{formatPrice(priceRange[1])}</span>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">Status:</span>
                <div className="flex gap-1">
                  <Button
                    size="sm"
                    variant={statusFilter === "all" ? "default" : "outline"}
                    onClick={() => setStatusFilter("all")}
                  >
                    All
                  </Button>
                  <Button
                    size="sm"
                    variant={statusFilter === "available" ? "default" : "outline"}
                    onClick={() => setStatusFilter("available")}
                  >
                    Available
                  </Button>
                  <Button
                    size="sm"
                    variant={statusFilter === "sold" ? "default" : "outline"}
                    onClick={() => setStatusFilter("sold")}
                  >
                    Sold
                  </Button>
                </div>
              </div>

              <Button variant="outline" size="sm" onClick={resetFilters}>
                Reset
              </Button>
            </div>

            <div className="rounded-md border shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader className="bg-muted/50 sticky top-0 z-10">
                    <TableRow>
                      <TableHead className="w-10 p-0 text-center">
                        <div className="px-1 py-3">
                          <Checkbox
                            checked={
                              selectedLots.length === filteredLots.filter((lot) => lot.status === "Available").length &&
                              filteredLots.filter((lot) => lot.status === "Available").length > 0
                            }
                            onCheckedChange={toggleSelectAll}
                            aria-label="Select all available lots"
                          />
                        </div>
                      </TableHead>
                      <TableHead
                        className={cn(
                          "h-9 px-0.5 text-left align-middle font-medium text-muted-foreground [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]",
                          "cursor-pointer w-[85px] p-0",
                        )}
                        onClick={() => requestSort("lotNumber")}
                      >
                        <div className="flex items-center gap-1 px-1 py-3">
                          <span>Lot #</span>
                          {sortConfig?.key === "lotNumber" && (
                            <span className="text-primary">
                              {sortConfig.direction === "ascending" ? (
                                <ArrowUp className="h-3 w-3" />
                              ) : (
                                <ArrowDown className="h-3 w-3" />
                              )}
                            </span>
                          )}
                        </div>
                      </TableHead>
                      <TableHead
                        className={cn(
                          "h-9 px-0.5 text-left align-middle font-medium text-muted-foreground [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]",
                          "cursor-pointer w-[100px] p-0",
                        )}
                        onClick={() => requestSort("size")}
                      >
                        <div className="flex items-center justify-end gap-1 px-1 py-3">
                          <span>Size (sqft)</span>
                          {sortConfig?.key === "size" && (
                            <span className="text-primary">
                              {sortConfig.direction === "ascending" ? (
                                <ArrowUp className="h-3 w-3" />
                              ) : (
                                <ArrowDown className="h-3 w-3" />
                              )}
                            </span>
                          )}
                        </div>
                      </TableHead>
                      <TableHead
                        className={cn(
                          "h-9 px-0.5 text-left align-middle font-medium text-muted-foreground [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]",
                          "cursor-pointer w-[100px] p-0",
                        )}
                        onClick={() => requestSort("status")}
                      >
                        <div className="flex items-center gap-1 px-1 py-3">
                          <span>Status</span>
                          {sortConfig?.key === "status" && (
                            <span className="text-primary">
                              {sortConfig.direction === "ascending" ? (
                                <ArrowUp className="h-3 w-3" />
                              ) : (
                                <ArrowDown className="h-3 w-3" />
                              )}
                            </span>
                          )}
                        </div>
                      </TableHead>
                      <TableHead
                        className={cn(
                          "h-9 px-0.5 text-left align-middle font-medium text-muted-foreground [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]",
                          "cursor-pointer w-[100px] p-0",
                        )}
                        onClick={() => requestSort("listingPrice")}
                      >
                        <div className="flex items-center justify-end gap-1 px-1 py-3">
                          <span>Price</span>
                          {sortConfig?.key === "listingPrice" && (
                            <span className="text-primary">
                              {sortConfig.direction === "ascending" ? (
                                <ArrowUp className="h-3 w-3" />
                              ) : (
                                <ArrowDown className="h-3 w-3" />
                              )}
                            </span>
                          )}
                        </div>
                      </TableHead>
                      <TableHead
                        className={cn(
                          "h-9 px-0.5 text-left align-middle font-medium text-muted-foreground [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]",
                          "w-[50px] p-0 text-right",
                        )}
                      >
                        <div className="px-1 py-3">Action</div>
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredLots.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="h-24 text-center">
                          No lots found matching your criteria.
                        </TableCell>
                      </TableRow>
                    ) : (
                      paginatedLots.map((lot) => (
                        <TableRow
                          key={lot.lotNumber}
                          className={`
                  ${lot.status === "Sold" ? "bg-red-50" : ""}
                  ${selectedLots.includes(lot.lotNumber) ? "bg-primary/5" : ""}
                  hover:bg-muted/50 transition-colors
                `}
                        >
                          <TableCell
                            className={cn(
                              "p-0.5 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]",
                              "p-0 text-center",
                            )}
                          >
                            <div className="px-1 py-2">
                              {lot.status === "Available" ? (
                                <Checkbox
                                  checked={selectedLots.includes(lot.lotNumber)}
                                  onCheckedChange={() => toggleLotSelection(lot.lotNumber)}
                                  aria-label={`Select lot ${lot.lotNumber}`}
                                />
                              ) : (
                                <div className="h-4 w-4" />
                              )}
                            </div>
                          </TableCell>
                          <TableCell
                            className={cn(
                              "p-0.5 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]",
                              "font-medium p-0",
                            )}
                          >
                            <div className="px-1 py-2">{lot.lotNumber}</div>
                          </TableCell>
                          <TableCell
                            className={cn(
                              "p-0.5 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]",
                              "p-0 text-right",
                            )}
                          >
                            <div className="px-1 py-2">{lot.size.toLocaleString()} sqft</div>
                          </TableCell>
                          <TableCell
                            className={cn(
                              "p-0.5 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]",
                              "p-0",
                            )}
                          >
                            <div className="px-1 py-2">
                              <span
                                className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                                  lot.status === "Available" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                                }`}
                              >
                                {lot.status === "Available" && <Check className="mr-1 h-3 w-3" />}
                                {lot.status}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell
                            className={cn(
                              "p-0.5 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]",
                              "p-0 text-right",
                            )}
                          >
                            <div className="px-1 py-2">{formatPrice(lot.listingPrice)}</div>
                          </TableCell>
                          <TableCell
                            className={cn(
                              "p-0.5 align-middle [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]",
                              "p-0 text-right",
                            )}
                          >
                            <div className="px-1 py-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 hover:bg-muted"
                                onClick={() => openLotDetail(lot)}
                              >
                                <Maximize2 className="h-3.5 w-3.5" />
                                <span className="sr-only">View details</span>
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>

              <div className="flex items-center justify-between px-4 py-2 border-t bg-muted/30">
                <div className="text-sm text-muted-foreground">
                  Showing {Math.min((currentPage - 1) * ITEMS_PER_PAGE + 1, filteredLots.length)} to{" "}
                  {Math.min(currentPage * ITEMS_PER_PAGE, filteredLots.length)} of {filteredLots.length} lots
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                  >
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    Previous
                  </Button>
                  <div className="text-sm mx-2">
                    Page {currentPage} of {Math.max(1, totalPages)}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage >= totalPages}
                  >
                    Next
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              </div>
            </div>
          </div>

          <div className="w-[450px] xl:w-[550px] border-l p-4 hidden lg:block">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg font-medium">Site Visualization</h3>
              <Button
                variant="outline"
                size="sm"
                className="flex items-center gap-1"
                onClick={() => setIsVisualizationModalOpen(true)}
              >
                <Maximize2 className="h-4 w-4" />
                Expand
              </Button>
            </div>
            <p className="mb-4 text-sm text-muted-foreground">
              Interactive representation of lots. Click to select available lots.
            </p>
            <Separator className="mb-4" />
            <div className="h-[500px]">
              <SiteVisualization lots={lots} selectedLots={selectedLots} onLotSelect={toggleLotSelection} />
            </div>
          </div>
        </div>
      )}

      {/* Full-screen visualization modal */}
      <Dialog open={isVisualizationModalOpen} onOpenChange={setIsVisualizationModalOpen}>
        <DialogContent className="max-w-6xl h-[85vh] p-0 w-[95vw]">
          <DialogHeader className="p-6 pb-2">
            <DialogTitle>Site Visualization - {site.name}</DialogTitle>
            <DialogDescription>
              Interactive map of all lots. Click on available lots to select or deselect them.
            </DialogDescription>
          </DialogHeader>
          <div className="p-6 pt-0 flex-1 h-[calc(85vh-80px)] overflow-hidden">
            <SiteVisualization
              lots={lots}
              selectedLots={selectedLots}
              onLotSelect={toggleLotSelection}
              isFullscreen={true}
            />
          </div>
        </DialogContent>
      </Dialog>

      {/* Lot detail modal */}
      <Dialog open={!!selectedLotForDetail} onOpenChange={(open) => !open && setSelectedLotForDetail(null)}>
        <DialogContent className="max-w-md w-[95vw]">
          <DialogHeader>
            <DialogTitle>Lot Details - {selectedLotForDetail?.lotNumber}</DialogTitle>
          </DialogHeader>
          {selectedLotForDetail && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Lot Number</p>
                  <p className="font-medium">{selectedLotForDetail.lotNumber}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      selectedLotForDetail.status === "Available"
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {selectedLotForDetail.status === "Available" && <Check className="mr-1 h-3 w-3" />}
                    {selectedLotForDetail.status}
                  </span>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Size</p>
                  <p className="font-medium">{selectedLotForDetail.size.toLocaleString()} sqft</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Price</p>
                  <p className="font-medium">{formatPrice(selectedLotForDetail.listingPrice)}</p>
                </div>
              </div>

              <Separator />

              <div>
                <p className="text-sm font-medium mb-2">Location in Site</p>
                <div className="h-48 bg-muted rounded-md p-4 flex items-center justify-center">
                  <div
                    className={`w-20 h-20 rounded-md flex items-center justify-center text-white font-bold ${
                      selectedLotForDetail.status === "Available" ? "bg-green-500" : "bg-red-500"
                    }`}
                  >
                    {selectedLotForDetail.lotNumber.split("-")[1]}
                  </div>
                </div>
              </div>

              {selectedLotForDetail.status === "Available" && (
                <div className="flex justify-end gap-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      if (!selectedLots.includes(selectedLotForDetail.lotNumber)) {
                        toggleLotSelection(selectedLotForDetail.lotNumber)
                      }
                      setSelectedLotForDetail(null)
                    }}
                  >
                    {selectedLots.includes(selectedLotForDetail.lotNumber) ? "Already Selected" : "Select Lot"}
                  </Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Agreement form modal */}
      <Dialog open={isAgreementModalOpen} onOpenChange={setIsAgreementModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-6 w-[95vw]">
          <DialogHeader>
            <DialogTitle>Create New Agreement</DialogTitle>
            <DialogDescription>Create a new agreement for the selected lots in {site.name}</DialogDescription>
          </DialogHeader>
          <AgreementForm
            selectedLots={selectedLotsDetails}
            projectName={site.name}
            onClose={() => setIsAgreementModalOpen(false)}
            onSubmit={handleAgreementSubmit}
          />
        </DialogContent>
      </Dialog>
    </div>
  )
}
