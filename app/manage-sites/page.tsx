"use client"

import { Suspense } from "react"
import Link from "next/link"
import { Building2, ChevronRight, RefreshCw, MapPin, TrendingUp } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useSites } from "@/hooks/use-sites"
import { UserNav } from "@/components/user-nav"
import { RoleGuard } from "@/components/role-guard"
import { Skeleton } from "@/components/ui/skeleton"

export default function ManageSitesPage() {
  return (
      <div className="flex flex-1 flex-col overflow-hidden bg-gradient-to-br from-background to-muted/20">
        <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="flex h-16 items-center justify-between px-4 md:px-6">
            <div className="flex items-center gap-2 md:gap-4">
              {/* <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
                  <Building2 className="h-4 w-4 text-primary" />
                </div>
                <span className="hidden font-semibold sm:inline-block">Site Management</span>
              </div> */}
            </div>
            <UserNav />
          </div>
        </header>

        <main className="flex-1 overflow-auto">
          <div className="container mx-auto px-4 py-8 md:px-6">
            <div className="mb-8 space-y-2">
              <h1 className="text-3xl font-bold tracking-tight">Site Management</h1>
              <p className="text-lg text-muted-foreground">
                Manage your land sites and team assignments. Click on a site to view and edit its details.
              </p>
            </div>

            <Suspense fallback={<SitesLoadingSkeleton />}>
              <SitesList />
            </Suspense>
          </div>
        </main>
      </div>
  )
}

function SitesList() {
  const { sites, isLoading, isError, error, mutate } = useSites()

  if (isError) {
    return (
      <div className="mx-auto max-w-md">
        <Card className="border-destructive/50 bg-destructive/5">
          <CardContent className="p-8 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
              <RefreshCw className="h-6 w-6 text-destructive" />
            </div>
            <h3 className="mb-2 text-lg font-semibold text-destructive">Error loading sites</h3>
            <p className="mb-4 text-sm text-muted-foreground">
              {error?.message || "An unexpected error occurred while fetching site data."}
            </p>
            <Button variant="outline" onClick={() => mutate()} className="gap-2">
              <RefreshCw className="h-4 w-4" />
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!isLoading && (!sites || sites.length === 0)) {
    return (
      <div className="mx-auto max-w-md">
        <Card className="border-dashed">
          <CardContent className="p-12 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
              <Building2 className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="mb-2 text-xl font-semibold">No sites found</h3>
            <p className="text-muted-foreground">
              There are no sites available to manage at this time. Sites will appear here once they are added to the
              system.
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {isLoading
        ? Array.from({ length: 8 }).map((_, index) => <SiteCardSkeleton key={index} />)
        : sites.map((site) => <SiteCard key={site.id} site={site} />)}
    </div>
  )
}

function SiteCard({ site }: { site: any }) {
  // Helper function to get status badge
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

  // Helper function to format price
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "LKR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price)
  }

  return (
    <Card className="group overflow-hidden transition-all duration-300 hover:shadow-lg hover:-translate-y-1 border-0 shadow-sm bg-card/50 backdrop-blur">
      <div className="relative">
        <div className="aspect-[4/3] w-full overflow-hidden">
          <img
            src={site.imageUrl || "/placeholder.svg?height=240&width=320&query=modern site landscape"}
            alt={site.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
            onError={(e) => {
              e.currentTarget.src = "/placeholder.svg?height=240&width=320"
            }}
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        <div className="absolute top-3 right-3">{site.status && getStatusBadge(site.status)}</div>
        {(site.priceRange?.min || site.minPrice) && (
          <div className="absolute bottom-3 left-3">
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-full px-3 py-1">
              <TrendingUp className="h-4 w-4 text-white" />
              <span className="text-sm font-semibold text-white">
                From {formatPrice(site.priceRange?.min || site.minPrice || 0)}
              </span>
            </div>
          </div>
        )}
      </div>

      <CardHeader className="pb-3">
        <div className="space-y-1">
          <h3 className="font-semibold leading-tight line-clamp-1" title={site.name}>
            {site.name}
          </h3>
          <p className="text-sm text-muted-foreground line-clamp-2 flex items-center gap-2">
            <MapPin className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
            <span>{site.city || site.address || "No location"}</span>
          </p>
        </div>
      </CardHeader>

      <CardContent className="space-y-4 pb-4">
        {site.totalLots && (
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-muted-foreground">Availability</span>
              <span className="text-sm font-bold">{Math.round((site.availableLots / site.totalLots) * 100)}%</span>
            </div>
            <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-all duration-500"
                style={{
                  width: `${Math.round((site.availableLots / site.totalLots) * 100)}%`,
                }}
              ></div>
            </div>
          </div>
        )}

        <div className="space-y-2 pt-2 border-t border-muted/50">
          <div className="flex items-center gap-2 text-sm">
            <div className={`h-2 w-2 rounded-full ${site.teamName ? "bg-primary" : "bg-muted-foreground/50"}`}></div>
            <span className="font-medium">Team:</span>
            <span className="text-muted-foreground truncate" title={site.teamName || "Unassigned"}>
              {site.teamName || "Unassigned"}
            </span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <div className="h-2 w-2 rounded-full bg-muted-foreground/50"></div>
            <span className="font-medium">Manager:</span>
            <span className="text-muted-foreground truncate" title={site.manager || "N/A"}>
              {site.manager || "N/A"}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="bg-green-50 rounded-lg p-2 text-center">
            <p className="text-xs text-green-600 font-medium mb-1">Available</p>
            <p className="font-bold text-green-700">{site.availableLots || 0}</p>
          </div>
          <div className="bg-amber-50 rounded-lg p-2 text-center">
            <p className="text-xs text-amber-600 font-medium mb-1">Reserved</p>
            <p className="font-bold text-amber-700">{site.reservedLots || 0}</p>
          </div>
          <div className="bg-red-50 rounded-lg p-2 text-center">
            <p className="text-xs text-red-600 font-medium mb-1">Sold</p>
            <p className="font-bold text-red-700">{site.soldLots || 0}</p>
          </div>
        </div>
      </CardContent>

      <CardFooter className="border-t bg-muted/30 p-0">
        <Link href={`/manage-sites/${site.id}`} className="w-full" prefetch={false}>
          <Button variant="ghost" className="w-full h-12 justify-between rounded-none hover:bg-primary/5 group/button">
            <span className="font-medium">Manage Assignment</span>
            <ChevronRight className="h-4 w-4 transition-transform group-hover/button:translate-x-1" />
          </Button>
        </Link>
      </CardFooter>
    </Card>
  )
}

function SiteCardSkeleton() {
  return (
    <Card className="overflow-hidden border-0 shadow-sm bg-card/50">
      <div className="aspect-[4/3] w-full">
        <Skeleton className="h-full w-full" />
      </div>

      <CardHeader className="pb-3">
        <div className="space-y-2">
          <Skeleton className="h-5 w-3/4" />
          <div className="flex items-center gap-2">
            <Skeleton className="h-4 w-4 rounded-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4 pb-4">
        <div className="space-y-2">
          <div className="flex justify-between">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-12" />
          </div>
          <Skeleton className="h-2 w-full" />
        </div>

        <div className="grid grid-cols-3 gap-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="rounded-lg p-2">
              <Skeleton className="h-4 w-full mb-1" />
              <Skeleton className="h-5 w-1/2 mx-auto" />
            </div>
          ))}
        </div>
      </CardContent>

      <CardFooter className="border-t bg-muted/30 p-0">
        <Skeleton className="h-12 w-full rounded-none" />
      </CardFooter>
    </Card>
  )
}

function SitesLoadingSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 8 }).map((_, index) => (
        <SiteCardSkeleton key={index} />
      ))}
    </div>
  )
}
