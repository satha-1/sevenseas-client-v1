"use client"

import { useState, useEffect, useMemo } from "react"
import Link from "next/link"
import Image from "next/image"
import { Building2, Search, Plus, SlidersHorizontal, X, ArrowUpDown, MapPin, Eye, TrendingUp } from "lucide-react"
import { useMediaQuery } from "@/hooks/use-media-query"
import { useSites } from "@/hooks/use-sites"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import { Slider } from "@/components/ui/slider"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from "@/components/ui/sheet"
import { Separator } from "@/components/ui/separator"
import { UserNav } from "@/components/user-nav"
import { MobileNav } from "@/components/mobile-nav"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AuthProvider } from "@/contexts/auth-context"
import { AlertCircle } from "lucide-react"
import { useTeams } from "@/hooks/use-teams"
import type { Team } from "@/types/Team"
import {RoleGuard} from "@/components/role-guard"

const formatPrice = (price: number) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "LKR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price)
}

export default function SitesPage() {
  const { sites, isLoading, isError, refresh } = useSites({
    refreshInterval: 60000, 
  })
  const { teams } = useTeams()

  // State for filters and search
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedSite, setSelectedSite] = useState<any | null>(null)
  const [showFilters, setShowFilters] = useState(false)
  const [siteDetailOpen, setSiteDetailOpen] = useState(false)

  // Filter states
  const [statusFilter, setStatusFilter] = useState("all")
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000000])
  const [sortBy, setSortBy] = useState("name")
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc")
  const [teamFilter, setTeamFilter] = useState("all")
  const [availabilityFilter, setAvailabilityFilter] = useState("all")
  const [cityFilter, setCityFilter] = useState("all")

  const isDesktop = useMediaQuery("(min-width: 1024px)")
  const isMobile = useMediaQuery("(max-width: 640px)")

  const priceRangeBounds = useMemo(() => {
    const sitesArray = Array.isArray(sites) ? sites : []

    if (sitesArray.length === 0) return { min: 0, max: 1000000 }

    const minPrice = Math.min(...sitesArray.map((site: any) => site.priceRange?.min || site.minPrice || 0))
    const maxPrice = Math.max(...sitesArray.map((site: any) => site.priceRange?.max || site.maxPrice || 1000000))

    return { min: minPrice, max: maxPrice }
  }, [sites])

  useEffect(() => {
    if (
      priceRange[0] === 0 &&
      priceRange[1] === 1000000 &&
      priceRangeBounds.min !== 0 &&
      priceRangeBounds.max !== 1000000
    ) {
      setPriceRange([priceRangeBounds.min, priceRangeBounds.max])
    }
  }, [priceRangeBounds.min, priceRangeBounds.max])

  const handleSiteSelect = (site: any) => {
    setSelectedSite(site)
    if (isMobile) {
      setSiteDetailOpen(true)
    }
  }

  // Function to handle sort changes
  const handleSort = (column: string) => {
    if (sortBy === column) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc")
    } else {
      setSortBy(column)
      setSortDirection("asc")
    }
  }

  // Filter and sort sites
  const filteredAndSortedSites = useMemo(() => {
    if (!sites) return []

    const filtered = sites.filter((site: any) => {
      const matchesSearch =
        site.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        site.city?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        site.address?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        false
      const siteMinPrice = site.priceRange?.min || site.minPrice || 0
      const siteMaxPrice = site.priceRange?.max || site.maxPrice || 0
      const matchesPrice = siteMaxPrice >= priceRange[0] && siteMinPrice <= priceRange[1]
      const matchesStatus = statusFilter === "all" || site.status?.toLowerCase() === statusFilter
      const matchesTeam = teamFilter === "all" || site.team === teamFilter
      let matchesAvailability = true
      if (site.totalLots && site.availableLots !== undefined) {
        const availabilityPercentage = (site.availableLots / site.totalLots) * 100

        if (availabilityFilter === "high") {
          matchesAvailability = availabilityPercentage >= 70
        } else if (availabilityFilter === "medium") {
          matchesAvailability = availabilityPercentage >= 40 && availabilityPercentage < 70
        } else if (availabilityFilter === "low") {
          matchesAvailability = availabilityPercentage < 40
        }
      }

      const matchesCity = cityFilter === "all" || site.city === cityFilter

      return matchesSearch && matchesPrice && matchesStatus && matchesTeam && matchesAvailability && matchesCity
    })

    // Sort sites
    return [...filtered].sort((a, b) => {
      let comparison = 0

      switch (sortBy) {
        case "name":
          comparison = (a.name || "").localeCompare(b.name || "")
          break
        case "price":
          const aPrice = a.priceRange?.min || 0
          const bPrice = b.priceRange?.min || 0
          comparison = aPrice - bPrice
          break
        case "status":
          comparison = (a.status || "").localeCompare(b.status || "")
          break
        case "availability":
          const aPercentage = a.totalLots ? (a.availableLots / a.totalLots) * 100 : 0
          const bPercentage = b.totalLots ? (b.availableLots / b.totalLots) * 100 : 0
          comparison = aPercentage - bPercentage
          break
        default:
          comparison = 0
      }

      return sortDirection === "asc" ? comparison : -comparison
    })
  }, [sites, searchQuery, priceRange, statusFilter, teamFilter, availabilityFilter, sortBy, sortDirection, cityFilter])

  // Reset all filters
  const resetFilters = () => {
    setSearchQuery("")
    setStatusFilter("all")
    setPriceRange([priceRangeBounds.min, priceRangeBounds.max])
    setTeamFilter("all")
    setAvailabilityFilter("all")
    setSortBy("name")
    setSortDirection("asc")
    setCityFilter("all")
  }

  // Function to get status badge color
  const getStatusBadge = (status: string) => {
    if (!status) return <Badge variant="outline">Unknown</Badge>

    switch (status.toLowerCase()) {
      case "active":
        return (
          <Badge className="bg-green-500 hover:bg-green-600 text-white">
            <div className="flex items-center gap-1.5">
              <div className="h-2 w-2 rounded-full bg-white"></div>
              Active
            </div>
          </Badge>
        )
      case "sold out":
        return (
          <Badge className="bg-red-500 hover:bg-red-600 text-white">
            <div className="flex items-center gap-1.5">
              <div className="h-2 w-2 rounded-full bg-white"></div>
              Sold Out
            </div>
          </Badge>
        )
      case "almost sold":
        return (
          <Badge className="bg-amber-500 hover:bg-amber-600 text-white">
            <div className="flex items-center gap-1.5">
              <div className="h-2 w-2 rounded-full bg-white"></div>
              Almost Sold
            </div>
          </Badge>
        )
      case "new":
        return (
          <Badge className="bg-blue-500 hover:bg-blue-600 text-white">
            <div className="flex items-center gap-1.5">
              <div className="h-2 w-2 rounded-full bg-white"></div>
              New
            </div>
          </Badge>
        )
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  // Render grid view
  const renderGridView = () => {
    if (isError) {
      return (
        <Alert variant="destructive" className="my-4">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>Failed to load site data. Please try again later.</AlertDescription>
        </Alert>
      )
    }

    if (isLoading) {
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array(8)
            .fill(0)
            .map((_, i) => (
              <Card key={i} className="overflow-hidden">
                <Skeleton className="aspect-[389/522] w-full" />
                <CardContent className="p-6">
                  <Skeleton className="h-6 w-3/4 mb-3" />
                  <Skeleton className="h-4 w-1/2 mb-4" />
                  <Skeleton className="h-2 w-full mb-4" />
                  <div className="grid grid-cols-3 gap-3">
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-16 w-full" />
                  </div>
                </CardContent>
                <CardFooter className="border-t p-6 flex justify-between">
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-9 w-24" />
                </CardFooter>
              </Card>
            ))}
        </div>
      )
    }

    if (filteredAndSortedSites.length === 0) {
      return (
        <div className="text-center py-16 bg-background rounded-lg border-2 border-dashed">
          <Building2 className="h-16 w-16 mx-auto text-muted-foreground opacity-50 mb-4" />
          <h3 className="text-xl font-semibold mb-2">No sites found</h3>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">
            {searchQuery || statusFilter !== "all" || teamFilter !== "all" || availabilityFilter !== "all"
              ? "Try adjusting your filters or search query to find what you're looking for."
              : "Add your first site to get started with site management."}
          </p>
          <Link href="/property-management/new">
            <Button size="lg">
              <Plus className="mr-2 h-5 w-5" />
              Add Your First Site
            </Button>
          </Link>
        </div>
      )
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredAndSortedSites.map((site: any) => (
          <Card
            key={site.id}
            className="overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1 cursor-pointer group"
            onClick={() => handleSiteSelect(site)}
          >
            <div className="relative aspect-[389/522] w-full bg-muted overflow-hidden">
              {site.imageUrl ? (
                <Image
                  src={site.imageUrl || "/placeholder.svg"}
                  alt={site.name}
                  fill
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-muted to-muted/50">
                  <Building2 className="h-16 w-16 text-muted-foreground/30" />
                </div>
              )}
              <div className="absolute top-4 right-4">{getStatusBadge(site.status)}</div>
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <h3 className="text-xl font-bold text-white mb-2 line-clamp-1">{site.name}</h3>
                <p className="text-sm text-white/90 flex items-center gap-2 mb-3">
                  <MapPin className="h-4 w-4 flex-shrink-0" />
                  <span className="line-clamp-1">{site.city || site.address}</span>
                </p>
                {(site.priceRange?.min || site.minPrice) && (
                  <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-full px-3 py-1">
                    <TrendingUp className="h-4 w-4 text-white" />
                    <span className="text-sm font-semibold text-white">
                      From {formatPrice(site.priceRange?.min || site.minPrice || 0)}
                    </span>
                  </div>
                )}
              </div>
            </div>
            <CardContent className="p-6">
              <div className="mb-5">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-muted-foreground">Availability</span>
                  <span className="text-lg font-bold text-primary">
                    {site.totalLots ? Math.round((site.availableLots / site.totalLots) * 100) : 0}%
                  </span>
                </div>
                <div className="h-2.5 w-full bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-primary to-primary/80 rounded-full transition-all duration-500"
                    style={{
                      width: `${site.totalLots ? Math.round((site.availableLots / site.totalLots) * 100) : 0}%`,
                    }}
                  ></div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-green-50 rounded-lg p-3 text-center">
                  <p className="text-xs text-green-600 font-medium mb-1">Available</p>
                  <p className="font-bold text-lg text-green-700">{site.availableLots || 0}</p>
                </div>
                <div className="bg-amber-50 rounded-lg p-3 text-center">
                  <p className="text-xs text-amber-600 font-medium mb-1">Reserved</p>
                  <p className="font-bold text-lg text-amber-700">{site.reservedLots || 0}</p>
                </div>
                <div className="bg-red-50 rounded-lg p-3 text-center">
                  <p className="text-xs text-red-600 font-medium mb-1">Sold</p>
                  <p className="font-bold text-lg text-red-700">{site.soldLots || 0}</p>
                </div>
              </div>
            </CardContent>
            <CardFooter className="border-t bg-muted/30 p-6 flex justify-between items-center">
              <div className="text-xs text-muted-foreground flex items-center gap-2">
                {site.team && (
                  <>
                    <div className="h-2 w-2 rounded-full bg-primary"></div>
                    <span>Team: {site.team}</span>
                  </>
                )}
              </div>
              <Link href={`/sites/${site.id}`} onClick={(e) => e.stopPropagation()}>
                <Button size="sm" className="gap-2">
                  <Eye className="h-4 w-4" />
                  View Details
                </Button>
              </Link>
            </CardFooter>
          </Card>
        ))}
      </div>
    )
  }

  // Render the filter sheet for mobile
  const renderFilterSheet = () => {
    return (
      <Sheet open={showFilters} onOpenChange={setShowFilters}>
        <SheetContent side="right" className="sm:max-w-md">
          <SheetHeader>
            <SheetTitle className="flex items-center justify-between">
              <span>Filters & Sort</span>
              <Button variant="ghost" size="sm" onClick={resetFilters}>
                Reset All
              </Button>
            </SheetTitle>
          </SheetHeader>
          <Separator className="my-4" />
          <div className="h-[calc(100vh-10rem)] overflow-auto pr-4">
            <div className="space-y-6 pr-1">
              <div className="space-y-3">
                <h3 className="text-sm font-semibold">Status</h3>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="sold out">Sold Out</SelectItem>
                    <SelectItem value="almost sold">Almost Sold</SelectItem>
                    <SelectItem value="new">New</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-semibold">Assigned Team</h3>
                <Select value={teamFilter} onValueChange={setTeamFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select team" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Teams</SelectItem>
                    {teams &&
                      teams.map((team: Team) => (
                        <SelectItem key={team._id} value={team.name}>
                          {team.name}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-semibold">Availability</h3>
                <Select value={availabilityFilter} onValueChange={setAvailabilityFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select availability" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Availability</SelectItem>
                    <SelectItem value="high">High (70%+)</SelectItem>
                    <SelectItem value="medium">Medium (40-70%)</SelectItem>
                    <SelectItem value="low">Low (0-40%)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-semibold">City</h3>
                <Select value={cityFilter} onValueChange={setCityFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select city" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Cities</SelectItem>
                    {/* Add dynamic city options here based on available cities */}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold">Price Range</h3>
                  <span className="text-xs text-muted-foreground font-medium">
                    {formatPrice(priceRange[0])} - {formatPrice(priceRange[1])}
                  </span>
                </div>
                <Slider
                  min={priceRangeBounds.min}
                  max={priceRangeBounds.max}
                  step={(priceRangeBounds.max - priceRangeBounds.min) / 100}
                  value={priceRange}
                  onValueChange={(value) => setPriceRange(value as [number, number])}
                  className="py-4"
                />
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-semibold">Sort By</h3>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant={sortBy === "name" ? "default" : "outline"}
                    size="sm"
                    onClick={() => handleSort("name")}
                    className="justify-start px-3"
                  >
                    Name {sortBy === "name" && (sortDirection === "asc" ? "↑" : "↓")}
                  </Button>
                  <Button
                    variant={sortBy === "price" ? "default" : "outline"}
                    size="sm"
                    onClick={() => handleSort("price")}
                    className="justify-start px-3"
                  >
                    Price {sortBy === "price" && (sortDirection === "asc" ? "↑" : "↓")}
                  </Button>
                  <Button
                    variant={sortBy === "status" ? "default" : "outline"}
                    size="sm"
                    onClick={() => handleSort("status")}
                    className="justify-start px-3"
                  >
                    Status {sortBy === "status" && (sortDirection === "asc" ? "↑" : "↓")}
                  </Button>
                  <Button
                    variant={sortBy === "availability" ? "default" : "outline"}
                    size="sm"
                    onClick={() => handleSort("availability")}
                    className="justify-start px-3"
                  >
                    Avail. {sortBy === "availability" && (sortDirection === "asc" ? "↑" : "↓")}
                  </Button>
                </div>
              </div>
            </div>
          </div>
          <SheetFooter className="pt-4 sm:justify-start">
            <Button onClick={() => setShowFilters(false)} className="w-full">
              Apply Filters
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    )
  }

  // Render site detail dialog for mobile
  const renderSiteDetailDialog = () => {
    if (!selectedSite) return null

    return (
      <Dialog open={siteDetailOpen} onOpenChange={setSiteDetailOpen}>
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl">{selectedSite.name}</DialogTitle>
            <DialogDescription className="flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              {selectedSite.city || selectedSite.address}
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4">
            <div className="relative h-56 w-full bg-muted rounded-lg overflow-hidden mb-6">
              {selectedSite.imageUrl ? (
                <Image
                  src={selectedSite.imageUrl || "/placeholder.svg"}
                  alt={selectedSite.name}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-muted to-muted/50">
                  <Building2 className="h-16 w-16 text-muted-foreground/30" />
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
              <div className="absolute top-4 right-4">{getStatusBadge(selectedSite.status)}</div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-muted/50 rounded-lg p-4">
                <p className="text-sm text-muted-foreground mb-1">Price Range</p>
                <p className="font-semibold">
                  {formatPrice(selectedSite.priceRange?.min || selectedSite.minPrice || 0)} -
                  {formatPrice(selectedSite.priceRange?.max || selectedSite.maxPrice || 0)}
                </p>
              </div>
              {selectedSite.totalLots && (
                <div className="bg-muted/50 rounded-lg p-4">
                  <p className="text-sm text-muted-foreground mb-1">Availability</p>
                  <p className="font-semibold">
                    {selectedSite.availableLots || 0}/{selectedSite.totalLots} lots
                  </p>
                </div>
              )}
              <div className="bg-muted/50 rounded-lg p-4">
                <p className="text-sm text-muted-foreground mb-1">Size</p>
                <p className="font-semibold">
                  {selectedSite.size ? `${selectedSite.size.toLocaleString()} sqft` : "N/A"}
                </p>
              </div>
              <div className="bg-muted/50 rounded-lg p-4">
                <p className="text-sm text-muted-foreground mb-1">Team</p>
                <p className="font-semibold">{selectedSite.team || "Unassigned"}</p>
              </div>
            </div>

            <div className="mb-6">
              <p className="text-sm text-muted-foreground mb-2">Description</p>
              <p className="leading-relaxed">{selectedSite.description || "No description available for this site."}</p>
            </div>

            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setSiteDetailOpen(false)}>
                Close
              </Button>
              <RoleGuard requiredPermission={[
                        { module: "main_navigation", submodule: "Sites (All)", action: "view" }
                      ]}
                    >
              <Link href={`/sites/${selectedSite.id}`}>
                <Button className="gap-2">
                  <Eye className="h-4 w-4" />
                  View Full Details
                </Button>
              </Link>
              </RoleGuard>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    )
  }

  // Wrap the entire component with AuthProvider to ensure useAuth works
  return (
    <AuthProvider>
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
          <div className="flex h-16 items-center justify-between px-4 md:px-6">
            <div className="flex items-center gap-2 md:gap-4">
              <div className="flex items-center">
                <MobileNav />
              </div>
              {/* <div className="flex items-center gap-2">
                <Building2 className="h-6 w-6 text-primary" />
                <h1 className="text-xl font-bold">Sites</h1>
              </div> */}
            </div>
            <div className="flex items-center gap-2 md:gap-4">
              {/* Enhanced search */}
              <div className="relative w-full max-w-[200px] md:max-w-[280px] lg:max-w-[360px]">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search sites, cities, addresses..."
                  className="w-full pl-10 pr-12 h-10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                {searchQuery && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute right-0 top-0 h-10 w-10"
                    onClick={() => setSearchQuery("")}
                  >
                    <X className="h-4 w-4" />
                    <span className="sr-only">Clear search</span>
                  </Button>
                )}
              </div>

              <Button variant="outline" size="icon" onClick={() => setShowFilters(true)} className="relative">
                <SlidersHorizontal className="h-4 w-4" />
                {(statusFilter !== "all" ||
                  teamFilter !== "all" ||
                  availabilityFilter !== "all" ||
                  cityFilter !== "all" ||
                  priceRange[0] !== priceRangeBounds.min ||
                  priceRange[1] !== priceRangeBounds.max) && (
                  <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-primary" />
                )}
                <span className="sr-only">Filters</span>
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon">
                    <ArrowUpDown className="h-4 w-4" />
                    <span className="sr-only">Sort</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => handleSort("name")}>
                    Name {sortBy === "name" && (sortDirection === "asc" ? "↑" : "↓")}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleSort("price")}>
                    Price {sortBy === "price" && (sortDirection === "asc" ? "↑" : "↓")}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleSort("status")}>
                    Status {sortBy === "status" && (sortDirection === "asc" ? "↑" : "↓")}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleSort("availability")}>
                    Availability {sortBy === "availability" && (sortDirection === "asc" ? "↑" : "↓")}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => setSortDirection("asc")}>Ascending</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setSortDirection("desc")}>Descending</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {/* View toggle */}
              <UserNav />
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          <div className="container py-6 md:py-8">
            <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h2 className="text-3xl md:text-4xl font-bold tracking-tight">Sites</h2>
                <p className="text-muted-foreground text-lg">Discover and manage your land development sites</p>
              </div>
            </div>

            {/* Active filters display */}
            {(statusFilter !== "all" ||
              teamFilter !== "all" ||
              availabilityFilter !== "all" ||
              cityFilter !== "all" ||
              priceRange[0] !== priceRangeBounds.min ||
              priceRange[1] !== priceRangeBounds.max) && (
              <div className="flex flex-wrap items-center gap-2 mb-6 p-4 bg-muted/50 rounded-lg border">
                <span className="text-sm font-semibold mr-2">Active filters:</span>

                {statusFilter !== "all" && (
                  <Badge variant="secondary" className="flex items-center gap-1.5 pl-3 pr-2">
                    Status: {statusFilter}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-4 w-4 p-0 hover:bg-transparent"
                      onClick={() => setStatusFilter("all")}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </Badge>
                )}

                {teamFilter !== "all" && (
                  <Badge variant="secondary" className="flex items-center gap-1.5 pl-3 pr-2">
                    Team: {teamFilter}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-4 w-4 p-0 hover:bg-transparent"
                      onClick={() => setTeamFilter("all")}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </Badge>
                )}

                {availabilityFilter !== "all" && (
                  <Badge variant="secondary" className="flex items-center gap-1.5 pl-3 pr-2">
                    Availability: {availabilityFilter}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-4 w-4 p-0 hover:bg-transparent"
                      onClick={() => setAvailabilityFilter("all")}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </Badge>
                )}

                {cityFilter !== "all" && (
                  <Badge variant="secondary" className="flex items-center gap-1.5 pl-3 pr-2">
                    City: {cityFilter}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-4 w-4 p-0 hover:bg-transparent"
                      onClick={() => setCityFilter("all")}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </Badge>
                )}

                {(priceRange[0] !== priceRangeBounds.min || priceRange[1] !== priceRangeBounds.max) && (
                  <Badge variant="secondary" className="flex items-center gap-1.5 pl-3 pr-2">
                    Price: {formatPrice(priceRange[0])} - {formatPrice(priceRange[1])}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-4 w-4 p-0 hover:bg-transparent"
                      onClick={() => setPriceRange([priceRangeBounds.min, priceRangeBounds.max])}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </Badge>
                )}

                <Button variant="ghost" size="sm" className="ml-auto text-sm h-8" onClick={resetFilters}>
                  Reset All
                </Button>
              </div>
            )}

            {/* Main content area - conditional based on view mode */}
            {renderGridView()}

            {/* Results count */}
            <div className="mt-6 text-center">
              <p className="text-muted-foreground">
                Showing <span className="font-semibold text-foreground">{filteredAndSortedSites.length}</span> of{" "}
                <span className="font-semibold text-foreground">{sites?.length || 0}</span> sites
              </p>
            </div>
          </div>
        </main>
      </div>

      {/* Mobile filters sheet */}
      {renderFilterSheet()}

      {/* Mobile site detail dialog */}
      {renderSiteDetailDialog()}
    </AuthProvider>
  )
}
