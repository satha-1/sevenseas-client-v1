"use client"
import { useRouter } from "next/navigation"
import { use, useMemo, useCallback } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowLeft, Edit, MapPin, Calendar, Ruler, CheckCircle, FileText, AlertCircle, LandPlot } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Separator } from "@/components/ui/separator"
import { RoleGuard } from "@/components/role-guard"
import { UserNav } from "@/components/user-nav"
import { MobileNav } from "@/components/mobile-nav"
import { Skeleton } from "@/components/ui/skeleton"
import { useSite } from "@/hooks/use-sites"
import { useSiteLots } from "@/hooks/use-lots"
import LotsSection from "@/components/lot-table"

export default function SiteDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const { id } = use(params)

  // Optimized SWR hooks with configuration
  const { site, isLoading: isSiteLoading, isError: isSiteError, error: siteError, refresh: refreshSite } = useSite(id)

  const {
    lots,
    isLoading: isLotsLoading,
    isError: isLotsError,
    error: lotsError,
    refresh: refreshLots,
  } = useSiteLots(id)

  // Memoized utility functions to prevent unnecessary recalculations
  // Format date
  const formatDate = useCallback((dateString?: string) => {
    if (!dateString) return "N/A"
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }, [])

  // Format price
  const formatPrice = useCallback((price?: number) => {
    if (price === undefined || price === null) return "N/A"
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "LKR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price)
  }, [])

  // Memoized calculations for statistics to avoid recalculating on every render
  const statistics = useMemo(() => {
    if (!lots)
      return {
        reservedLots: 0,
        availableLots: 0,
        soldLots: 0,
        availablePercentage: 0,
        totalValue: 0,
        averagePrice: 0,
      }

    const availableLots = lots.filter((lot: any) => lot.status === "Available").length || 0
    const soldLots = lots.filter((lot: any) => lot.status === "Sold").length || 0
    const reservedLots = lots.filter((lot: any) => lot.status === "Reserved").length || 0
    const availablePercentage = Math.round((availableLots / (lots.length || 1)) * 100) || 0
    const totalValue = lots.reduce((sum: number, lot: any) => sum + (lot.listingPrice || 0), 0) || 0
    const averagePrice = lots.length
      ? totalValue / lots.length
      : site?.priceRange?.min !== undefined && site?.priceRange?.max !== undefined
        ? (site.priceRange.min + site.priceRange.max) / 2
        : 0

    return {
      reservedLots,
      availableLots,
      soldLots,
      availablePercentage,
      totalValue,
      averagePrice,
    }
  }, [lots, site?.priceRange])

  // Combined loading state
  const isLoading = isSiteLoading || isLotsLoading
  // Combined error state
  const isError = isSiteError || isLotsError
  const error = siteError || lotsError

  // Render loading state
  if (isLoading && !site) {
    // Only show loading if we don't have any site data yet
    return (
      <RoleGuard requiredRole="super_admin">
        <div className="flex h-screen overflow-hidden">
          {/* <MainNav /> */}
          <div className="flex flex-1 flex-col overflow-hidden">
            <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
              <div className="flex h-16 items-center justify-between px-4 md:px-6">
                <div className="flex items-center gap-3">
                  <MobileNav />
                  <Button
                    variant="ghost"
                    size="icon"
                    className="mr-2"
                    disabled
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </Button>
                  <div>
                    <Skeleton className="h-6 w-40" />
                    <Skeleton className="h-4 w-56 mt-1" />
                  </div>
                </div>
                <Skeleton className="h-9 w-32" />
              </div>
            </header>
            <main className="flex-1 overflow-y-auto">
              <div className="container py-6 md:py-8">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6 mb-6 md:mb-8">
                  {[1, 2, 3].map((i) => (
                    <Card key={i} className="overflow-hidden">
                      <CardHeader className="pb-2">
                        <Skeleton className="h-5 w-32" />
                      </CardHeader>
                      <CardContent className="pt-4">
                        <Skeleton className="h-8 w-24 mb-2" />
                        <Skeleton className="h-2 w-full mb-2" />
                        <Skeleton className="h-4 w-32" />
                      </CardContent>
                    </Card>
                  ))}
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 mb-8">
                  <Card className="lg:col-span-2">
                    <CardHeader>
                      <Skeleton className="h-6 w-40" />
                    </CardHeader>
                    <CardContent className="space-y-6 p-6">
                      <Skeleton className="h-64 w-full rounded-lg" />
                      <div className="space-y-4">
                        <Skeleton className="h-6 w-40" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-3/4" />

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6 p-4 rounded-lg">
                          {[1, 2, 3, 4, 5].map((i) => (
                            <div key={i} className="space-y-2">
                              <Skeleton className="h-4 w-24" />
                              <Skeleton className="h-5 w-32" />
                            </div>
                          ))}
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <Skeleton className="h-6 w-48" />
                    </CardHeader>
                    <CardContent className="p-6">
                      <div className="space-y-6">
                        <div className="p-4 rounded-lg">
                          <Skeleton className="h-5 w-32 mb-3" />
                          <Separator className="my-3" />
                          <div className="space-y-4">
                            {[1, 2, 3].map((i) => (
                              <div key={i} className="space-y-2">
                                <Skeleton className="h-4 w-24" />
                                <Skeleton className="h-5 w-32" />
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="p-4 rounded-lg">
                          <Skeleton className="h-5 w-32 mb-3" />
                          <Separator className="my-3" />
                          <div className="space-y-4">
                            {[1, 2, 3].map((i) => (
                              <div key={i} className="space-y-2">
                                <Skeleton className="h-4 w-24" />
                                <Skeleton className="h-5 w-32" />
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <Card>
                  <CardHeader>
                    <Skeleton className="h-6 w-32" />
                  </CardHeader>
                  <CardContent className="p-6">
                    <Skeleton className="h-64 w-full rounded-lg" />
                  </CardContent>
                </Card>
              </div>
            </main>
          </div>
        </div>
      </RoleGuard>
    )
  }

  // Render error state
  if (isError) {
    return (
      <RoleGuard requiredRole="super_admin">
        <div className="flex h-screen overflow-hidden">
          {/* <MainNav /> */}
          <div className="flex flex-1 flex-col overflow-hidden">
            <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
              <div className="flex h-16 items-center justify-between px-4 md:px-6">
                <div className="flex items-center gap-3">
                  <MobileNav />
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => router.back()}
                    className="mr-2"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </Button>
                  <h2 className="text-xl font-semibold tracking-tight">Property Details</h2>
                </div>
                <UserNav />
              </div>
            </header>
            <main className="flex-1 overflow-y-auto">
              <div className="container max-w-md mx-auto py-12 px-4">
                <div className="text-center mb-8">
                  <div className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-red-100 mb-4">
                    <AlertCircle className="h-10 w-10 text-red-600" />
                  </div>
                  <h2 className="text-2xl font-bold mb-2">Unable to Load Property</h2>
                  <p className="text-muted-foreground">
                    We encountered an error while trying to load the property details. Please try again.
                  </p>
                </div>

                <div className="flex flex-col gap-3">
                  <Button
                    onClick={() => {
                      refreshSite()
                      refreshLots()
                    }}
                    className="w-full py-6 text-base font-medium"
                  >
                    Retry Loading Property
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => router.push("/property-management")}
                    className="w-full py-6 text-base font-medium"
                  >
                    Back to Properties
                  </Button>
                </div>
              </div>
            </main>
          </div>
        </div>
      </RoleGuard>
    )
  }

  if (!site || Object.keys(site).length === 0) {
    return (
      <RoleGuard requiredRole="super_admin">
        <div className="flex h-screen flex-col items-center justify-center p-4">
          <div className="text-center max-w-md">
            <div className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-muted mb-6">
              <FileText className="h-10 w-10 text-muted-foreground" />
            </div>
            <h2 className="text-2xl font-bold mb-2">No Property Data Found</h2>
            <p className="text-muted-foreground mb-6">
              The property you're looking for doesn't exist or has no data available.
            </p>
            <Button className="px-8 py-6 text-base font-medium" onClick={() => router.push("/property-management")}>
              Back to Property Management
            </Button>
          </div>
        </div>
      </RoleGuard>
    )
  }

  return (
    <RoleGuard requiredRole="super_admin">
      <div className="flex h-screen overflow-hidden">
        {/* Main Navigation */}
        {/* <MainNav /> */}

        {/* Main Content */}
        <div className="flex flex-1 flex-col overflow-hidden">
          {/* Header */}
          <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
            <div className="flex h-16 items-center justify-between px-4 md:px-6">
              <div className="flex items-center gap-3">
                <MobileNav />
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => router.back()}
                  className="mr-2"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span className="sr-only">Go back</span>
                </Button>
                <div>
                  <h2 className="text-xl font-semibold tracking-tight">{site.name || "Unnamed Property"}</h2>
                  <p className="text-muted-foreground flex items-center gap-1 text-sm">
                    <MapPin className="h-3 w-3" /> {site.city || "Address not specified"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Link href={`/property-management/${site.id}/edit`}>
                  <Button size="sm" variant="outline" className="gap-1.5 font-medium">
                    <Edit className="h-3.5 w-3.5" />
                    Edit Property
                  </Button>
                </Link>
                <UserNav />
              </div>
            </div>
          </header>

          {/* Main Content Area */}
          <main className="flex-1 overflow-y-auto">
            <div className="container py-6 md:py-8">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6 mb-6 md:mb-8">
                <Card className="overflow-hidden">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                      <FileText className="h-3.5 w-3.5 text-primary" />
                      Total Lots
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className="text-2xl font-bold">{site.totalLots || 0}</div>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full"
                          style={{ width: `${statistics.availablePercentage}%` }}
                        ></div>
                      </div>
                      <span className="text-xs text-muted-foreground whitespace-nowrap">
                        {statistics.availablePercentage}% available
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {statistics.availableLots} lots available out of {site.totalLots || 0}
                    </p>
                  </CardContent>
                </Card>

                <Card className="overflow-hidden">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                      <Ruler className="h-3.5 w-3.5 text-primary" />
                      Total Area
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className="text-2xl font-bold">
                      {site.size?.toLocaleString() || "N/A"} <span className="text-sm font-normal">perch</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Average{" "}
                      {site.size && site.totalLots ? Math.round(site.size / site.totalLots).toLocaleString() : "N/A"}{" "}
                      perch per lot
                    </p>
                  </CardContent>
                </Card>

                <Card className="overflow-hidden">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                      <Calendar className="h-3.5 w-3.5 text-primary" />
                      Price Range
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className="text-2xl font-bold">
                      {site.priceRange?.min !== undefined && site.priceRange?.max !== undefined
                        ? `${formatPrice(site.priceRange.min)} - ${formatPrice(site.priceRange.max)}`
                        : "Price information not available"}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {statistics.averagePrice > 0
                        ? `Average ${formatPrice(statistics.averagePrice)}`
                        : "Average price not available"}
                    </p>
                  </CardContent>
                </Card>
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 mb-8">
                <Card className="lg:col-span-2 overflow-hidden">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      {/* <FileText className="h-3.5 w-3.5 text-primary" /> */}
                      Property Details
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6 p-6">
                    <div className="aspect-video relative overflow-hidden rounded-lg shadow-md">
                      <Image
                        src={site.imageUrl || "/placeholder.svg"}
                        alt={site.name || "Property image"}
                        fill
                        className="object-cover transition-transform hover:scale-105 duration-700"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        priority // Prioritize loading this image
                      />
                    </div>

                    <div className="space-y-4">
                      <div>
                        <h3 className="text-lg font-medium mb-2">Description</h3>
                        <p className="text-muted-foreground leading-relaxed">
                          {site.description || "No description available"}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6 p-4 rounded-lg">
                        <div className="space-y-1">
                          <h4 className="text-sm font-medium text-muted-foreground">Project Location</h4>
                          <p className="flex items-center gap-2 font-medium">
                            <MapPin className="h-4 w-4 text-primary" />
                            {site.city}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <h4 className="text-sm font-medium text-muted-foreground">Created</h4>
                          <p className="flex items-center gap-2 font-medium">
                            <Calendar className="h-4 w-4 text-primary" />
                            {formatDate(site.createdAt)}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <h4 className="text-sm font-medium text-muted-foreground">Last Updated</h4>
                          <p className="flex items-center gap-2 font-medium">
                            <Calendar className="h-4 w-4 text-primary" />
                            {formatDate(site.updatedAt)}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <h4 className="text-sm font-medium text-muted-foreground">Total Size</h4>
                          <p className="flex items-center gap-2 font-medium">
                            <Ruler className="h-4 w-4 text-primary" />
                            {site.size?.toLocaleString() || "N/A"} perch
                          </p>
                        </div>
                        <div className="space-y-1 sm:col-span-2">
                          <h4 className="text-sm font-medium text-muted-foreground">Status</h4>
                          <Badge
                            variant={site.status === "active" ? "default" : "secondary"}
                            className="mt-1 capitalize px-3 py-1 font-medium"
                          >
                            {site.status || "Unknown"}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="overflow-hidden">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      {/* <FileText className="h-3.5 w-3.5 text-primary" /> */}
                      Legal & Survey Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6 p-6">
                    {/* Deed Information */}
                    <div className="p-4 rounded-lg">
                      <h3 className="text-md font-medium mb-3 flex items-center gap-2">
                        <FileText className="h-4 w-4 text-primary" />
                        Deed Information
                      </h3>
                      <Separator className="my-3" />
                      <div className="space-y-4">
                        <div className="space-y-1">
                          <h4 className="text-sm font-medium text-muted-foreground">Deed Number</h4>
                          <p className="font-medium">{site.deedNumber || "Not available"}</p>
                        </div>
                        <div className="space-y-1">
                          <h4 className="text-sm font-medium text-muted-foreground">Lawyer</h4>
                          <p className="font-medium">{site.lawyerName || "Not available"}</p>
                        </div>
                        <div className="space-y-1">
                          <h4 className="text-sm font-medium text-muted-foreground">Deed Date</h4>
                          <p className="font-medium">{formatDate(site.deedDate)}</p>
                        </div>
                      </div>
                    </div>

                    {/* Survey Information */}
                    <div className="p-4 rounded-lg">
                      <h3 className="text-md font-medium mb-3 flex items-center gap-2">
                        <Ruler className="h-4 w-4 text-primary" />
                        Survey Information
                      </h3>
                      <Separator className="my-3" />
                      <div className="space-y-4">
                        <div className="space-y-1">
                          <h4 className="text-sm font-medium text-muted-foreground">Plan Number</h4>
                          <p className="font-medium">{site.planNumber || "Not available"}</p>
                        </div>
                        <div className="space-y-1">
                          <h4 className="text-sm font-medium text-muted-foreground">Surveyor</h4>
                          <p className="font-medium">{site.surveyorName || "Not available"}</p>
                        </div>
                        <div className="space-y-1">
                          <h4 className="text-sm font-medium text-muted-foreground">Plan Date</h4>
                          <p className="font-medium">{formatDate(site.planDate)}</p>
                        </div>
                      </div>
                    </div>

                    {/* Land Information */}
                    <div className="p-4 rounded-lg">
                      <h3 className="text-md font-medium mb-3 flex items-center gap-2">
                        <LandPlot className="h-4 w-4 text-primary" />
                        Land Information
                      </h3>
                      <Separator className="my-3" />
                      <div className="space-y-4">
                        <div className="space-y-1">
                          <h4 className="text-sm font-medium text-muted-foreground">Land Extent</h4>
                          <p className="font-medium">
                            {site.landExtent ? `${site.landExtent} perch` : "Not available"}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <h4 className="text-sm font-medium text-muted-foreground">Non Saleable Area</h4>
                          <p className="font-medium">
                            {site.nonSaleable ? `${site.nonSaleable} perch` : "Not available"}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <h4 className="text-sm font-medium text-muted-foreground">Total Land Purchasing Value</h4>
                          <p className="font-medium">{formatPrice(site.totalLandPurchasingValue) || "Not available"}</p>
                        </div>
                        <div className="space-y-1">
                          <h4 className="text-sm font-medium text-muted-foreground">Ownership Percentage</h4>
                          <p className="font-medium">{site.ownership || "Not available"}%</p>
                        </div>
                        <div className="space-y-1">
                          <h4 className="text-sm font-medium text-muted-foreground">Average Sale Price Per Perch</h4>
                          <p className="font-medium">{formatPrice(site.avgSalePricePerPerch) || "Not available"}</p>
                        </div>
                        <div className="space-y-1">
                          <h4 className="text-sm font-medium text-muted-foreground">Discount Percentage</h4>
                          <p className="font-medium">{site.discountPercentage || "Not available"}%</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="lg:col-span-3 overflow-hidden">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      {/* <CheckCircle className="h-3.5 w-3.5 text-primary" /> */}
                      Amenities
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    {site.amenities?.length ? (
                      <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                        {site.amenities.map((amenity: string) => (
                          <div
                            key={amenity}
                            className="flex items-center gap-2 p-3 rounded-lg transition-colors hover:bg-muted/50"
                          >
                            <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                            <span className="text-sm font-medium">{amenity}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-muted-foreground p-4 rounded-lg text-center">
                        No amenities information available
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Lots Table */}
              <Card className="overflow-hidden">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-3.5 w-3.5 text-primary" />
                    Lots ({lots?.length || 0})
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">
                      <span className="font-medium">{statistics.availableLots} Available</span>
                    </Badge>
                    <Badge variant="outline">
                      <span className="font-medium">{statistics.soldLots} Sold</span>
                    </Badge>
                    <Badge variant="outline">
                      <span className="font-medium">{statistics.reservedLots} Reserved</span>
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  {isLotsLoading && !lots ? (
                    <div className="h-24 flex items-center justify-center">
                      <div className="text-center">
                        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary mb-4"></div>
                        <p className="text-muted-foreground">Loading lot data...</p>
                      </div>
                    </div>
                  ) : (
                    <LotsSection lots={lots}/>
                  )}
                </CardContent>
              </Card>
            </div>
          </main>
        </div>
      </div>
    </RoleGuard>
  )
}
