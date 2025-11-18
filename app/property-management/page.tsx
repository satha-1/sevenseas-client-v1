"use client"

import type React from "react"

import { useState, useTransition, useCallback, useMemo } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  Building2,
  Search,
  Plus,
  ArrowUpDown,
  MapPin,
  Eye,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2,
  Filter,
  TrendingUp,
  TrendingDown,
  BarChart3,
  PieChart,
  X,
  ZoomIn,
} from "lucide-react"
import { useMediaQuery } from "@/hooks/use-media-query"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { ProtectedRoute } from "@/components/protected-route"
import { UserNav } from "@/components/user-nav"
import { MobileNav } from "@/components/mobile-nav"
import { MainNav } from "@/components/main-nav"
import { toast } from "react-hot-toast"
import { AuthProvider } from "@/contexts/auth-context"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Skeleton } from "@/components/ui/skeleton"
import { useSites } from "@/hooks/use-sites"
import type { Site, SiteStatus } from "@/types/Site"
import { RoleGuard } from "@/components/role-guard"

export default function PropertyManagementPage() {
  const router = useRouter()
  
  const { sites, isLoading, isError, error, createSite, updateSite, deleteSite, getSiteById, refresh, clear, mutate } =
    useSites({
      refreshInterval: 60000,
      prefetch: true,
    })
  const [isPending, startTransition] = useTransition()

  // UI state
  const [searchQuery, setSearchQuery] = useState("")
  const [sortConfig, setSortConfig] = useState<{ key: keyof Site; direction: "ascending" | "descending" } | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [propertyToDelete, setPropertyToDelete] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState<string | null>(null)
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [propertyToEdit, setPropertyToEdit] = useState<Site | null>(null)
  const [editFormData, setEditFormData] = useState<{
    name: string
    address: string
    description: string
    manager: string
    status: SiteStatus
  }>({
    name: "",
    address: "",
    description: "",
    manager: "",
    status: "active",
  })
  const [isDeleting, setIsDeleting] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [imageDialogOpen, setImageDialogOpen] = useState(false)
  const [selectedImage, setSelectedImage] = useState<string | null>(null)

  const isDesktop = useMediaQuery("(min-width: 768px)")
  const isMobile = !isDesktop

  // Memoized filtered properties to avoid recalculation on every render
  const filteredProperties = useMemo(() => {
    return sites.filter((site) => {
      const searchLower = searchQuery.toLowerCase()

      const matchesSearch =
        searchQuery === "" ||
        site.name.toLowerCase().includes(searchLower) ||
        (site.address && site.address.toLowerCase().includes(searchLower)) ||
        site.description.toLowerCase().includes(searchLower) ||
        (site.manager && site.manager.toLowerCase().includes(searchLower))

      const matchesStatus = statusFilter ? site.status === statusFilter : true

      return matchesSearch && matchesStatus
    })
  }, [sites, searchQuery, statusFilter])

  // Memoized sorted properties to avoid recalculation on every render
  const sortedProperties = useMemo(() => {
    if (!sortConfig) return filteredProperties

    return [...filteredProperties].sort((a, b) => {
      const aValue = a[sortConfig.key]
      const bValue = b[sortConfig.key]

      if (typeof aValue === "string" && typeof bValue === "string") {
        return sortConfig.direction === "ascending" ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue)
      }

      if (typeof aValue === "number" && typeof bValue === "number") {
        return sortConfig.direction === "ascending" ? aValue - bValue : bValue - aValue
      }

      return 0
    })
  }, [filteredProperties, sortConfig])

  // Analytics calculations
  const analytics = useMemo(() => {
    const totalProperties = sites.length
    const totalLots = sites.reduce((sum, site) => sum + site.totalLots, 0)
    const availableLots = sites.reduce((sum, site) => sum + site.availableLots, 0)
    const reservedLots = sites.reduce((sum, site) => sum + (site.reservedLots || 0), 0)
    const soldLots = totalLots - availableLots - reservedLots
    const averageAvailability = totalProperties > 0 ? Math.round((availableLots / totalLots) * 100) : 0

    const statusCounts = sites.reduce(
      (acc, site) => {
        acc[site.status] = (acc[site.status] || 0) + 1
        return acc
      },
      {} as Record<string, number>,
    )

    const totalRevenue = sites.reduce((sum, site) => {
      if (site.priceRange) {
        const soldLotsForSite = site.totalLots - site.availableLots - (site.reservedLots || 0)
        return sum + soldLotsForSite * site.priceRange.min
      }
      return sum
    }, 0)

    return {
      totalProperties,
      totalLots,
      availableLots,
      reservedLots,
      soldLots,
      averageAvailability,
      statusCounts,
      totalRevenue,
      occupancyRate: totalLots > 0 ? Math.round(((soldLots + reservedLots) / totalLots) * 100) : 0,
    }
  }, [sites])

  // Request sort - memoized callback
  const requestSort = useCallback((key: keyof Site) => {
    setSortConfig((prevConfig) => {
      if (prevConfig?.key === key) {
        return {
          key,
          direction: prevConfig.direction === "ascending" ? "descending" : "ascending",
        }
      }
      return { key, direction: "ascending" }
    })
  }, [])

  // Get status badge color
  const getStatusColor = useCallback((status: string) => {
    switch (status) {
      case "new":
        return "bg-blue-500 hover:bg-blue-600"
      case "active":
        return "bg-green-500 hover:bg-green-600"
      case "almost-sold":
        return "bg-amber-500 hover:bg-amber-600"
      case "sold-out":
        return "bg-red-500 hover:bg-red-600"
      default:
        return "bg-gray-500 hover:bg-gray-600"
    }
  }, [])

  // Get status icon - memoized
  const getStatusIcon = useCallback((status: string) => {
    switch (status) {
      case "new":
        return <AlertCircle className="h-4 w-4 text-blue-500" />
      case "active":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "almost-sold":
        return <AlertCircle className="h-4 w-4 text-amber-500" />
      case "sold-out":
        return <XCircle className="h-4 w-4 text-red-500" />
      default:
        return <AlertCircle className="h-4 w-4 text-gray-500" />
    }
  }, [])

  // Format status for display - memoized
  const formatStatus = useCallback((status: string) => {
    return status
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ")
  }, [])

  // Format date - memoized
  const formatDate = useCallback((dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }, [])

  // Calculate availability percentage - memoized
  const calculateAvailability = useCallback((property: Site) => {
    return Math.round((property.availableLots / property.totalLots) * 100) || 0
  }, [])

  // Handle image click
  const handleImageClick = useCallback((imageUrl: string) => {
    setSelectedImage(imageUrl)
    setImageDialogOpen(true)
  }, [])

  // Handle delete confirmation
  const confirmDelete = useCallback((propertyId: string) => {
    setPropertyToDelete(propertyId)
    setDeleteDialogOpen(true)
  }, [])

  const handleDelete = useCallback(async () => {
    if (!propertyToDelete) return

    setIsDeleting(true)

    try {
      // Delete the property with optimistic update
      await deleteSite(propertyToDelete)

      // Close the dialog
      setDeleteDialogOpen(false)

      // Show success toast
      toast.success("Property has been deleted successfully.", { id: "delete-property" })
    } catch (error) {
      toast.error("Failed to delete property. Please try again.", { id: "delete-property" })
    } finally {
      setIsDeleting(false)
      setPropertyToDelete(null)
    }
  }, [propertyToDelete, deleteSite, toast])

  // Open edit dialog
  const openEditDialog = useCallback((site: Site) => {
    setPropertyToEdit(site)
    setEditFormData({
      name: site.name,
      address: site.address || "",
      description: site.description || "",
      manager: site.manager || "",
      status: ["new", "active", "almost-sold", "sold-out"].includes(site.status)
        ? (site.status as "new" | "active" | "almost-sold" | "sold-out")
        : "active",
    })
    setEditDialogOpen(true)
  }, [])

  // Handle edit form input change - memoized
  const handleEditInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      const { name, value } = e.target
      setEditFormData((prev) => ({ ...prev, [name]: value }))
    },
    [],
  )

  // Save edited property
  const handleSaveEdit = useCallback(async () => {
    if (!propertyToEdit) return

    // Validate form
    if (!editFormData.name || !editFormData.address) {
      toast.error("Please fill in all required fields.", { id: "edit-property" })
      return
    }

    setIsSaving(true)

    try {
      // Update the property with optimistic update
      await updateSite(propertyToEdit.id, editFormData)

      // Close the dialog
      setEditDialogOpen(false)

      // Show success toast
      toast.success("Property has been updated successfully.", { id: "edit-property" })
    } catch (error) {
      toast.error("Failed to update property. Please try again.", { id: "edit-property" })
    } finally {
      setIsSaving(false)
      setPropertyToEdit(null)
    }
  }, [propertyToEdit, editFormData, updateSite, toast])

  // Handle search with debounce
  const handleSearchChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setSearchQuery(value)
  }, [])

  // Render loading state
  if (isLoading) {
    return (
      <AuthProvider>
        <ProtectedRoute>
          <div className="flex h-screen overflow-hidden">
            <MainNav />
            <div className="flex flex-1 flex-col overflow-hidden">
              <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
                <div className="flex h-16 items-center justify-between px-4 md:px-6">
                  <div className="flex items-center gap-2 md:gap-4">
                    <div className="flex items-center">
                      <MobileNav />
                      <Link href="/" className="mr-2">
                        <Button variant="ghost" size="icon" className="hidden md:flex">
                          <ArrowLeft className="h-5 w-5" />
                        </Button>
                      </Link>
                    </div>
                    <div className="flex items-center gap-2">
                      <Building2 className="h-6 w-6 text-primary" />
                      <h1 className="text-xl font-bold">Property Management</h1>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 md:gap-4">
                    <Skeleton className="h-9 w-[180px] md:w-[240px]" />
                    <Skeleton className="h-9 w-9" />
                  </div>
                </div>
              </header>
              <main className="flex-1 overflow-y-auto">
                <div className="container py-6 md:py-8">
                  <Skeleton className="h-32 w-full mb-6" />
                  <Skeleton className="h-96 w-full" />
                </div>
              </main>
            </div>
          </div>
        </ProtectedRoute>
      </AuthProvider>
    )
  }

  // Render error state
  if (error) {
    return (
      <AuthProvider>
        <ProtectedRoute>
          <div className="flex h-screen overflow-hidden">
            <MainNav />
            <div className="flex flex-1 flex-col overflow-hidden">
              <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
                <div className="flex h-16 items-center justify-between px-4 md:px-6">
                  <div className="flex items-center gap-2 md:gap-4">
                    <div className="flex items-center">
                      <MobileNav />
                      <Link href="/" className="mr-2">
                        <Button variant="ghost" size="icon" className="hidden md:flex">
                          <ArrowLeft className="h-5 w-5" />
                        </Button>
                      </Link>
                    </div>
                    <div className="flex items-center gap-2">
                      <Building2 className="h-6 w-6 text-primary" />
                      <h1 className="text-xl font-bold">Property Management</h1>
                    </div>
                  </div>
                  <UserNav />
                </div>
              </header>
              <main className="flex-1 overflow-y-auto">
                <div className="container max-w-md mx-auto py-12 px-4">
                  <div className="text-center mb-8">
                    <div className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-destructive/10 mb-4">
                      <AlertCircle className="h-10 w-10 text-destructive" />
                    </div>
                    <h2 className="text-2xl font-bold mb-2">Unable to Load Properties</h2>
                    <p className="text-muted-foreground mb-8">
                      We encountered an error while trying to load the properties. Please try again.
                    </p>
                    <Button onClick={() => refresh()} className="w-full">
                      Retry Loading Properties
                    </Button>
                  </div>
                </div>
              </main>
            </div>
          </div>
        </ProtectedRoute>
      </AuthProvider>
    )
  }

  return (
    <AuthProvider>
      <ProtectedRoute>
        <div className="flex h-screen overflow-hidden">
          {/* Main Content */}
          <div className="flex flex-1 flex-col overflow-hidden">
            {/* Header - Unchanged as requested */}
            <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
              <div className="flex h-16 items-center justify-between px-4 md:px-6">
                <div className="flex items-center gap-2 md:gap-4">
                  <div className="flex items-center">
                    <MobileNav />
                  </div>
                  {/* <div className="flex items-center gap-2">
                    <Building2 className="h-6 w-6 text-primary" />
                    <h1 className="text-xl font-bold">Property Management</h1>
                  </div> */}
                </div>
                <div className="flex items-center gap-2 md:gap-4">
                  <div className="relative w-full max-w-[180px] md:max-w-[240px]">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="search"
                      placeholder="Search by name, address..."
                      className="w-full pl-8"
                      value={searchQuery}
                      onChange={handleSearchChange}
                    />
                  </div>
                  <Link href="/property-management/new">
                    <Button size="sm" className="hidden md:flex">
                      <Plus className="mr-2 h-4 w-4" />
                      Add Property
                    </Button>
                  </Link>
                  <UserNav />
                </div>
              </div>
            </header>

            {/* Main Content Area */}
            <main className="flex-1 overflow-y-auto">
              <div className="container py-6 md:py-8">
                {/* Analytics Dashboard */}
                <div className="mb-8">
                  <div className="mb-6">
                    <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Property Analytics</h2>
                    <p className="text-muted-foreground">Overview of your property portfolio performance</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                    <Card>
                      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Properties</CardTitle>
                        <Building2 className="h-4 w-4 text-muted-foreground" />
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">{analytics.totalProperties}</div>
                        <p className="text-xs text-muted-foreground">Active portfolio size</p>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Lots</CardTitle>
                        <BarChart3 className="h-4 w-4 text-muted-foreground" />
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">{analytics.totalLots.toLocaleString()}</div>
                        <p className="text-xs text-muted-foreground">
                          {analytics.availableLots} available • {analytics.soldLots} sold
                        </p>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Occupancy Rate</CardTitle>
                        <PieChart className="h-4 w-4 text-muted-foreground" />
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">{analytics.occupancyRate}%</div>
                        <p className="text-xs text-muted-foreground flex items-center">
                          {analytics.occupancyRate > 70 ? (
                            <>
                              <TrendingUp className="h-3 w-3 text-green-500 mr-1" />
                              High occupancy
                            </>
                          ) : (
                            <>
                              <TrendingDown className="h-3 w-3 text-amber-500 mr-1" />
                              Room for growth
                            </>
                          )}
                        </p>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Est. Revenue</CardTitle>
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">LKR {(analytics.totalRevenue / 1000000).toFixed(1)}M</div>
                        <p className="text-xs text-muted-foreground">From sold lots</p>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Status Distribution */}
                  <Card className="mb-6">
                    <CardHeader>
                      <CardTitle className="text-lg">Property Status Distribution</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {Object.entries(analytics.statusCounts).map(([status, count]) => (
                          <div key={status} className="flex items-center gap-3 p-3 rounded-lg bg-muted/30">
                            {getStatusIcon(status)}
                            <div>
                              <div className="font-semibold">{count}</div>
                              <div className="text-sm text-muted-foreground">{formatStatus(status)}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Properties Table Section */}
                <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Properties</h2>
                    <p className="text-muted-foreground">Detailed view of all properties</p>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="sm">
                          <Filter className="h-4 w-4 mr-2" />
                          {statusFilter ? formatStatus(statusFilter) : "All Properties"}
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-[180px]">
                        <DropdownMenuItem
                          onClick={() => setStatusFilter(null)}
                          className={!statusFilter ? "bg-muted" : ""}
                        >
                          All Properties
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => setStatusFilter("active")}
                          className={statusFilter === "active" ? "bg-muted" : ""}
                        >
                          <CheckCircle className="mr-2 h-4 w-4 text-green-500" />
                          Active
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => setStatusFilter("new")}
                          className={statusFilter === "new" ? "bg-muted" : ""}
                        >
                          <AlertCircle className="mr-2 h-4 w-4 text-blue-500" />
                          New
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => setStatusFilter("almost-sold")}
                          className={statusFilter === "almost-sold" ? "bg-muted" : ""}
                        >
                          <AlertCircle className="mr-2 h-4 w-4 text-amber-500" />
                          Almost Sold
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => setStatusFilter("sold-out")}
                          className={statusFilter === "sold-out" ? "bg-muted" : ""}
                        >
                          <XCircle className="mr-2 h-4 w-4 text-red-500" />
                          Sold Out
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>

                    <Link href="/property-management/new">
                      <Button size="sm" className="md:hidden">
                        <Plus className="h-4 w-4" />
                      </Button>
                    </Link>
                  </div>
                </div>

                {sortedProperties.length === 0 ? (
                  <div className="text-center py-8 bg-background rounded-md border">
                    <Building2 className="mx-auto h-12 w-12 text-muted-foreground opacity-50" />
                    <h3 className="mt-4 text-lg font-medium">No properties found</h3>
                    <p className="text-sm text-muted-foreground mt-2">
                      {searchQuery || statusFilter
                        ? "Try adjusting your search or filters to find what you're looking for."
                        : "Add your first property to get started with property management."}
                    </p>
                    <Link href="/property-management/new">
                      <Button className="mt-4">
                        <Plus className="mr-2 h-4 w-4" />
                        Add Property
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <Card className="overflow-hidden">
                    <div className="rounded-md overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="w-[280px]">
                              <Button
                                variant="ghost"
                                className="p-0 font-medium hover:text-foreground flex items-center gap-1"
                                onClick={() => requestSort("name")}
                              >
                                Property
                                {sortConfig?.key === "name" && (
                                  <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground" />
                                )}
                              </Button>
                            </TableHead>
                            <TableHead>Location</TableHead>
                            <TableHead>
                              <Button
                                variant="ghost"
                                className="p-0 font-medium hover:text-foreground flex items-center gap-1"
                                onClick={() => requestSort("status")}
                              >
                                Status
                                {sortConfig?.key === "status" && (
                                  <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground" />
                                )}
                              </Button>
                            </TableHead>
                            <TableHead className="text-right">Lots Overview</TableHead>
                            <TableHead className="text-right">Availability</TableHead>
                            <TableHead className="text-right">Revenue</TableHead>
                            <TableHead className="text-right">
                              <Button
                                variant="ghost"
                                className="px-2 py-1 font-medium hover:text-foreground inline-flex items-center gap-1"
                                onClick={() => requestSort("updatedAt")}
                              >
                                Last Updated
                                {sortConfig?.key === "updatedAt" && (
                                  <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground" />
                                )}
                              </Button>
                            </TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {sortedProperties.map((property) => (
                            <TableRow key={property.id}>
                              <TableCell>
                                <div className="flex items-center gap-3">
                                  <div
                                    className="h-12 w-12 rounded-md bg-cover bg-center cursor-pointer hover:opacity-80 transition-opacity relative group"
                                    style={{
                                      backgroundImage: `url(${property.imageUrl || "/diverse-property-showcase.png"})`,
                                    }}
                                    onClick={() =>
                                      handleImageClick(property.imageUrl || "/diverse-property-showcase.png")
                                    }
                                  >
                                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors rounded-md flex items-center justify-center">
                                      <ZoomIn className="h-4 w-4 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                                    </div>
                                  </div>
                                  <div>
                                    <div className="font-medium">{property.name}</div>
                                    <div className="text-xs text-muted-foreground">
                                      Manager: {property.manager || "Not assigned"}
                                    </div>
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center gap-1.5">
                                  <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                                  <span className="text-sm">{property.city || "No address provided"}</span>
                                </div>
                              </TableCell>
                              <TableCell>
                                <Badge variant="outline">
                                  {getStatusIcon(property.status)}
                                  <span className="ml-1">{formatStatus(property.status)}</span>
                                </Badge>
                              </TableCell>
                              <TableCell className="text-right">
                                <div className="space-y-1">
                                  <div className="text-sm font-medium">{property.totalLots} total</div>
                                  <div className="flex justify-end gap-2 text-xs">
                                    <span className="text-green-600">{property.availableLots} avail</span>
                                    <span className="text-amber-600">{property.reservedLots || 0} res</span>
                                    <span className="text-red-600">
                                      {property.totalLots - (property.availableLots + (property.reservedLots ?? 0))} sold
                                    </span>
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell className="text-right">
                                <div className="flex items-center justify-end gap-2">
                                  <div className="w-10 text-right font-medium">{calculateAvailability(property)}%</div>
                                  <div className="w-16">
                                    <div className="h-2 w-full bg-muted rounded-md overflow-hidden">
                                      <div
                                        className="h-full bg-primary rounded-md"
                                        style={{ width: `${calculateAvailability(property)}%` }}
                                      ></div>
                                    </div>
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell className="text-right">
                                <div className="text-sm font-medium">
                                  {property.priceRange ? (
                                    <>
                                      LKR{" "}
                                      {(
                                        ((property.totalLots - property.availableLots - (property.reservedLots || 0)) *
                                          property.priceRange.min) /
                                        1000000
                                      ).toFixed(1)}
                                      M<div className="text-xs text-muted-foreground">Est. from sold lots</div>
                                    </>
                                  ) : (
                                    <span className="text-muted-foreground">N/A</span>
                                  )}
                                </div>
                              </TableCell>
                              <TableCell className="text-right">{formatDate(property.updatedAt)}</TableCell>
                              <TableCell className="text-right">
                                <div className="flex justify-end gap-1">
                                <RoleGuard requiredPermission={[
                    { module: "main_navigation", submodule: "Property Management", action: "view" }
                  ]}
                >
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8"
                                    onClick={() => router.push(`/property-management/${property.id}`)}
                                  >
                                    <Eye className="h-4 w-4" />
                                    <span className="sr-only">View</span>
                                  </Button>
                                  </RoleGuard>
                                  {/* <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8"
                                    onClick={() => openEditDialog(property)}
                                  >
                                    <Edit className="h-4 w-4" />
                                    <span className="sr-only">Edit</span>
                                  </Button> */}
                                  <RoleGuard requiredPermission={[
                    { module: "main_navigation", submodule: "Payments", action: "delete" }
                  ]}
                >
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 text-destructive"
                                    onClick={() => confirmDelete(property.id)}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                    <span className="sr-only">Delete</span>
                                  </Button>
                                  </RoleGuard>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </Card>
                )}
              </div>
            </main>
          </div>
        </div>

        {/* Image enlargement dialog */}
        <Dialog open={imageDialogOpen} onOpenChange={setImageDialogOpen}>
          <DialogContent className="max-w-4xl w-full p-0">
            <div className="relative">
              <Button
                variant="ghost"
                size="icon"
                className="absolute top-2 right-2 z-10 bg-black/50 hover:bg-black/70 text-white"
                onClick={() => setImageDialogOpen(false)}
              >
                <X className="h-4 w-4" />
              </Button>
              {selectedImage && (
                <img
                  src={selectedImage || "/placeholder.svg"}
                  alt="Property image"
                  className="w-full h-auto max-h-[80vh] object-contain rounded-lg"
                />
              )}
            </div>
          </DialogContent>
        </Dialog>

        {/* Delete confirmation dialog */}
        <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-destructive" />
                Confirm Deletion
              </DialogTitle>
              <DialogDescription>
                Are you sure you want to delete this property? This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDeleteDialogOpen(false)} disabled={isDeleting}>
                Cancel
              </Button>
              <Button variant="destructive" onClick={handleDelete} disabled={isDeleting}>
                {isDeleting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  "Delete Property"
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Edit property dialog */}
        <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Edit Property</DialogTitle>
              <DialogDescription>Make changes to the property details. Click save when you're done.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-sm font-medium">
                  Name
                </Label>
                <Input
                  id="name"
                  name="name"
                  value={editFormData.name}
                  onChange={handleEditInputChange}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="address" className="text-sm font-medium">
                  Address
                </Label>
                <Input
                  id="address"
                  name="address"
                  value={editFormData.address}
                  onChange={handleEditInputChange}
                  className="col-span-3"
                  placeholder="Enter full property address"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="manager" className="text-sm font-medium">
                  Manager
                </Label>
                <Input
                  id="manager"
                  name="manager"
                  value={editFormData.manager}
                  onChange={handleEditInputChange}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="status" className="text-sm font-medium">
                  Status
                </Label>
                <select
                  id="status"
                  name="status"
                  value={editFormData.status}
                  onChange={handleEditInputChange}
                  className="col-span-3 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value="new">New</option>
                  <option value="active">Active</option>
                  <option value="almost-sold">Almost Sold</option>
                  <option value="sold-out">Sold Out</option>
                </select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="description" className="text-sm font-medium">
                  Description
                </Label>
                <Textarea
                  id="description"
                  name="description"
                  value={editFormData.description}
                  onChange={handleEditInputChange}
                  className="col-span-3"
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditDialogOpen(false)} disabled={isSaving}>
                Cancel
              </Button>
              <Button onClick={handleSaveEdit} disabled={isSaving}>
                {isSaving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save changes"
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </ProtectedRoute>
    </AuthProvider>
  )
}
