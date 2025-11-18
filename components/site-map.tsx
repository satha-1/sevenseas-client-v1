"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { MapPin, DollarSign } from "lucide-react"

interface SiteMapProps {
  selectedSite: any | null
  onSiteSelect: (site: any) => void
  searchQuery: string
  sites?: any[]
}

export function SiteMap({ selectedSite, onSiteSelect, searchQuery, sites = [] }: SiteMapProps) {
  const [filteredSites, setFilteredSites] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Format location for display
  const formatLocation = (location: any) => {
    if (typeof location === "string") return location
    if (location && typeof location === "object" && "lat" in location && "lng" in location) {
      return `${location.lat.toFixed(2)}, ${location.lng.toFixed(2)}`
    }
    return "Unknown location"
  }

  useEffect(() => {
    // If sites are provided directly, use them
    if (sites && sites.length > 0) {
      setFilteredSites(sites)
      setIsLoading(false)
      return
    }

    // Otherwise, this is a fallback to the old behavior
    // This should be removed once all components pass sites directly
    setIsLoading(true)
    import("@/lib/data").then(({ sites }) => {
      const filtered = sites.filter(
        (site) =>
          site.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          site.location.toLowerCase().includes(searchQuery.toLowerCase()),
      )
      setFilteredSites(filtered)
      setIsLoading(false)
    })
  }, [searchQuery, sites])

  return (
    <div className="h-full overflow-auto p-4 md:p-6">
      <h2 className="text-2xl font-bold tracking-tight mb-6">Available Sites</h2>
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array(6)
            .fill(0)
            .map((_, i) => (
              <Card key={i} className="overflow-hidden">
                <Skeleton className="h-48 w-full" />
                <CardContent className="p-4">
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/2 mb-2" />
                  <Skeleton className="h-4 w-1/4" />
                </CardContent>
              </Card>
            ))}
        </div>
      ) : filteredSites.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No sites found matching "{searchQuery}"</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredSites.map((site) => (
            <Card
              key={site.id}
              className={`overflow-hidden cursor-pointer transition-all hover:shadow-md ${
                selectedSite?.id === site.id ? "ring-2 ring-primary" : ""
              }`}
              onClick={() => onSiteSelect(site)}
            >
              <div className="relative h-48 w-full">
                <Image
                  src={site.image || "/placeholder.svg?height=192&width=384&query=coastal+property"}
                  alt={site.name}
                  fill
                  className="object-cover"
                />
                <div className="absolute top-2 right-2">
                  <Badge variant="secondary" className="bg-background/80 backdrop-blur-sm">
                    {site.lots?.length || 0} Lots
                  </Badge>
                </div>
              </div>
              <CardContent className="p-4">
                <h3 className="font-semibold text-lg mb-1">{site.name}</h3>
                <div className="flex items-center text-sm text-muted-foreground mb-2">
                  <MapPin className="h-3.5 w-3.5 mr-1" />
                  <span>{formatLocation(site.location)}</span>
                </div>
                <div className="flex items-center text-sm">
                  <DollarSign className="h-3.5 w-3.5 mr-1" />
                  <span>
                    {new Intl.NumberFormat("en-US", {
                      style: "currency",
                      currency: "USD",
                      minimumFractionDigits: 0,
                      maximumFractionDigits: 0,
                    }).format(site.priceRange?.min || site.minPrice || 0)}{" "}
                    -{" "}
                    {new Intl.NumberFormat("en-US", {
                      style: "currency",
                      currency: "USD",
                      minimumFractionDigits: 0,
                      maximumFractionDigits: 0,
                    }).format(site.priceRange?.max || site.maxPrice || 0)}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
