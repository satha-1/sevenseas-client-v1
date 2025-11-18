"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import {
  Users,
  Search,
  Plus,
  Filter,
  MoreHorizontal,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  AlertCircle,
  Building,
  Calendar,
  MapPin,
} from "lucide-react"
import { useMediaQuery } from "@/hooks/use-media-query"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Separator } from "@/components/ui/separator"
import { UserNav } from "@/components/user-nav"
import { MobileNav } from "@/components/mobile-nav"
import { useTeams } from "@/hooks/use-teams"
import { toast } from "react-hot-toast"
import { CreateTeamDialog } from "@/components/create-team-dialog"
import { EditTeamDialog } from "@/components/edit-team-dialog"
import { DeleteTeamDialog } from "@/components/delete-team-dialog"
import { useAuth } from "@/contexts/auth-context"
import type { Team } from "@/types/Team"
import { RoleGuard } from "@/components/role-guard"

interface TeamWithMembers extends Omit<Team, "memberIds"> {
  memberIds: Array<{
    _id: string
    name: string
    email: string
    role: string
    avatar: string
    id: string
  }>
}

export default function TeamManagementPage() {
  const router = useRouter()
  
  const { teams, isLoading, createTeam, updateTeam, deleteTeam } = useTeams()
  const {} = useAuth()
  const [teamsWithMembers, setTeamsWithMembers] = useState<TeamWithMembers[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [activeTab, setActiveTab] = useState("all")
  const [regionFilter, setRegionFilter] = useState<string | null>(null)
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [selectedTeam, setSelectedTeam] = useState<Team | TeamWithMembers | null>(null)

  const isDesktop = useMediaQuery("(min-width: 768px)")
  const isMobile = !isDesktop

  console.log(teams)

  // Fetch member details for all teams
  useEffect(() => {
    if (teams.length > 0) {
      const formattedTeams: TeamWithMembers[] = teams.map((team) => ({
        ...team,
        memberIds: formatMemberIds(team.memberIds || []),
      }))
      setTeamsWithMembers(formattedTeams)
    }
  }, [teams])  

  // Filter teams based on search query, active tab, and region filter
  const filteredTeams = teamsWithMembers.filter((team) => {
    const matchesSearch =
      (team.name?.toLowerCase() || "").includes(searchQuery.toLowerCase()) ||
      (team.description?.toLowerCase() || "").includes(searchQuery.toLowerCase()) ||
      (team.region?.toLowerCase() || "").includes(searchQuery.toLowerCase()) ||
      team.memberIds.some((member) => (member.name?.toLowerCase() || "").includes(searchQuery.toLowerCase()))

    const matchesTab = activeTab === "all" || (activeTab === "complete" ? team.isComplete : !team.isComplete)
    const matchesRegion = regionFilter === null || team.region === regionFilter

    return matchesSearch && matchesTab && matchesRegion
  })

  // Get unique regions for filter
  const uniqueRegions = Array.from(new Set(teams.map((team) => team.region).filter(Boolean)))

  // Format date
  const formatDate = (dateString?: string) => {
    if (!dateString) return "N/A"
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  // Get initials for avatar fallback
  const getInitials = (name?: string) => {
    if (!name) return "??"
    return name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .toUpperCase()
      .substring(0, 2)
  }

  // Helper function to ensure member details are properly formatted
  const formatMemberIds = (memberIds: any[]): TeamWithMembers["memberIds"] => {
    if (!memberIds || !Array.isArray(memberIds)) return []

    return memberIds.map((member) => {
      // If member is already an object with full details, return as is
      if (typeof member === "object" && member.name && member.email) {
        return {
          _id: member._id || member.id || `member-${Date.now()}-${Math.random()}`,
          name: member.name,
          email: member.email,
          role: member.role || "Member",
          avatar: member.avatar || "",
          id: member.id || member._id || `member-${Date.now()}-${Math.random()}`,
        }
      }

      // If member is just an ID string, create a basic member object
      if (typeof member === "string") {
        return {
          _id: member,
          name: "Loading...",
          email: "loading@example.com",
          role: "Member",
          avatar: "",
          id: member,
        }
      }

      // Fallback for any other format
      return {
        _id: member._id || member.id || `member-${Date.now()}-${Math.random()}`,
        name: member.name || "Unknown Member",
        email: member.email || "unknown@example.com",
        role: member.role || "Member",
        avatar: member.avatar || "",
        id: member.id || member._id || `member-${Date.now()}-${Math.random()}`,
      }
    })
  }

  // Handle team creation
  const handleCreateTeam = async (newTeam: Team) => {
    try {
      // Optimistic update - add team immediately to local state with properly formatted member details
      const optimisticTeam: TeamWithMembers = {
        ...newTeam,
        _id: `temp-${Date.now()}`, // Temporary ID
        createdAt: new Date().toISOString(),
        memberIds: formatMemberIds(newTeam.memberIds || []), // Ensure proper formatting
      }
      setTeamsWithMembers((prev) => [...prev, optimisticTeam])

      setShowCreateDialog(false) // Close dialog immediately

      // Perform actual API call
      const createdTeam = await createTeam(newTeam)

      // Replace optimistic team with real team data, ensuring member details are formatted
      setTeamsWithMembers((prev) =>
        prev.map((team) =>
          team._id === optimisticTeam._id
            ? { ...createdTeam, memberIds: formatMemberIds(createdTeam.memberIds || []) }
            : team,
        ),
      )

      toast.success(`${createdTeam.name} created successfully`)
    } catch (error) {
      // Remove optimistic team on error
      setTeamsWithMembers((prev) =>
  prev.filter((team) => !team._id || !team._id.startsWith("temp-"))
)

      toast.error(error instanceof Error ? error.message : "Failed to create team")
    }
  }

  // Handle team update
  const handleUpdateTeam = async (updatedTeam: Team) => {
    console.log("Updating team:", updatedTeam._id)

    try {
      if (!updatedTeam._id) throw new Error("Team ID is missing")

      // Optimistic update - update team immediately in local state with properly formatted member details
      setTeamsWithMembers((prev) =>
        prev.map((team) =>
          team._id === updatedTeam._id
            ? { ...updatedTeam, memberIds: formatMemberIds(updatedTeam.memberIds || team.memberIds) }
            : team,
        ),
      )

      setShowEditDialog(false) // Close dialog immediately
      setSelectedTeam(null) // Clear selection

      // Perform actual API call
      await updateTeam(updatedTeam._id, updatedTeam)
      toast.success(`${updatedTeam.name} updated successfully`);
    } catch (error) {
      // Revert optimistic update on error - refetch from teams hook
      setTeamsWithMembers(
        teams.map((team) => ({
          ...team,
          memberIds: formatMemberIds(team.memberIds || []),
        }))
      )      

      toast.error(error instanceof Error ? error.message : "Failed to update team")
    }
  }

  // Handle team deletion
  const handleDeleteTeam = async (teamId: string) => {
    console.log("Deleting team:", teamId)

    try {
      if (!teamId) throw new Error("Team ID is missing")

      // Store the team being deleted for potential rollback
      const teamToDelete = teamsWithMembers.find((team) => team._id === teamId)

      // Optimistic update - remove team immediately from local state
      setTeamsWithMembers((prev) => prev.filter((team) => team._id !== teamId))

      setShowDeleteDialog(false) // Close dialog immediately
      setSelectedTeam(null) // Clear selection

      // Perform actual API call
      await deleteTeam(teamId)

      setTimeout(() => {
        toast.success(`${teamToDelete?.name || "Team"} deleted successfully`)
      }, 100)
    } catch (error) {
      // Revert optimistic update on error - refetch from teams hook
      setTeamsWithMembers(
        teams.map((team) => ({
          ...team,
          memberIds: formatMemberIds(team.memberIds || []),
        }))
      )   ;   

      toast.error(error instanceof Error ? error.message : "Failed to delete team")
    }
  }

  // Render team member cards
  const renderMemberCards = (members?: TeamWithMembers["memberIds"]) => {
    if (!members || members.length === 0) return null

    return (
      <div className="space-y-2">
        <h3 className="text-sm font-medium mb-2 flex items-center gap-2">
          <Users className="h-4 w-4" /> Team Members
        </h3>
        <div className="space-y-2">
          {members.map((member) => (
            <div key={member._id} className="flex items-center gap-3">
              <Avatar className="h-8 w-8">
                <AvatarImage src={member.avatar || "/placeholder.svg"} alt={member.name} />
                <AvatarFallback>{getInitials(member.name)}</AvatarFallback>
              </Avatar>
              <div>
                <p className="text-sm font-medium">{member.name}</p>
                <p className="text-xs text-muted-foreground">{member.role}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  // Render team card
  const renderTeamCard = (team: TeamWithMembers) => (
    <Card key={team._id} className="overflow-hidden">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-xl">{team.name}</CardTitle>
            <CardDescription className="mt-1">{team.description}</CardDescription>
          </div>
          <Badge variant={team.isComplete ? "default" : "outline"} className={team.isComplete ? "bg-green-600" : ""}>
            {team.isComplete ? <CheckCircle className="h-3 w-3 mr-1" /> : <AlertCircle className="h-3 w-3 mr-1" />}
            {team.isComplete ? "Complete" : "Incomplete"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="pb-2">
        <div className="space-y-4">
          {renderMemberCards(team.memberIds)}

          <Separator />

          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-1 text-muted-foreground">
              <Calendar className="h-4 w-4" />
              <span>Created: {formatDate(team.createdAt)}</span>
            </div>
            <div className="flex items-center gap-1 text-muted-foreground">
              <MapPin className="h-4 w-4" />
              <span>{team.region || "No Region"}</span>
            </div>
          </div>
          <div>
            <h3 className="text-sm font-medium mb-2 flex items-center gap-2">
              <Building className="h-4 w-4" /> Assigned Sites
            </h3>
            {team.assignedSiteIds?.map((site: any) => (
              <Badge key={site.id} variant="secondary">
                {site.name}
              </Badge>
            ))}
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex justify-end pt-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <MoreHorizontal className="h-4 w-4" />
              <span className="sr-only">Open menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-[160px]">
          <RoleGuard
    requiredPermission={{
      module: "sales_management",
      submodule: "Team Management",
      action: "update"
    }}
  >
            <DropdownMenuItem
              onClick={() => {
                setSelectedTeam(team)
                setShowEditDialog(true)
              }}
            >
              <Edit className="mr-2 h-4 w-4" />
              Edit
            </DropdownMenuItem>
            </RoleGuard>
            <DropdownMenuSeparator />
            <RoleGuard
    requiredPermission={{
      module: "sales_management",
      submodule: "Team Management",
      action: "delete"
    }}
  >
            <DropdownMenuItem
              className="text-red-600"
              onClick={() => {
                setSelectedTeam(team)
                setShowDeleteDialog(true)
              }}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </DropdownMenuItem>
            </RoleGuard>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardFooter>
    </Card>
  )

  return ( 
    <> 
      <div className="flex h-screen overflow-hidden">
        {/* Main Content */}
        <div className="flex flex-1 flex-col overflow-hidden">
          {/* Header */}
          <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
            <div className="flex h-16 items-center justify-between px-4 md:px-6">
              <div className="flex items-center gap-2 md:gap-4">
                <div className="flex items-center">
                  <MobileNav />
                </div>
              </div>
              <div className="flex items-center gap-2 md:gap-4">
                <div className="relative w-full max-w-[180px] md:max-w-[240px]">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="search"
                    placeholder="Search teams..."
                    className="w-full pl-8"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <RoleGuard
    requiredPermission={{
      module: "sales_management",
      submodule: "Team Management",
      action: "create"
    }}
  >
                <Button size="sm" onClick={() => setShowCreateDialog(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Create Team
                </Button>
                </RoleGuard>
                <UserNav />
              </div>
            </div>
          </header>

          {/* Main Content Area */}
          <main className="flex-1 overflow-y-auto">
            <div className="container py-6 md:py-8">
              <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Teams</h2>
                  <p className="text-muted-foreground">Create and manage sales teams for site assignments</p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="flex gap-2">
                    <Button
                      variant={regionFilter === null ? "default" : "outline"}
                      size="sm"
                      onClick={() => setRegionFilter(null)}
                    >
                      All Regions
                    </Button>
                  </div>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="icon" className="ml-auto bg-transparent">
                        <Filter className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-[200px]">
                      <DropdownMenuItem onClick={() => setRegionFilter(null)}>All Regions</DropdownMenuItem>
                      <DropdownMenuSeparator />
                      {uniqueRegions.map((region) => (
                        <DropdownMenuItem key={region} onClick={() => region && setRegionFilter(region)}>
                          {region}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>

              <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab} className="space-y-4">
                <TabsList>
                  <TabsTrigger value="all">All Teams</TabsTrigger>
                  <TabsTrigger value="complete">Complete</TabsTrigger>
                  <TabsTrigger value="incomplete">Incomplete</TabsTrigger>
                </TabsList>

                {isLoading ? (
                  <div className="flex justify-center items-center py-12">
                    <p>Loading teams...</p>
                  </div>
                ) : (
                  <>
                    <TabsContent value="all" className="space-y-4">
                      {filteredTeams.length === 0 ? (
                        <Card>
                          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                            <Users className="h-12 w-12 text-muted-foreground mb-4" />
                            <h3 className="text-lg font-medium">No teams found</h3>
                            <p className="text-muted-foreground mt-2 mb-6">
                              {searchQuery || regionFilter
                                ? "Try adjusting your search or filters"
                                : "Create your first team to get started"}
                            </p>
                            <RoleGuard
    requiredPermission={{
      module: "sales_management",
      submodule: "Team Management",
      action: "create"
    }}
  >
                            <Button onClick={() => setShowCreateDialog(true)}>
                              <Plus className="mr-2 h-4 w-4" />
                              Create Team
                            </Button>
                            </RoleGuard>
                          </CardContent>
                        </Card>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {filteredTeams.map(renderTeamCard)}
                        </div>
                      )}
                    </TabsContent>

                    <TabsContent value="complete" className="space-y-4">
                      {filteredTeams.length === 0 ? (
                        <Card>
                          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                            <CheckCircle className="h-12 w-12 text-muted-foreground mb-4" />
                            <h3 className="text-lg font-medium">No complete teams found</h3>
                            <p className="text-muted-foreground mt-2 mb-6">
                              {searchQuery || regionFilter
                                ? "Try adjusting your search or filters"
                                : "Complete teams have 1 Assistant Sales Manager and 2 Sales Executives"}
                            </p>
                            <RoleGuard
    requiredPermission={{
      module: "sales_management",
      submodule: "Team Management",
      action: "create"
    }}
  >
                            <Button onClick={() => setShowCreateDialog(true)}>
                              <Plus className="mr-2 h-4 w-4" />
                              Create Team
                            </Button>
                            </RoleGuard>
                          </CardContent>
                        </Card>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {filteredTeams.filter((t) => t.isComplete).map(renderTeamCard)}
                        </div>
                      )}
                    </TabsContent>

                    <TabsContent value="incomplete" className="space-y-4">
                      {filteredTeams.length === 0 ? (
                        <Card>
                          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                            <XCircle className="h-12 w-12 text-muted-foreground mb-4" />
                            <h3 className="text-lg font-medium">No incomplete teams found</h3>
                            <p className="text-muted-foreground mt-2 mb-6">
                              {searchQuery || regionFilter
                                ? "Try adjusting your search or filters"
                                : "All your teams have the required members"}
                            </p>
                            <RoleGuard
    requiredPermission={{
      module: "sales_management",
      submodule: "Team Management",
      action: "create"
    }}
  >
                            <Button onClick={() => setShowCreateDialog(true)}>
                              <Plus className="mr-2 h-4 w-4" />
                              Create Team
                            </Button>
                            </RoleGuard>
                          </CardContent>
                        </Card>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {filteredTeams.filter((t) => !t.isComplete).map(renderTeamCard)}
                        </div>
                      )}
                    </TabsContent>
                  </>
                )}
              </Tabs>
            </div>
          </main>
        </div>
      </div>
      
      {showCreateDialog && (
        <CreateTeamDialog open={showCreateDialog} onOpenChange={setShowCreateDialog} onCreateTeam={handleCreateTeam} />
      )}

      {showEditDialog && selectedTeam && (
        <EditTeamDialog
          open={showEditDialog}
          onOpenChange={setShowEditDialog}
          team={selectedTeam}
          onUpdateTeam={handleUpdateTeam}
        />
      )}

      {showDeleteDialog && selectedTeam && (
        <RoleGuard
    requiredPermission={{
      module: "sales_management",
      submodule: "Team Management",
      action: "create"
    }}
  >
        <DeleteTeamDialog
          open={showDeleteDialog}
          onOpenChange={setShowDeleteDialog}
          team={selectedTeam}
          onDeleteTeam={handleDeleteTeam}
        />
        </RoleGuard>
      )}
      </>
  )
}
