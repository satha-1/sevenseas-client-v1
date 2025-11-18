"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { ArrowLeft, Building2, Info, Users, CheckCircle2, XCircle, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { TooltipProvider } from "@/components/ui/tooltip"
import { UserNav } from "@/components/user-nav"
import { toast } from "react-hot-toast"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Skeleton } from "@/components/ui/skeleton"
import { useSite } from "@/hooks/use-sites"
import { useTeams } from "@/hooks/use-teams"
import type { Team } from "@/types/Team"

interface SelectedTeam {
  id: string
  name: string
  manager?: string
}

export default function ManageSiteTeamPage() {
  return (
    <div className="flex h-screen flex-col md:flex-row">
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="flex h-16 items-center justify-between px-4 md:px-6">
            <div className="flex items-center gap-2 md:gap-4">
              <Link href="/manage-sites">
                <Button variant="ghost" size="sm" className="gap-1">
                  <ArrowLeft className="h-4 w-4" />
                </Button>
              </Link>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold">Manage Site Team</h1>
              </div>
            </div>
            <UserNav />
          </div>
        </header>

        <main className="flex-1 overflow-auto p-4 md:p-6">
          <ManageSiteTeamContent />
        </main>
      </div>
    </div>
  )
}

function ManageSiteTeamContent() {
  const params = useParams()
  const router = useRouter()
  
  const siteId = params.id as string

  // Fetch site data using useSite hook
  const { site, isLoading: siteLoading, isError: siteError, updateSite } = useSite(siteId)
  const { teams, isLoading: teamsLoading, isError: teamsError, updateTeam } = useTeams()

  const [selectedTeam, setSelectedTeam] = useState<SelectedTeam | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Set initial selected team when site data loads
  useEffect(() => {
    if (site?.teamId && site?.teamName && teams) {
      const team = teams.find((t: Team) => t._id === site.teamId)
      if (team && team._id) {
        const manager = team.memberIds?.find((m: any) => m.role === "assistant_sales_manager")?._id
        setSelectedTeam({
          id: team._id,
          name: site.teamName,
          manager: manager,
        })
      }
    }
  }, [site?.teamId, site?.teamName, teams])

  // Get initials for avatar fallback
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .toUpperCase()
      .substring(0, 2)
  }

  // Check if team has valid composition (1 assistant sales manager and 2 sales executives)
  const hasValidComposition = (team: Team) => {
    const members = team.memberIds || []
    const assistantManagers = members.filter((m) => m.role === "assistant_sales_manager").length
    const salesExecutives = members.filter((m) => m.role === "sales_executive").length

    return assistantManagers === 1 && salesExecutives === 2
  }

  // Check if team is already assigned to this site
  const isTeamAssignedToSite = (team: Team) => {
    return team.assignedSiteIds?.includes(siteId) || false
  }

  const handleSubmit = async () => {
    if (!updateSite) return

    setIsSubmitting(true)

    try {
      await updateSite(siteId, {
        teamId: selectedTeam?.id || undefined,
        teamName: selectedTeam?.name || undefined,
      })

      if (selectedTeam?.id) {
        await updateTeam( selectedTeam.id, {
          assignedSiteIds: [siteId],
        })
      }

      toast.success("Team assignment updated successfully!")
    } catch (error) {
      toast.error("Failed to update team assignment. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  // Loading state
  if (siteLoading || teamsLoading) {
    return <LoadingSkeleton />
  }

  // Error state
  if (siteError || teamsError) {
    return (
      <Alert variant="destructive">
        <AlertDescription>Error loading data. Please try again later.</AlertDescription>
      </Alert>
    )
  }

  // Site not found
  if (!site) {
    return (
      <div className="flex flex-col items-center justify-center h-64 space-y-4">
        <p className="text-lg text-muted-foreground">Site not found</p>
        <Button variant="outline" onClick={() => router.push("/manage-sites")}>
          Back to Sites
        </Button>
      </div>
    )
  }

  return (
    <TooltipProvider>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">{site.name}</h2>
          <p className="text-muted-foreground">Assign a team to manage this site and its properties.</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-primary" />
                Site Details
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4">
                <div>
                  <h3 className="font-medium">Description</h3>
                  <p className="text-sm text-muted-foreground">{site.description}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h3 className="font-medium">Lots</h3>
                    <p className="text-sm text-muted-foreground">{site.totalLots || 0} lots</p>
                  </div>
                </div>
                {site.priceRange && (
                  <div>
                    <h3 className="font-medium">Price Range</h3>
                    <p className="text-sm text-muted-foreground">
                      {new Intl.NumberFormat("en-US", {
                        style: "currency",
                        currency: "LKR",
                        minimumFractionDigits: 0,
                      }).format(site.priceRange.min)}{" "}
                      -{" "}
                      {new Intl.NumberFormat("en-US", {
                        style: "currency",
                        currency: "LKR",
                        minimumFractionDigits: 0,
                      }).format(site.priceRange.max)}
                    </p>
                  </div>
                )}
                <div>
                  <h3 className="font-medium">Current Team Assignment</h3>
                  <p className="text-sm text-muted-foreground">{site.teamName || "No team currently assigned"}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                Team Assignment
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {!teams || teams.length === 0 ? (
                  <Alert className="bg-amber-50 text-amber-700 border-amber-200">
                    <Info className="h-4 w-4" />
                    <AlertDescription>
                      No teams are available. Please create a team in the Team Management section first.
                    </AlertDescription>
                  </Alert>
                ) : (
                  <RadioGroup
                    value={selectedTeam?.id || ""}
                    onValueChange={(value) => {
                      if (value === "") {
                        setSelectedTeam(null)
                      } else {
                        const team = teams?.find((t: Team) => t._id === value)
                        if (team && team._id) {
                          const manager = team.memberIds?.find((m: any) => m.role === "assistant_sales_manager")?._id

                          setSelectedTeam({
                            id: team._id,
                            name: team.name,
                            manager: manager,
                          })
                        }
                      }
                    }}
                  >
                    {teams
                      .map((team: Team) => {
                        if (!team._id) return null

                        return (
                          <div key={team._id} className="flex items-start space-x-2">
                            <RadioGroupItem value={team._id} id={team._id} className="mt-1" />
                            <div className="grid gap-1.5 w-full">
                              <div className="flex items-center justify-between">
                                <Label htmlFor={team._id} className="font-medium">
                                  {team.name}
                                </Label>
                                <div className="flex items-center gap-2">
                                  {hasValidComposition(team) ? (
                                    <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                                      <CheckCircle2 className="h-3 w-3 mr-1" />
                                      Valid
                                    </Badge>
                                  ) : (
                                    <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
                                      <XCircle className="h-3 w-3 mr-1" />
                                      Incomplete
                                    </Badge>
                                  )}
                                  {isTeamAssignedToSite(team) && (
                                    <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                                      Current
                                    </Badge>
                                  )}
                                </div>
                              </div>
                              <p className="text-sm text-muted-foreground">{team.description}</p>
                              {team.memberIds && team.memberIds.length > 0 && (
                                <div className="mt-1">
                                  <h4 className="text-xs font-medium uppercase text-muted-foreground">Team Members</h4>
                                  <div className="mt-1.5 space-y-2">
                                    {team.memberIds.map((member: any) => (
                                      <div key={member._id} className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                          <Avatar className="h-6 w-6">
                                            <AvatarImage
                                              src={member.avatar || "/placeholder.svg?height=24&width=24&query=avatar"}
                                            />
                                            <AvatarFallback>{getInitials(member.name)}</AvatarFallback>
                                          </Avatar>
                                          <span className="text-sm">{member.name}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                          <Badge variant="outline" className="text-xs font-normal">
                                            {member.role.replace("_", " ")}
                                          </Badge>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        )
                      })
                      .filter(Boolean)}
                    <div className="flex items-start space-x-2">
                      <RadioGroupItem value="" id="no-team" className="mt-1" />
                      <div className="grid gap-1.5">
                        <Label htmlFor="no-team" className="font-medium">
                          No Team Assignment
                        </Label>
                        <p className="text-sm text-muted-foreground">Remove team assignment from this site</p>
                      </div>
                    </div>
                  </RadioGroup>
                )}

                <Separator />

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Info className="h-4 w-4" />
                    <span>Team assignment affects site management permissions</span>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" asChild>
                      <Link href="/team-management">Manage Teams</Link>
                    </Button>
                    <Button onClick={handleSubmit} disabled={isSubmitting || !teams || teams.length === 0}>
                      {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      {isSubmitting ? "Saving..." : "Save Assignment"}
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              Team Performance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">View performance metrics for teams managing this site.</p>

              <div className="rounded-md border p-4 text-center">
                <p className="text-muted-foreground">
                  Team performance metrics will be available here in a future update.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </TooltipProvider>
  )
}

function LoadingSkeleton() {
  return (
    <div className="space-y-6">
      <div>
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-96 mt-2" />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-32" />
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Skeleton className="h-20 w-full" />
              <div className="grid grid-cols-2 gap-4">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-40" />
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-32 w-full" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
