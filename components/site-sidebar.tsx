"use client"

import type React from "react"
import { useState, useEffect, useCallback } from "react"
import { usePathname } from "next/navigation"
import {
  ChevronDown,
  ChevronUp,
  Filter,
  FileText,
  Settings,
  Users,
  Home,
  MapPin,
  LogOut,
  ChevronRight,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Slider } from "@/components/ui/slider"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useMediaQuery } from "@/hooks/use-media-query"
import { Skeleton } from "@/components/ui/skeleton"
import { NavItem } from "@/components/nav-item"

// Sample data for land sites
const LAND_SITES = [
  {
    id: 1,
    name: "Oceanview Heights",
    address: "123 Coastal Drive, Seaside, CA",
    size: 25000,
    priceRange: "LKR 250,000 - LKR 450,000",
    minPrice: 250000,
    maxPrice: 450000,
    image: "/vast-blue-ocean.png",
    location: { lat: 36.98, lng: -122.02 },
    totalLots: 28,
    availableLots: 18,
  },
  {
    id: 2,
    name: "Sunset Valley Estates",
    address: "456 Mountain View Rd, Highland, CA",
    size: 35000,
    priceRange: "LKR 300,000 - LKR 550,000",
    minPrice: 300000,
    maxPrice: 550000,
    image: "/vibrant-coastal-sunset.png",
    location: { lat: 34.12, lng: -117.21 },
    totalLots: 42,
    availableLots: 25,
  },
  {
    id: 3,
    name: "Riverside Meadows",
    address: "789 River Lane, Brookside, CA",
    size: 18000,
    priceRange: "LKR 180,000 - LKR 320,000",
    minPrice: 180000,
    maxPrice: 320000,
    image: "/tranquil-river.png",
    location: { lat: 33.95, lng: -117.39 },
    totalLots: 22,
    availableLots: 12,
  },
  {
    id: 4,
    name: "Golden Gate Properties",
    address: "101 Golden Ave, Bay Area, CA",
    size: 42000,
    priceRange: "LKR 400,000 - LKR 750,000",
    minPrice: 400000,
    maxPrice: 750000,
    image: "/vibrant-cityscape.png",
    location: { lat: 37.77, lng: -122.42 },
    totalLots: 50,
    availableLots: 20,
  },
  {
    id: 5,
    name: "Pine Forest Lots",
    address: "202 Evergreen Blvd, Woodland, CA",
    size: 15000,
    priceRange: "LKR 150,000 - LKR 280,000",
    minPrice: 150000,
    maxPrice: 280000,
    image: "/lush-forest-path.png",
    location: { lat: 38.67, lng: -121.77 },
    totalLots: 18,
    availableLots: 15,
  },
  {
    id: 6,
    name: "Desert Oasis Parcels",
    address: "303 Palm Springs Dr, Sandstone, CA",
    size: 30000,
    priceRange: "LKR 200,000 - LKR 380,000",
    minPrice: 200000,
    maxPrice: 380000,
    image: "/vast-desert-landscape.png",
    location: { lat: 33.83, lng: -116.54 },
    totalLots: 35,
    availableLots: 28,
  },
]

interface SiteSidebarProps extends React.HTMLAttributes<HTMLElement> {
  searchQuery: string
  onSiteSelect: (site: any) => void
  selectedSite: any | null
  isMobile?: boolean
  sites?: any[]
  isLoading?: boolean
  items?: {
    href: string
    title: string
    icon: React.ReactNode
    disabled?: boolean
  }[]
}

export function SiteSidebar({
  searchQuery,
  onSiteSelect,
  selectedSite,
  isMobile: mobileOverride = false,
  className,
  items,
  sites = [],
  isLoading = false,
  ...props
}: SiteSidebarProps) {
  const [isFiltersOpen, setIsFiltersOpen] = useState(false)
  const [sortBy, setSortBy] = useState<"name" | "availability" | "price">("name")
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc")

  // Filter states
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000000])
  const [sizeRange, setSizeRange] = useState<[number, number]>([0, 50000])
  const [availabilityFilter, setAvailabilityFilter] = useState<"all" | "high" | "medium" | "low">("all")

  // Calculate min/max values for filters
  const [minMaxValues, setMinMaxValues] = useState({
    minPrice: 0,
    maxPrice: 1000000,
    minSize: 0,
    maxSize: 50000,
  })

  // Initialize min/max values
  useEffect(() => {
    const minPrice = Math.min(...LAND_SITES.map((site) => site.minPrice))
    const maxPrice = Math.max(...LAND_SITES.map((site) => site.maxPrice))
    const minSize = Math.min(...LAND_SITES.map((site) => site.size))
    const maxSize = Math.max(...LAND_SITES.map((site) => site.size))

    setMinMaxValues({
      minPrice,
      maxPrice,
      minSize,
      maxSize,
    })

    setPriceRange([minPrice, maxPrice])
    setSizeRange([minSize, maxSize])
  }, [])

  // Format price as currency
  const formatPrice = useCallback((price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "LKR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price)
  }, [])

  // Format location for display
  const formatLocation = useCallback((location: any) => {
    if (typeof location === "string") return location
    if (location && typeof location === "object" && "lat" in location && "lng" in location) {
      return `${location.lat.toFixed(2)}, ${location.lng.toFixed(2)}`
    }
    return "Unknown location"
  }, [])

  // Filter sites based on search query and filters
  let filteredSitesLocal = LAND_SITES.filter((site) => {
    // Text search filter
    const matchesSearch =
      site.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      site.address.toLowerCase().includes(searchQuery.toLowerCase())

    // Price range filter
    const matchesPrice = site.minPrice <= priceRange[1] && site.maxPrice >= priceRange[0]

    // Size filter
    const matchesSize = site.size >= sizeRange[0] && site.size <= sizeRange[1]

    // Availability filter
    let matchesAvailability = true
    const availabilityPercentage = (site.availableLots / site.totalLots) * 100

    if (availabilityFilter === "high") {
      matchesAvailability = availabilityPercentage >= 70
    } else if (availabilityFilter === "medium") {
      matchesAvailability = availabilityPercentage >= 40 && availabilityPercentage < 70
    } else if (availabilityFilter === "low") {
      matchesAvailability = availabilityPercentage < 40
    }

    return matchesSearch && matchesPrice && matchesSize && matchesAvailability
  })

  // Sort sites
  filteredSitesLocal = [...filteredSitesLocal].sort((a, b) => {
    let comparison = 0

    if (sortBy === "name") {
      comparison = a.name.localeCompare(b.name)
    } else if (sortBy === "availability") {
      comparison = a.availableLots / a.totalLots - b.availableLots / b.totalLots
    } else if (sortBy === "price") {
      comparison = a.minPrice - b.minPrice
    }

    return sortDirection === "asc" ? comparison : -comparison
  })

  const handleSort = (key: "name" | "availability" | "price") => {
    if (sortBy === key) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc")
    } else {
      setSortBy(key)
      setSortDirection("asc")
    }
  }

  // Reset all filters
  const resetFilters = () => {
    setPriceRange([minMaxValues.minPrice, minMaxValues.maxPrice])
    setSizeRange([minMaxValues.minSize, minMaxValues.maxSize])
    setAvailabilityFilter("all")
    setSortBy("name")
    setSortDirection("asc")
  }

  const pathname = usePathname()
  const isMobile = useMediaQuery("(max-width: 768px)") || mobileOverride

  const sidebarClasses = "hidden lg:flex h-full w-[320px] xl:w-[400px] flex-col border-r bg-background"

  // Function to render the sidebar content for sites
  const renderSitesSidebar = () => {
    return (
      <>
        <div className="flex items-center justify-between border-b p-4">
          <h2 className="text-lg font-semibold">Available Sites</h2>
          <Collapsible open={isFiltersOpen} onOpenChange={setIsFiltersOpen}>
            <CollapsibleTrigger asChild>
              <Button variant="outline" size="sm" className="flex items-center gap-1">
                <Filter className="h-4 w-4" />
                <span className="hidden xs:inline">Filters</span>
                {isFiltersOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="px-4 py-3 border-b">
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium mb-2">Sort By</p>
                  <div className="grid grid-cols-3 gap-2">
                    <Button
                      variant={sortBy === "name" ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleSort("name")}
                    >
                      Name {sortBy === "name" && (sortDirection === "asc" ? "↑" : "↓")}
                    </Button>
                    <Button
                      variant={sortBy === "availability" ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleSort("availability")}
                    >
                      Avail. {sortBy === "availability" && (sortDirection === "asc" ? "↑" : "↓")}
                    </Button>
                    <Button
                      variant={sortBy === "price" ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleSort("price")}
                    >
                      Price {sortBy === "price" && (sortDirection === "asc" ? "↑" : "↓")}
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-medium">Price Range</p>
                    <p className="text-xs text-muted-foreground">
                      {formatPrice(priceRange[0])} - {formatPrice(priceRange[1])}
                    </p>
                  </div>
                  <Slider
                    min={minMaxValues.minPrice}
                    max={minMaxValues.maxPrice}
                    step={10000}
                    value={priceRange}
                    onValueChange={(value) => setPriceRange(value as [number, number])}
                    className="mb-2"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-medium">Size (sqft)</p>
                    <p className="text-xs text-muted-foreground">
                      {sizeRange[0].toLocaleString()} - {sizeRange[1].toLocaleString()} sqft
                    </p>
                  </div>
                  <Slider
                    min={minMaxValues.minSize}
                    max={minMaxValues.maxSize}
                    step={1000}
                    value={sizeRange}
                    onValueChange={(value) => setSizeRange(value as [number, number])}
                    className="mb-2"
                  />
                </div>

                <div>
                  <p className="text-sm font-medium mb-2">Availability</p>
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant={availabilityFilter === "all" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setAvailabilityFilter("all")}
                    >
                      All
                    </Button>
                    <Button
                      variant={availabilityFilter === "high" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setAvailabilityFilter("high")}
                    >
                      High (70%+)
                    </Button>
                    <Button
                      variant={availabilityFilter === "medium" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setAvailabilityFilter("medium")}
                    >
                      Medium
                    </Button>
                    <Button
                      variant={availabilityFilter === "low" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setAvailabilityFilter("low")}
                    >
                      Low (&lt;40%)
                    </Button>
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button size="sm" variant="outline" onClick={resetFilters}>
                    Reset Filters
                  </Button>
                </div>
              </div>
            </CollapsibleContent>
          </Collapsible>
        </div>

        <ScrollArea className="flex-1">
          <div className="p-4 space-y-4">
            {filteredSitesLocal.length === 0 ? (
              <p className="text-center text-muted-foreground">No sites found matching your criteria.</p>
            ) : (
              filteredSitesLocal.map((site) => (
                <Card
                  key={site.id}
                  className={`cursor-pointer transition-colors ${
                    selectedSite?.id === site.id ? "bg-primary/10 border-primary" : "hover:bg-muted/50"
                  }`}
                  onClick={() => onSiteSelect(site)}
                >
                  <CardContent className="p-4">
                    <div className="flex gap-3">
                      <div
                        className="w-[50px] h-[50px] bg-muted rounded-md flex items-center justify-center text-muted-foreground"
                        style={{ backgroundColor: `hsl(${site.id * 60}, 70%, 90%)` }}
                      >
                        {site.name.substring(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between">
                          <h3 className="text-base font-medium truncate">{site.name}</h3>
                          <Badge variant="outline" className="ml-1 shrink-0 text-xs">
                            {site.availableLots}/{site.totalLots}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground truncate">{site.address}</p>
                        <div className="flex flex-col xs:flex-row xs:items-center xs:justify-between mt-1 gap-1">
                          <div className="text-xs">
                            <span className="font-medium">Size:</span> {site.size.toLocaleString()} sqft
                          </div>
                          <div className="text-xs">
                            <span className="font-medium">Price:</span> {site.priceRange}
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </ScrollArea>

        <div className="border-t p-3">
          <span className="text-sm text-muted-foreground">
            Showing {filteredSitesLocal.length} of {LAND_SITES.length} sites
          </span>
        </div>
      </>
    )
  }

  // Function to render the navigation sidebar
  const renderNavSidebar = () => {
    return (
      <div className={cn("space-y-4 py-4", className)} {...props}>
        <div className="px-3 py-2">
          <h2 className="mb-2 px-4 text-lg font-semibold tracking-tight">Dashboard</h2>
          <div className="space-y-1">
            {items &&
              items.map((item) => (
                <NavItem
                  key={item.href}
                  href={item.href}
                  icon={item.icon}
                  title={item.title}
                  active={pathname === item.href}
                  disabled={item.disabled}
                />
              ))}
          </div>
        </div>
      </div>
    )
  }

  const filteredSites = sites.length > 0 ? sites : filteredSitesLocal

  return (
    <div className={`flex h-full w-64 flex-col border-r bg-background ${isMobile ? "pt-16" : ""}`}>
      {isMobile ? (
        <div className="p-4 border-b">
          <h2 className="text-lg font-semibold">Sites</h2>
          <p className="text-sm text-muted-foreground">Browse available land sites</p>
        </div>
      ) : null}
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-2">
          {isLoading ? (
            // Loading skeletons
            Array(5)
              .fill(0)
              .map((_, i) => (
                <Card key={i} className="p-3">
                  <Skeleton className="h-4 w-3/4 mb-2" />
                  <Skeleton className="h-3 w-1/2" />
                </Card>
              ))
          ) : filteredSites.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">No sites found matching "{searchQuery}"</p>
          ) : (
            filteredSites.map((site) => (
              <Button
                key={site.id}
                variant={selectedSite?.id === site.id ? "default" : "ghost"}
                className={`w-full justify-start text-left ${selectedSite?.id === site.id ? "" : "hover:bg-muted"}`}
                onClick={() => onSiteSelect(site)}
              >
                <div className="flex flex-col items-start">
                  <span className="font-medium">{site.name}</span>
                  <span className="text-xs text-muted-foreground flex items-center">
                    <MapPin className="h-3 w-3 mr-1" />
                    {formatLocation(site.location)}
                  </span>
                </div>
                <ChevronRight className="ml-auto h-4 w-4 opacity-60" />
              </Button>
            ))
          )}
        </div>
      </ScrollArea>
      {!isMobile && (
        <div className="border-t p-3">
          <span className="text-sm text-muted-foreground">
            Showing {filteredSites.length} of {LAND_SITES.length} sites
          </span>
        </div>
      )}
    </div>
  )
}

export const sidebarItems = [
  {
    title: "Dashboard",
    href: "/",
    icon: Home,
  },
  {
    title: "Sites",
    href: "/sites",
    icon: MapPin,
  },
  {
    title: "Team Management",
    href: "/team-management",
    icon: Users,
  },
  {
    title: "Agreements",
    href: "/agreements",
    icon: FileText,
  },
  {
    title: "Settings",
    href: "/settings",
    icon: Settings,
  },
  {
    title: "Logout",
    href: "/logout",
    icon: LogOut,
  },
]

export { LAND_SITES }
