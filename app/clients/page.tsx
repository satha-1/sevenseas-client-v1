"use client"

import { useState, useCallback, useMemo, memo } from "react"
import Link from "next/link"
import {
  UserCircle,
  Search,
  Plus,
  Mail,
  Phone,
  MapPin,
  MoreHorizontal,
  Edit,
  Trash2,
  AlertTriangle,
} from "lucide-react"
import { CalendarIcon } from "lucide-react"
import { format } from "date-fns"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { toast } from "react-hot-toast"
import { UserNav } from "@/components/user-nav"
import { MobileNav } from "@/components/mobile-nav"
import { UserProvider, useUsers } from "@/contexts/user-context"
import { useAuth } from "@/contexts/auth-context"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ClientFilterBadge } from "@/components/client-filter-badge"
import { Calendar } from "@/components/ui/calendar"
import { RoleGuard } from "@/components/role-guard"

// Memoized component for highlighting text matches
const HighlightMatch = memo(({ text, highlight }: { text: string; highlight: string }) => {
  if (!highlight.trim()) {
    return <span>{text}</span>
  }

  const regex = new RegExp(`(${highlight})`, "gi")
  const parts = text.split(regex)

  return (
    <span>
      {parts.map((part, i) =>
        regex.test(part) ? (
          <mark key={i} className="bg-primary/20 text-primary rounded-md px-1 py-0.5">
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </span>
  )
})
HighlightMatch.displayName = "HighlightMatch"

function ClientsPageContent() {
  const { users, searchUsers, deleteUser } = useUsers()
  const { hasPermission } = useAuth()
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedClient, setSelectedClient] = useState<any | null>(null)
  const [isDetailOpen, setIsDetailOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [clientToDelete, setClientToDelete] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid")
  const [filters, setFilters] = useState({
    name: "",
    birthdate: null as Date | null,
    nic: "",
  })
  const [isFilterExpanded, setIsFilterExpanded] = useState(false)
  

  // Memoized filtered users to prevent unnecessary recalculations
  const filteredUsers = useMemo(() => {
    let result = users

    if (searchQuery.trim() !== "") {
      result = searchUsers(searchQuery)
    }

    if (filters.name.trim() !== "") {
      const nameFilter = filters.name.toLowerCase()
      result = result.filter(
        (user) => user.fullName.toLowerCase().includes(nameFilter) || user.lastName.toLowerCase().includes(nameFilter),
      )
    }

    if (filters.birthdate) {
      result = result.filter((user) => {
        if (!user.birthdate) return false
        try {
          const filterDate = format(filters.birthdate!, "yyyy-MM-dd")
          const userBirthdate = format(new Date(user.birthdate), "yyyy-MM-dd")
          return userBirthdate === filterDate
        } catch (e) {
          console.error("Error comparing dates:", e)
          return false
        }
      })
    }

    // Apply NIC filter (partial match)
    if (filters.nic.trim() !== "") {
      result = result.filter((user) => user.nic && user.nic.includes(filters.nic))
    }

    return result
  }, [searchQuery, users, searchUsers, filters])

  const recentUsers = useMemo(() => {
    return [...filteredUsers]
      .sort((a, b) => {
        const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0
        const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0
        return dateB - dateA
      })
      .slice(0, viewMode === "grid" ? 6 : 10)
  }, [filteredUsers, viewMode])

  // Memoized utility functions
  const getInitials = useCallback((fullName: string) => {
    return fullName
      .split(" ")
      .map((part) => part[0])
      .join("")
      .toUpperCase()
      .substring(0, 2)
  }, [])

  const formatDate = useCallback((dateString?: string) => {
    if (!dateString) return "N/A"
    try {
      const date = new Date(dateString)
      if (isNaN(date.getTime())) {
        return "Invalid date"
      }
      return format(date, "MMM d, yyyy")
    } catch (e) {
      console.error("Error formatting date:", e)
      return "Invalid date"
    }
  }, [])

  // Memoized event handlers
  const viewClientDetails = useCallback((client: any) => {
    setSelectedClient(client)
    setIsDetailOpen(true)
  }, [])

  const confirmDelete = useCallback((clientId: string) => {
    setClientToDelete(clientId)
    setIsDeleteDialogOpen(true)
  }, [])

  const handleDeleteClient = useCallback(() => {
    if (!clientToDelete) {
      toast("No client selected for deletion.")
      return
    }

    if (clientToDelete) {
      deleteUser(clientToDelete)
      setIsDeleteDialogOpen(false)
      setClientToDelete(null)
      toast("The client has been successfully removed from the system.")
    } else {
      setIsDeleteDialogOpen(false)
      setClientToDelete(null)
      toast("You don't have permission to delete clients.")
    }
  }, [clientToDelete, , deleteUser, toast])

  const clearFilters = useCallback(() => {
    setFilters({
      name: "",
      birthdate: null,
      nic: "",
    })
    setIsFilterExpanded(false)
  }, [])

  const removeFilter = useCallback((filterName: keyof typeof filters) => {
    setFilters((prev) => ({
      ...prev,
      [filterName]: filterName === "birthdate" ? null : "",
    }))
  }, [])

  // Memoized filter status
  const hasActiveFilters = useMemo(() => {
    return Object.values(filters).some((v) => v && v !== "")
  }, [filters])

  return (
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
              {/* <div className="flex items-center gap-2">
                <UserCircle className="h-6 w-6 text-primary" />
                <h1 className="text-xl font-bold">Client Management</h1>
              </div> */}
            </div>
            <div className="flex items-center gap-2 md:gap-4">
              <div className="relative w-full max-w-[180px] md:max-w-[240px]">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search clients..."
                  className="w-full pl-8"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              { (
                <RoleGuard
                  requiredPermission={[
                    { module: "main_navigation", submodule: "clients", action: "create" }
                  ]}
                >
                <Link href="/clients/new">
                  <Button size="sm" className="hidden md:flex">
                    <Plus className="mr-2 h-4 w-4" />
                    New Client
                  </Button>
                </Link>
                </RoleGuard>
              )}
              <UserNav />
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto">
          <div className="container py-6 md:py-8">
            <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Clients</h2>
                <p className="text-muted-foreground">Manage your customer database</p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex gap-2 ml-auto">
                  <div className="border rounded-md flex">
                    <Button
                      variant={viewMode === "grid" ? "secondary" : "ghost"}
                      size="sm"
                      className="rounded-r-none border-r"
                      onClick={() => setViewMode("grid")}
                    >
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
                        className="h-4 w-4"
                      >
                        <rect width="7" height="7" x="3" y="3" rx="1" />
                        <rect width="7" height="7" x="14" y="3" rx="1" />
                        <rect width="7" height="7" x="14" y="14" rx="1" />
                        <rect width="7" height="7" x="3" y="14" rx="1" />
                      </svg>
                    </Button>
                    <Button
                      variant={viewMode === "table" ? "secondary" : "ghost"}
                      size="sm"
                      className="rounded-l-none"
                      onClick={() => setViewMode("table")}
                    >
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
                        className="h-4 w-4"
                      >
                        <line x1="3" x2="21" y1="12" y2="12" />
                        <line x1="3" x2="21" y1="6" y2="6" />
                        <line x1="3" x2="21" y1="18" y2="18" />
                      </svg>
                    </Button>
                  </div>
                  { (
                    <Link href="/clients/new" className="md:hidden">
                      <Button size="sm">
                        <Plus className="h-4 w-4" />
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            </div>

            <div className="mb-6">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
                <Tabs defaultValue="all" className="w-full">
                  <TabsList>
                    <TabsTrigger value="all">All Clients</TabsTrigger>
                    <TabsTrigger value="recent">Recent</TabsTrigger>
                  </TabsList>
                </Tabs>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsFilterExpanded(!isFilterExpanded)}
                  className="ml-auto"
                >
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
                    className="h-4 w-4 mr-2"
                  >
                    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
                  </svg>
                  Filters {hasActiveFilters && "(Active)"}
                </Button>
              </div>

              {isFilterExpanded && (
                <div className="bg-muted/30 p-4 rounded-md mb-4 border animate-in fade-in-50 slide-in-from-top-5 duration-300">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <label htmlFor="name-filter" className="text-sm font-medium">
                        Name
                      </label>
                      <Input
                        id="name-filter"
                        placeholder="Filter by name..."
                        value={filters.name}
                        onChange={(e) => setFilters((prev) => ({ ...prev, name: e.target.value }))}
                        className="max-w-full"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Birthdate</label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className={cn(
                              "w-full justify-start text-left font-normal",
                              !filters.birthdate && "text-muted-foreground",
                            )}
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {filters.birthdate ? format(filters.birthdate, "PPP") : "Pick a date"}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                          <Calendar
                            mode="single"
                            selected={filters.birthdate || undefined}
                            onSelect={(date) =>
                              setFilters((prev) => ({
                                ...prev,
                                birthdate: date instanceof Date ? date : null,
                              }))
                            }
                          />
                          <div className="p-3 border-t border-border">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="w-full justify-center text-xs"
                              onClick={() => setFilters((prev) => ({ ...prev, birthdate: null }))}
                            >
                              Clear Date
                            </Button>
                          </div>
                        </PopoverContent>
                      </Popover>
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="nic-filter" className="text-sm font-medium">
                        NIC Number
                      </label>
                      <Input
                        id="nic-filter"
                        placeholder="Filter by NIC..."
                        value={filters.nic}
                        onChange={(e) => setFilters((prev) => ({ ...prev, nic: e.target.value }))}
                        className="max-w-full"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end mt-4">
                    <Button variant="outline" size="sm" onClick={clearFilters} className="mr-2">
                      Clear Filters
                    </Button>
                    <Button size="sm" onClick={() => setIsFilterExpanded(false)}>
                      Apply Filters
                    </Button>
                  </div>
                </div>
              )}

              {/* Filter Summary */}
              {hasActiveFilters && !isFilterExpanded && (
                <div className="bg-muted/20 p-3 rounded-md mb-4 border border-dashed animate-in fade-in-50 slide-in-from-top-5 duration-300">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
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
                        className="h-4 w-4 mr-2 text-muted-foreground"
                      >
                        <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
                      </svg>
                      <span className="text-sm text-muted-foreground">
                        Showing {filteredUsers.length} of {users.length} clients
                      </span>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => setIsFilterExpanded(true)}>
                      Edit Filters
                    </Button>
                  </div>
                </div>
              )}

              {/* Active Filters */}
              {hasActiveFilters && (
                <div className="flex flex-wrap gap-2 mb-4 animate-in fade-in-50 slide-in-from-top-5 duration-300">
                  {filters.name && (
                    <ClientFilterBadge label="Name" value={filters.name} onRemove={() => removeFilter("name")} />
                  )}
                  {filters.birthdate && (
                    <ClientFilterBadge
                      label="Birthdate"
                      value={format(filters.birthdate, "MMMM d, yyyy")}
                      onRemove={() => removeFilter("birthdate")}
                    />
                  )}
                  {filters.nic && (
                    <ClientFilterBadge label="NIC" value={filters.nic} onRemove={() => removeFilter("nic")} />
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 text-xs text-muted-foreground hover:text-foreground"
                    onClick={clearFilters}
                  >
                    Clear all
                  </Button>
                </div>
              )}

              <Tabs defaultValue="all">
                <TabsContent value="all" className="mt-0">
                  {filteredUsers.length === 0 ? (
                    <div className="text-center py-8 bg-background rounded-md border">
                      <UserCircle className="mx-auto h-12 w-12 text-muted-foreground opacity-50" />
                      <h3 className="mt-4 text-lg font-medium">No clients found</h3>
                      <p className="text-sm text-muted-foreground mt-2">
                        {searchQuery || hasActiveFilters
                          ? "Try adjusting your filters or search term"
                          : "Add your first client to get started"}
                      </p>
                      { (
                        <Button className="mt-4" asChild>
                          <Link href="/clients/new">
                            <Plus className="mr-2 h-4 w-4" />
                            Add Client
                          </Link>
                        </Button>
                      )}
                    </div>
                  ) : viewMode === "grid" ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {filteredUsers.map((client) => (
                        <Card key={client._id} className="overflow-hidden">
                          <CardHeader className="pb-2">
                            <div className="flex justify-between items-start">
                              <Avatar className="h-10 w-10">
                                <AvatarFallback>{getInitials(client.fullName)}</AvatarFallback>
                              </Avatar>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="icon">
                                    <MoreHorizontal className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                <RoleGuard
                                    requiredPermission={[
                                      { module: "main_navigation", submodule: "clients", action: "view" }
                                    ]}
                                  >
                                  <DropdownMenuItem onClick={() => viewClientDetails(client)}>
                                    <UserCircle className="mr-2 h-4 w-4" />
                                    View Details
                                  </DropdownMenuItem>
                                  </RoleGuard>
                                  {  (
                                    <RoleGuard
                                    requiredPermission={[
                                      { module: "main_navigation", submodule: "clients", action: "update" }
                                    ]}
                                  >
                                    <DropdownMenuItem asChild>
                                      <Link href={`/clients/${client._id}/edit`}>
                                        <Edit className="mr-2 h-4 w-4" />
                                        Edit Client
                                      </Link>
                                    </DropdownMenuItem>
                                    </RoleGuard>
                                  )}
                                  {(
                                    <>
                                      <DropdownMenuSeparator />
                                      <DropdownMenuItem
                                        className="text-destructive focus:text-destructive"
                                        onClick={() => confirmDelete(client._id ?? "")}
                                      >
                                        <Trash2 className="mr-2 h-4 w-4" />
                                        Delete Client
                                      </DropdownMenuItem>
                                    </>
                                  )}
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </div>
                            <CardTitle className="text-base mt-2">{client.fullName}</CardTitle>
                            <CardDescription>
                              <Badge variant="outline" className="mt-1">
                                {client.title}
                              </Badge>
                            </CardDescription>
                          </CardHeader>
                          <CardContent className="pb-2">
                            <div className="space-y-2 text-sm">
                              <div className="flex items-center">
                                <Mail className="mr-2 h-4 w-4 text-muted-foreground" />
                                {client.email}
                              </div>
                              <div className="flex items-center">
                                <Phone className="mr-2 h-4 w-4 text-muted-foreground" />
                                {client.mobile}
                              </div>
                              <div className="flex items-start">
                                <MapPin className="mr-2 h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                                <span className="line-clamp-2">{client.address}</span>
                              </div>
                            </div>
                          </CardContent>
                          <RoleGuard
                                    requiredPermission={[
                                      { module: "main_navigation", submodule: "clients", action: "view" }
                                    ]}
                                  >
                          <CardFooter>
                          View Details
                            <Button
                              variant="outline"
                              size="sm"
                              className="w-full"
                              onClick={() => viewClientDetails(client)}
                            >
                              View Details
                            </Button>
                          </CardFooter>
                          </RoleGuard>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-md border">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Name</TableHead>
                            <TableHead>Contact</TableHead>
                            <TableHead>Address</TableHead>
                            <TableHead>Birthdate</TableHead>
                            <TableHead>NIC</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {filteredUsers.map((client) => (
                            <TableRow key={client._id}>
                              <TableCell>
                                <div className="flex items-center gap-3">
                                  <Avatar className="h-8 w-8">
                                    <AvatarFallback>{getInitials(client.fullName)}</AvatarFallback>
                                  </Avatar>
                                  <div>
                                    <div className="font-medium">
                                      {filters.name ? (
                                        <HighlightMatch text={client.fullName} highlight={filters.name} />
                                      ) : (
                                        client.fullName
                                      )}
                                    </div>
                                    <div className="text-xs text-muted-foreground">{client.title}</div>
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className="flex flex-col">
                                  <div className="flex items-center text-sm">
                                    <Mail className="mr-1 h-3 w-3 text-muted-foreground" />
                                    {client.email}
                                  </div>
                                  <div className="flex items-center text-sm">
                                    <Phone className="mr-1 h-3 w-3 text-muted-foreground" />
                                    {client.mobile}
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className="flex items-start">
                                  <MapPin className="mr-1 h-3 w-3 text-muted-foreground shrink-0 mt-0.5" />
                                  <span className="text-sm line-clamp-1">{client.address}</span>
                                </div>
                              </TableCell>
                              <TableCell>
                                {client.birthdate ? (
                                  <div
                                    className={cn(
                                      "flex items-center",
                                      filters.birthdate &&
                                        format(new Date(client.birthdate), "yyyy-MM-dd") ===
                                          format(filters.birthdate, "yyyy-MM-dd") &&
                                        "font-medium text-primary bg-primary/10 px-2 py-1 rounded-md",
                                    )}
                                  >
                                    <CalendarIcon className="mr-1 h-3 w-3 text-muted-foreground" />
                                    <span className="text-sm">{formatDate(client.birthdate)}</span>
                                  </div>
                                ) : (
                                  <span className="text-xs text-muted-foreground">Not available</span>
                                )}
                              </TableCell>
                              <TableCell>
                                {client.nic ? (
                                  <div className="text-sm">
                                    {filters.nic ? (
                                      <HighlightMatch text={client.nic} highlight={filters.nic} />
                                    ) : (
                                      client.nic
                                    )}
                                  </div>
                                ) : (
                                  <span className="text-xs text-muted-foreground">Not available</span>
                                )}
                              </TableCell>
                              <TableCell className="text-right">
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="icon" className="h-8 w-8">
                                      <MoreHorizontal className="h-4 w-4" />
                                      <span className="sr-only">Open menu</span>
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end">
                                  <RoleGuard
                                    requiredPermission={[
                                      { module: "main_navigation", submodule: "clients", action: "view" }
                                    ]}
                                  >
                                    <DropdownMenuItem onClick={() => viewClientDetails(client)}>
                                      <UserCircle className="mr-2 h-4 w-4" />
                                      View Details
                                    </DropdownMenuItem>
                                    </RoleGuard>
                                    { (
                                      <RoleGuard
                                      requiredPermission={[
                                        { module: "main_navigation", submodule: "clients", action: "update" }
                                      ]}
                                    >
                                      <DropdownMenuItem asChild>
                                        <Link href={`/clients/${client._id}/edit`}>
                                          <Edit className="mr-2 h-4 w-4" />
                                          Edit Client
                                        </Link>
                                      </DropdownMenuItem>
                                      </RoleGuard>
                                    )}
                                    {  (
                                      <>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem
                                          className="text-destructive focus:text-destructive"
                                          onClick={() => confirmDelete(client._id ?? "")}
                                        >
                                          <Trash2 className="mr-2 h-4 w-4" />
                                          Delete Client
                                        </DropdownMenuItem>
                                      </>
                                    )}
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </TabsContent>
                <TabsContent value="recent" className="mt-0">
                  {viewMode === "grid" ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {recentUsers.map((client) => (
                        <Card key={client._id} className="overflow-hidden">
                          <CardHeader className="pb-2">
                            <div className="flex justify-between items-start">
                              <Avatar className="h-10 w-10">
                                <AvatarFallback>{getInitials(client.fullName)}</AvatarFallback>
                              </Avatar>
                              <Badge variant="outline" className="bg-primary/10 text-primary">
                                Recent
                              </Badge>
                            </div>
                            <CardTitle className="text-base mt-2">{client.fullName}</CardTitle>
                            <CardDescription>
                              Added {client.createdAt ? formatDate(client.createdAt) : "Recently"}
                            </CardDescription>
                          </CardHeader>
                          <CardContent className="pb-2">
                            <div className="space-y-2 text-sm">
                              <div className="flex items-center">
                                <Mail className="mr-2 h-4 w-4 text-muted-foreground" />
                                {client.email}
                              </div>
                              <div className="flex items-center">
                                <Phone className="mr-2 h-4 w-4 text-muted-foreground" />
                                {client.mobile}
                              </div>
                            </div>
                          </CardContent>
                          <CardFooter>
                          <RoleGuard
                                    requiredPermission={[
                                      { module: "main_navigation", submodule: "clients", action: "view" }
                                    ]}
                                  >
                            <Button
                              variant="outline"
                              size="sm"
                              className="w-full"
                              onClick={() => viewClientDetails(client)}
                            >
                              View Details
                            </Button>
                            </RoleGuard>
                          </CardFooter>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-md border">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Name</TableHead>
                            <TableHead>Contact</TableHead>
                            <TableHead>Address</TableHead>
                            <TableHead>Created</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {recentUsers.map((client) => (
                            <TableRow key={client._id}>
                              <TableCell>
                                <div className="flex items-center gap-3">
                                  <Avatar className="h-8 w-8">
                                    <AvatarFallback>{getInitials(client.fullName)}</AvatarFallback>
                                  </Avatar>
                                  <div>
                                    <div className="font-medium">{client.fullName}</div>
                                    <div className="text-xs text-muted-foreground">{client.title}</div>
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className="flex flex-col">
                                  <div className="flex items-center text-sm">
                                    <Mail className="mr-1 h-3 w-3 text-muted-foreground" />
                                    {client.email}
                                  </div>
                                  <div className="flex items-center text-sm">
                                    <Phone className="mr-1 h-3 w-3 text-muted-foreground" />
                                    {client.mobile}
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className="flex items-start">
                                  <MapPin className="mr-1 h-3 w-3 text-muted-foreground shrink-0 mt-0.5" />
                                  <span className="text-sm line-clamp-1">{client.address}</span>
                                </div>
                              </TableCell>
                              <TableCell>
                                <Badge variant="outline" className="bg-primary/10 text-primary">
                                  {formatDate(client.createdAt)}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-right">
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="icon" className="h-8 w-8">
                                      <MoreHorizontal className="h-4 w-4" />
                                      <span className="sr-only">Open menu</span>
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end">
                                  <RoleGuard
                                    requiredPermission={[
                                      { module: "main_navigation", submodule: "clients", action: "view" }
                                    ]}
                                  >
                                    <DropdownMenuItem onClick={() => viewClientDetails(client)}>
                                      <UserCircle className="mr-2 h-4 w-4" />
                                      View Details
                                    </DropdownMenuItem>
                                    </RoleGuard>
                                    { (
                                      <RoleGuard
                                      requiredPermission={[
                                        { module: "main_navigation", submodule: "clients", action: "update" }
                                      ]}
                                    >
                                      <DropdownMenuItem asChild>
                                        <Link href={`/clients/${client._id}/edit`}>
                                          <Edit className="mr-2 h-4 w-4" />
                                          Edit Client
                                        </Link>
                                      </DropdownMenuItem>
                                      </RoleGuard>
                                    )}
                                    { (
                                      <>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem
                                          className="text-destructive focus:text-destructive"
                                          onClick={() => confirmDelete(client._id ?? "")}
                                        >
                                          <Trash2 className="mr-2 h-4 w-4" />
                                          Delete Client
                                        </DropdownMenuItem>
                                      </>
                                    )}
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </main>
      </div>

      {/* Client Detail Dialog */}
      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Client Details</DialogTitle>
            <DialogDescription>View complete information about this client</DialogDescription>
          </DialogHeader>
          {selectedClient && (
            <ScrollArea className="max-h-[70vh]">
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <Avatar className="h-16 w-16">
                    <AvatarFallback className="text-lg">{getInitials(selectedClient.fullName)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="text-xl font-semibold">{selectedClient.fullName}</h3>
                    <p className="text-sm text-muted-foreground">Client since {formatDate(selectedClient.createdAt)}</p>
                  </div>
                </div>

                <Separator />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-medium text-muted-foreground mb-1">Personal Information</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-sm">Title</span>
                          <span className="text-sm font-medium">{selectedClient.title}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm">Initials</span>
                          <span className="text-sm font-medium">{selectedClient.initials}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm">Last Name</span>
                          <span className="text-sm font-medium">{selectedClient.lastName}</span>
                        </div>
                        {selectedClient.nic && (
                          <div className="flex justify-between">
                            <span className="text-sm">NIC</span>
                            <span className="text-sm font-medium">{selectedClient.nic}</span>
                          </div>
                        )}
                        {selectedClient.birthdate && (
                          <div className="flex justify-between">
                            <span className="text-sm">Birthdate</span>
                            <span className="text-sm font-medium">{formatDate(selectedClient.birthdate)}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div>
                      <h4 className="text-sm font-medium text-muted-foreground mb-1">Contact Information</h4>
                      <div className="space-y-2">
                        <div className="flex items-center">
                          <Mail className="mr-2 h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">{selectedClient.email}</span>
                        </div>
                        <div className="flex items-center">
                          <Phone className="mr-2 h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">{selectedClient.mobile}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-medium text-muted-foreground mb-1">Address Information</h4>
                      <div className="space-y-2">
                        <div>
                          <span className="text-sm font-medium">Primary Address</span>
                          <p className="text-sm mt-1">{selectedClient.address}</p>
                        </div>
                        {selectedClient.residentialAddress &&
                          selectedClient.residentialAddress !== selectedClient.address && (
                            <div>
                              <span className="text-sm font-medium">Residential Address</span>
                              <p className="text-sm mt-1">{selectedClient.residentialAddress}</p>
                            </div>
                          )}
                      </div>
                    </div>

                    <div>
                      <h4 className="text-sm font-medium text-muted-foreground mb-1">System Information</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-sm">Client ID</span>
                          <span className="text-sm font-medium">{selectedClient.id}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm">Created</span>
                          <span className="text-sm font-medium">{formatDate(selectedClient.createdAt)}</span>
                        </div>
                        {selectedClient.updatedAt && (
                          <div className="flex justify-between">
                            <span className="text-sm">Last Updated</span>
                            <span className="text-sm font-medium">{formatDate(selectedClient.updatedAt)}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollArea>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDetailOpen(false)}>
              Close
            </Button>
            { selectedClient && (
              <RoleGuard
              requiredPermission={[
                { module: "main_navigation", submodule: "clients", action: "update" }
              ]}
            >
              <Button asChild>
                <Link href={`/clients/${selectedClient.id}/edit`}>Edit Client</Link>
              </Button>
              </RoleGuard>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Confirm Deletion
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this client? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteClient}>
              Delete Client
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default function ClientsPage() {
  return (
    <UserProvider>
      <ClientsPageContent />
    </UserProvider>
  )
}
