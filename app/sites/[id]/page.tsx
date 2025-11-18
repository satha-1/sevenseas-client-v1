"use client"

import { useParams } from "next/navigation"
import { ArrowLeft, Building2, Calendar, MapPin, Users, Copy } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { useState, useEffect } from "react"
import { useSite } from "@/hooks/use-sites"
import { useSiteLots } from "@/hooks/use-lots"
import { MobileNav } from "@/components/mobile-nav"
import { UserNav } from "@/components/user-nav"
import { toast } from "react-hot-toast"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { SiteDetail } from "@/components/site-detail"
import { SiteMap } from "@/components/site-map"
import { AgreementForm } from "@/components/agreement-form"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import type { Lot } from "@/types/Lot"
import type { Site } from "@/types/Site"
import { RoleGuard } from "@/components/role-guard"

// Type definitions
interface PriceRange {
  min: number
  max: number
}

interface SiteLocation {
  type: string
  coordinates: [number, number]
}

// Helper functions
function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "LKR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}

// Status Badge Component
function StatusBadge({ status }: { status: Site["status"] }) {
  const statusConfig: Record<string, { className: string; label: string }> = {
    new: { className: "bg-blue-100 text-blue-800", label: "New" },
    active: { className: "bg-green-100 text-green-800", label: "Active" },
    inactive: { className: "bg-gray-100 text-gray-800", label: "Inactive" },
    "almost-sold": { className: "bg-amber-100 text-amber-800", label: "Almost Sold Out" },
    "sold-out": { className: "bg-red-100 text-red-800", label: "Sold Out" },
  }

  const config = statusConfig[status] || { className: "bg-gray-100 text-gray-800", label: status }

  return <Badge className={config.className}>{config.label}</Badge>
}

// Lot Status Badge Component
function LotStatusBadge({ status }: { status: Lot["status"] }) {
  const statusConfig = {
    Available: { className: "bg-green-100 text-green-800", label: "Available" },
    Sold: { className: "bg-red-100 text-red-800", label: "Sold" },
    Reserved: { className: "bg-amber-100 text-amber-800", label: "Reserved" },
    reserved: { className: "bg-amber-100 text-amber-800", label: "Reserved" }, // lowercase variant
  }

  // Fallback for undefined or unexpected status values
  const config = statusConfig[status] || { className: "bg-gray-100 text-gray-800", label: status || "Unknown" }

  return <Badge className={config.className}>{config.label}</Badge>
}

// Amenities List Component
function AmenitiesList({ amenities }: { amenities: string[] }) {
  return (
    <div className="flex flex-wrap gap-1 mt-1">
      {amenities.slice(0, 4).map((amenity, index) => (
        <Badge key={index} variant="outline" className="bg-muted">
          {amenity}
        </Badge>
      ))}
      {amenities.length > 4 && (
        <Badge variant="outline" className="bg-muted">
          +{amenities.length - 4} more
        </Badge>
      )}
    </div>
  )
}

// Loading State Component
function LoadingState() {
  return (
    <div className="container mx-auto p-6 animate-pulse">
      <div className="h-8 w-48 bg-muted rounded mb-4"></div>
      <div className="h-64 bg-muted rounded-lg mb-6"></div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="h-32 bg-muted rounded-lg"></div>
        <div className="h-32 bg-muted rounded-lg"></div>
        <div className="h-32 bg-muted rounded-lg"></div>
      </div>
    </div>
  )
}

// Error State Component
function ErrorState({ error }: { error: Error }) {
  return (
    <div className="container mx-auto p-6">
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <Building2 className="h-16 w-16 text-muted-foreground mb-4" />
        <h2 className="text-2xl font-bold mb-2">Error Loading Site</h2>
        <p className="text-muted-foreground mb-6">{error.message || "There was a problem loading the site data."}</p>
        <Button asChild>
          <Link href="/sites">Return to Sites</Link>
        </Button>
      </div>
    </div>
  )
}

// Not Found State Component
function NotFoundState() {
  return (
    <div className="container mx-auto p-6">
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <Building2 className="h-16 w-16 text-muted-foreground mb-4" />
        <h2 className="text-2xl font-bold mb-2">Site Not Found</h2>
        <p className="text-muted-foreground mb-6">The site you're looking for doesn't exist or has been removed.</p>
        <Button asChild>
          <Link href="/sites">Return to Sites</Link>
        </Button>
      </div>
    </div>
  )
}

// Header Component
function Header({ site }: { site: Site }) {
  return (
    <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
      <div className="flex h-16 items-center justify-between px-4 md:px-6">
        <div className="flex items-center gap-2 md:gap-4">
          <div className="flex items-center">
            <MobileNav />
            <Button variant="ghost" size="icon" asChild className="mr-2">
              <Link href="/sites">
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <Link href="/" className="mr-2">
              <Building2 className="h-6 w-6 text-primary" />
            </Link>
          </div>
          <div className="hidden md:flex">
            <h1 className="text-xl font-bold">{site.name}</h1>
          </div>
        </div>
        <div className="flex items-center gap-2 md:gap-4">
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline" className="bg-primary/10">
              <MapPin className="h-3 w-3 mr-1" />
              {site.address}
            </Badge>
            <Badge variant="outline" className="bg-primary/10">
              <Calendar className="h-3 w-3 mr-1" />
              Created {new Date(site.createdAt).toLocaleDateString()}
            </Badge>
            {site.manager && (
              <Badge variant="outline" className="bg-primary/10">
                <Users className="h-3 w-3 mr-1" />
                Manager: {site.manager}
              </Badge>
            )}
          </div>
          <UserNav />
        </div>
      </div>
    </header>
  )
}

// Site Overview Component
function SiteOverview({ site }: { site: Site }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
      {/* Site image and basic info */}
      <Card className="lg:col-span-2">
        <div className="relative h-64 w-full overflow-hidden rounded-t-lg">
          {site.imageUrl ? (
            <Image
              src={site.imageUrl || "/placeholder.svg"}
              alt={site.name}
              fill
              className="object-cover"
              onError={(e) => {
                const target = e.target as HTMLImageElement
                target.src = "/placeholder.svg"
              }}
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-muted">
              <Building2 className="h-12 w-12 text-muted-foreground/50" />
            </div>
          )}
        </div>
        <CardContent className="p-4">
          <h2 className="text-xl font-bold mb-2">{site.name}</h2>
          <p className="text-muted-foreground mb-4">{site.description}</p>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Total Lots</p>
              <p className="font-bold">{site.totalLots}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Available</p>
              <p className="font-bold text-green-600">{site.availableLots}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Reserved</p>
              <p className="font-bold text-amber-600">{site.reservedLots}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Sold</p>
              <p className="font-bold text-red-600">
                {site.totalLots - (site.availableLots + (site.reservedLots ?? 0))}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Site information */}
      <Card>
        <CardContent className="p-4">
          <h3 className="font-medium mb-4">Site Information</h3>

          <div className="space-y-3">
            <div>
              <p className="text-sm text-muted-foreground">Address</p>
              <p className="font-medium">{site.address}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Area</p>
              <p className="font-medium">{site.size.toLocaleString()} perch</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Price Range</p>
              <p className="font-medium">
                {formatCurrency(site.priceRange.min)} - {formatCurrency(site.priceRange.max)}
              </p>
            </div>
            <Separator />
            <div>
              <p className="text-sm text-muted-foreground">Status</p>
              <StatusBadge status={site.status} />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Amenities</p>
              <AmenitiesList amenities={site.amenities} />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

// Lot List Component
function LotList({
  lots,
  selectedLots,
  onLotSelect,
}: {
  lots: Lot[]
  selectedLots: Lot[]
  onLotSelect: (lot: Lot) => void
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {lots.map((lot) => {
        const isSelected = selectedLots.some((selectedLot) => selectedLot.id === lot.id)
        const isSelectable = lot.status === "Available"

        return (
          <Card
            key={lot.id}
            className={`transition-all ${
              isSelectable ? "cursor-pointer hover:shadow-md" : "cursor-not-allowed opacity-60"
            } ${isSelected && isSelectable ? "ring-2 ring-primary" : ""}`}
            onClick={isSelectable ? () => onLotSelect(lot) : undefined}
          >
            <CardContent className="p-4">
              <h4 className="font-medium"> {lot.lotNumber.startsWith("Lot") ? lot.lotNumber : `Lot ${lot.lotNumber}`}</h4>
              <div className="grid grid-cols-2 gap-2 mt-2">
                <div>
                  <p className="text-sm text-muted-foreground">Size</p>
                  <p>{lot.size} perch</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Price per perch</p>
                  <p>{formatCurrency(lot.listingPrice)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <LotStatusBadge status={lot.status} />
                </div>
              </div>
              {isSelected && (
                <div className="mt-2 text-sm text-primary flex items-center">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="mr-1"
                  >
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                  Selected
                </div>
              )}
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}

// Site Tabs Component
function SiteTabs({
  site,
  lots,
  selectedLots,
  onLotSelect,
  onProceedToAgreement,
}: {
  site: Site
  lots: Lot[]
  selectedLots: Lot[]
  onLotSelect: (lot: Lot) => void
  onProceedToAgreement: () => void
}) {
  const availableLotsCount = lots.filter((l) => l.status === "Available").length

  return (
    <Tabs defaultValue="lots" className="w-full">
      <TabsList className="mb-4">
        <TabsTrigger value="lots">All Lots</TabsTrigger>
        {/* <TabsTrigger value="details">Site Details</TabsTrigger>
        <TabsTrigger value="map">Site Location</TabsTrigger> */}
      </TabsList>

      <TabsContent value="details" className="space-y-4">
        <Card>
          <CardContent className="p-0">
            <SiteDetail site={site} />
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="lots" className="space-y-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="text-lg font-medium">
                  All Lots ({lots.length})
                  {selectedLots.length > 0 && (
                    <span className="ml-2 text-primary">({selectedLots.length} selected)</span>
                  )}
                </h3>
                <p className="text-sm text-muted-foreground">{availableLotsCount} lot(s) available for selection.</p>
              </div>
              {selectedLots.length > 0 && <Button onClick={onProceedToAgreement}>Proceed to Quotation</Button>}
            </div>
            {lots.length > 0 ? (
              <LotList lots={lots} selectedLots={selectedLots} onLotSelect={onLotSelect} />
            ) : (
              <div className="flex h-32 items-center justify-center">
                <p className="text-muted-foreground">No lots found for this site.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="map" className="space-y-4">
        <Card>
          <CardContent className="p-4">
            <h3 className="text-lg font-medium mb-4">Site Location</h3>
            <div className="h-[400px] border rounded-md overflow-hidden">
              <SiteMap sites={[site]} selectedSite={site.id} onSiteSelect={() => {}} searchQuery="" />
            </div>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  )
}

// Main Page Component
export default function SiteDetailsPage() {
  const params = useParams()
  const siteId = params.id as string

  const { site, isLoading: siteLoading, isError: siteError, mutate: siteMutate } = useSite(siteId)
  const { lots, isLoading: lotsLoading, isError: lotsError, error: lotsErrorObj } = useSiteLots(siteId)

  const [selectedLots, setSelectedLots] = useState<Lot[]>([])
  const [selectedLotsDetails, setSelectedLotsDetails] = useState<any[]>([])
  const [isAgreementModalOpen, setIsAgreementModalOpen] = useState<boolean>(false)
  const [createdAgreement, setCreatedAgreement] = useState<any | null>(null)
  const [isCreatedDialogOpen, setIsCreatedDialogOpen] = useState<boolean>(false)
  
  const handleCopyAgreementId = async (id?: string) => {
    if (!id) return
    try {
      if (navigator && typeof navigator.clipboard?.writeText === "function") {
        await navigator.clipboard.writeText(id)
      } else {
        // fallback
        const ta = document.createElement("textarea")
        ta.value = id
        document.body.appendChild(ta)
        ta.select()
        document.execCommand("copy")
        document.body.removeChild(ta)
      }
      toast.success("Agreement ID copied to clipboard")
    } catch (e) {
      console.error("Copy failed", e)
      toast.error("Failed to copy ID")
    }
  }

  

  useEffect(() => {
    if (!siteLoading && !siteError) {
      // console.log("Site data:", site)
      // console.log("Lots data:", lots)
    }
  }, [siteLoading, siteError, site, lots])

  // Reset selected lots when the siteId changes only.
  // Avoid including `lots` here because it may be a new array reference
  // on every fetch/re-render which can cause an infinite update loop.
  useEffect(() => {
    setSelectedLots([])
  }, [siteId])

  const handleLotSelect = (lot: Lot) => {
    if (lot.status === "Sold" || lot.status === "Reserved") {
      return
    }

    setSelectedLots((prev) => {
      if (prev.some((l) => l.id === lot.id)) {
        return prev.filter((l) => l.id !== lot.id)
      }
      return [...prev, lot]
    })
  }

  const handleProceedToAgreement = () => {
    if (selectedLots.length > 0 && site) {
      console.log("Proceeding with lots:", selectedLots)
      console.log("site:", site)
      console.log("Site teamId:", site.teamId, "manager:", site.manager)
      // Check if site has a team assigned
      if (!site.teamId || site.teamId === 'default-team-id' || site.manager === 'N/A' || !site.manager) {
        console.log("Site team or manager not assigned:", site.teamId, site.manager)
        toast.error("Cannot create a Quotation. The site does not have a team or manager assigned.")
        return
      }

      const details = selectedLots.map((lot) => ({
        id: lot.id,
        lotNumber: lot.lotNumber,
        listingPrice: lot.listingPrice * lot.size,
        size: lot.size,
        status: lot.status,
      }))
      setSelectedLotsDetails(details)
      setIsAgreementModalOpen(true)
    }
  }

  const handleAgreementSubmit = (agreementData: any) => {
    // agreementData is expected to be the created agreement (server response)
    setIsAgreementModalOpen(false)
    setSelectedLots([])

    if (agreementData) {
      setCreatedAgreement(agreementData)
      setIsCreatedDialogOpen(true)
      toast.success("Agreement created")
    } else {
      toast.success("Agreement created")
    }
  }

  // Combine loading states
  const isLoading = siteLoading || lotsLoading

  if (isLoading) {
    return <LoadingState />
  }

  if (siteError || lotsError) {
    return <ErrorState error={lotsErrorObj || new Error("Failed to load site data")} />
  }

  if (!site) {
    console.error("Site not found for ID:", siteId)
    return <NotFoundState />
  }

  const lotsData = Array.isArray(lots) ? lots : []

  const safeSite = {
    ...site,
    name: site.name || "Unnamed Site",
    description: site.description || "No description available",
    totalLots: site.totalLots || 0,
    availableLots: site.availableLots || 0,
    teamId: site.teamId || "default-team-id",
    reservedLots: site.reservedLots || 0,
    address: site.address || "No address available",
    size: site.size || 0,
    priceRange: site.priceRange || { min: 0, max: 0 },
    status: site.status || "new",
    amenities: site.amenities || [],
    // createdBy: ,
    createdAt: site.createdAt || new Date().toISOString(),
    id: site.id || siteId,
  }

  return (
    <RoleGuard
  requiredPermission={[
    { module: "main_navigation", submodule: "Sites (All)", action: "index" },
    { module: "main_navigation", submodule: "Sites (Assigned)", action: "index" },
  ]}
>
      <div className="flex h-screen overflow-hidden">
        <div className="flex flex-1 flex-col overflow-hidden">
          <Header site={safeSite} />
          <div className="flex-1 overflow-auto">
            <div className="container mx-auto p-4">
              <SiteOverview site={safeSite} />
              <SiteTabs
                site={safeSite}
                lots={lotsData}
                selectedLots={selectedLots}
                onLotSelect={handleLotSelect}
                onProceedToAgreement={handleProceedToAgreement}
              />
            </div>
          </div>

          {/* Agreement Form Modal */}
          <Dialog open={isAgreementModalOpen} onOpenChange={setIsAgreementModalOpen}>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-6 w-[95vw]">
              <DialogHeader>
                <DialogTitle>Create New Quotation</DialogTitle>
                <DialogDescription>Create a new Quotation for the selected lots in {safeSite.name}</DialogDescription>
              </DialogHeader>
              <AgreementForm
               
                selectedLots={selectedLotsDetails}
                siteId={safeSite.id}
                teamId={safeSite.teamId}
                projectName={safeSite.name}
                onClose={() => setIsAgreementModalOpen(false)}
                onSubmit={handleAgreementSubmit}
              />
            </DialogContent>
          </Dialog>

          {/* Created Agreement Dialog — shows details of the newly created agreement */}
          <Dialog open={isCreatedDialogOpen} onOpenChange={setIsCreatedDialogOpen}>
            <DialogContent className="max-w-2xl w-[95vw]">
              <DialogHeader>
                <DialogTitle>Agreement Created</DialogTitle>
                <DialogDescription>The agreement has been created successfully. See details below.</DialogDescription>
              </DialogHeader>

              {createdAgreement ? (
                <div className="space-y-4 py-2">
                  <div className="grid grid-cols-1 gap-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Agreement ID</span>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{createdAgreement.id || createdAgreement._id}</span>
                        <Button size="sm" variant="outline" onClick={() => handleCopyAgreementId(createdAgreement.id || createdAgreement._id)}>
                          <Copy className="h-4 w-4 mr-1" /> Copy
                        </Button>
                      </div>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Status</span>
                      <span className="font-medium">{createdAgreement.status}</span>
                    </div>
                   
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Total</span>
                      <span className="font-medium">LKR {createdAgreement.totalPayment ?? createdAgreement.totalPayment}</span>
                    </div>
                  </div>

                  

                  <div className="flex gap-2 justify-end">
                    <Button variant="outline" onClick={() => setIsCreatedDialogOpen(false)}>Close</Button>
                   
                  </div>
                </div>
              ) : (
                <div className="py-4">No agreement data available.</div>
              )}
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </RoleGuard>
  )
}
