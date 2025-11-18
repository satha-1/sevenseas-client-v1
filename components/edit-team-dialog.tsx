"use client"

import { useState, useEffect } from "react"
import { Check, ChevronsUpDown, AlertCircle, CheckCircle } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { cn } from "@/lib/utils"

// Mock data for users
const MOCK_USERS = [
  { id: 101, name: "John Smith", role: "Assistant Sales Manager", avatar: "/diverse-avatars.png" },
  { id: 102, name: "Emily Johnson", role: "Sales Executive", avatar: "/diverse-avatars.png" },
  { id: 103, name: "Michael Brown", role: "Sales Executive", avatar: "/diverse-avatars.png" },
  { id: 104, name: "Sarah Wilson", role: "Assistant Sales Manager", avatar: "/diverse-avatars.png" },
  { id: 105, name: "David Lee", role: "Sales Executive", avatar: "/diverse-avatars.png" },
  { id: 106, name: "Jessica Martinez", role: "Sales Executive", avatar: "/diverse-avatars.png" },
  { id: 107, name: "Robert Taylor", role: "Assistant Sales Manager", avatar: "/diverse-avatars.png" },
  { id: 108, name: "Jennifer Anderson", role: "Sales Executive", avatar: "/diverse-avatars.png" },
  { id: 109, name: "Thomas Wilson", role: "Assistant Sales Manager", avatar: "/diverse-avatars.png" },
  { id: 110, name: "Lisa Garcia", role: "Sales Executive", avatar: "/diverse-avatars.png" },
  { id: 111, name: "Kevin Johnson", role: "Sales Executive", avatar: "/diverse-avatars.png" },
  { id: 112, name: "Amanda White", role: "Sales Executive", avatar: "/diverse-avatars.png" },
  { id: 113, name: "Daniel Brown", role: "Sales Executive", avatar: "/diverse-avatars.png" },
  { id: 114, name: "Michelle Lee", role: "Assistant Sales Manager", avatar: "/diverse-avatars.png" },
]

interface EditTeamDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  team: any
  onUpdateTeam: (team: any) => void
}

export function EditTeamDialog({ open, onOpenChange, team, onUpdateTeam }: EditTeamDialogProps) {
  const [teamName, setTeamName] = useState("")
  const [teamDescription, setTeamDescription] = useState("")
  const [teamRegion, setTeamRegion] = useState("")
  const [assistantManager, setAssistantManager] = useState<any>(null)
  const [salesExec1, setSalesExec1] = useState<any>(null)
  const [salesExec2, setSalesExec2] = useState<any>(null)

  const [openManagerPopover, setOpenManagerPopover] = useState(false)
  const [openExec1Popover, setOpenExec1Popover] = useState(false)
  const [openExec2Popover, setOpenExec2Popover] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  // Initialize form with team data when opened
  useEffect(() => {
    if (team && open) {
      setTeamName(team.name)
      setTeamDescription(team.description || "")
      setTeamRegion(team.region || "")

      // Find and set team members based on roles
      const manager = team.members.find((m) => m.role === "Assistant Sales Manager")
      const executives = team.members.filter((m) => m.role === "Sales Executive")

      setAssistantManager(manager || null)
      setSalesExec1(executives[0] || null)
      setSalesExec2(executives[1] || null)
      setErrors({})
    }
  }, [team, open])

  const filteredManagers = MOCK_USERS.filter(
    (user) => user.role === "Assistant Sales Manager" && user.id !== assistantManager?.id,
  )

  const filteredExecs = MOCK_USERS.filter(
    (user) => user.role === "Sales Executive" && user.id !== salesExec1?.id && user.id !== salesExec2?.id,
  )

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!teamName.trim()) {
      newErrors.name = "Team name is required"
    }

    if (!teamRegion.trim()) {
      newErrors.region = "Region is required"
    }

    if (!assistantManager) {
      newErrors.assistantManager = "Assistant Sales Manager is required"
    }

    if (!salesExec1) {
      newErrors.salesExec1 = "First Sales Executive is required"
    }

    if (!salesExec2) {
      newErrors.salesExec2 = "Second Sales Executive is required"
    }

    if (salesExec1 && salesExec2 && salesExec1.id === salesExec2.id) {
      newErrors.salesExec2 = "Please select a different Sales Executive"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleUpdateTeam = () => {
    if (!validateForm()) return

    const updatedTeam = {
      ...team,
      name: teamName,
      description: teamDescription,
      region: teamRegion,
      members: [
        { ...assistantManager, status: "Active" },
        { ...salesExec1, status: "Active" },
        { ...salesExec2, status: "Active" },
      ].filter(Boolean),
      isComplete: assistantManager && salesExec1 && salesExec2 && salesExec1.id !== salesExec2.id,
    }

    onUpdateTeam(updatedTeam)
    onOpenChange(false)
  }

  const hasValidComposition = assistantManager && salesExec1 && salesExec2 && salesExec1.id !== salesExec2.id

  // Get initials for avatar fallback
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .toUpperCase()
      .substring(0, 2)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[525px]">
        <DialogHeader>
          <DialogTitle>Edit Team</DialogTitle>
          <DialogDescription>Update team details and members</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="team-name">Team Name</Label>
              <Input
                id="team-name"
                placeholder="Enter team name"
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                className={errors.name ? "border-red-500" : ""}
              />
              {errors.name && <p className="text-xs text-red-500">{errors.name}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="team-region">Region</Label>
              <Input
                id="team-region"
                placeholder="Enter region"
                value={teamRegion}
                onChange={(e) => setTeamRegion(e.target.value)}
                className={errors.region ? "border-red-500" : ""}
              />
              {errors.region && <p className="text-xs text-red-500">{errors.region}</p>}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="team-description">Description</Label>
            <Textarea
              id="team-description"
              placeholder="Enter team description"
              value={teamDescription}
              onChange={(e) => setTeamDescription(e.target.value)}
              rows={2}
            />
          </div>

          {hasValidComposition ? (
            <Alert className="bg-green-50 text-green-700 border-green-200">
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>
                Valid team composition: 1 Assistant Sales Manager and 2 different Sales Executives
              </AlertDescription>
            </Alert>
          ) : (
            <Alert className="bg-amber-50 text-amber-700 border-amber-200">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Required team composition: 1 Assistant Sales Manager and 2 different Sales Executives
              </AlertDescription>
            </Alert>
          )}

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="assistant-manager">Assistant Sales Manager (1)</Label>
              <Popover open={openManagerPopover} onOpenChange={setOpenManagerPopover}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={openManagerPopover}
                    className={cn("w-full justify-between", errors.assistantManager ? "border-red-500" : "")}
                  >
                    {assistantManager ? (
                      <div className="flex items-center gap-2">
                        <Avatar className="h-6 w-6">
                          <AvatarImage
                            src={assistantManager.avatar || "/placeholder.svg"}
                            alt={assistantManager.name}
                          />
                          <AvatarFallback>{getInitials(assistantManager.name)}</AvatarFallback>
                        </Avatar>
                        <span>{assistantManager.name}</span>
                      </div>
                    ) : (
                      "Select Assistant Sales Manager"
                    )}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[400px] p-0">
                  <Command>
                    <CommandInput placeholder="Search assistant sales managers..." />
                    <CommandList>
                      <CommandEmpty>No assistant sales manager found.</CommandEmpty>
                      <CommandGroup>
                        {filteredManagers.map((user) => (
                          <CommandItem
                            key={user.id}
                            value={user.name}
                            onSelect={() => {
                              setAssistantManager(user)
                              setOpenManagerPopover(false)
                              if (errors.assistantManager) {
                                const { assistantManager, ...rest } = errors
                                setErrors(rest)
                              }
                            }}
                          >
                            <div className="flex items-center gap-2">
                              <Avatar className="h-6 w-6">
                                <AvatarImage src={user.avatar || "/placeholder.svg"} alt={user.name} />
                                <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                              </Avatar>
                              <span>{user.name}</span>
                            </div>
                            <Check
                              className={cn(
                                "ml-auto h-4 w-4",
                                assistantManager?.id === user.id ? "opacity-100" : "opacity-0",
                              )}
                            />
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
              {errors.assistantManager && <p className="text-xs text-red-500">{errors.assistantManager}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="sales-exec-1">Sales Executive (1)</Label>
                <Popover open={openExec1Popover} onOpenChange={setOpenExec1Popover}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={openExec1Popover}
                      className={cn("w-full justify-between", errors.salesExec1 ? "border-red-500" : "")}
                    >
                      {salesExec1 ? (
                        <div className="flex items-center gap-2">
                          <Avatar className="h-6 w-6">
                            <AvatarImage src={salesExec1.avatar || "/placeholder.svg"} alt={salesExec1.name} />
                            <AvatarFallback>{getInitials(salesExec1.name)}</AvatarFallback>
                          </Avatar>
                          <span>{salesExec1.name}</span>
                        </div>
                      ) : (
                        "Select Sales Executive"
                      )}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[400px] p-0">
                    <Command>
                      <CommandInput placeholder="Search sales executives..." />
                      <CommandList>
                        <CommandEmpty>No sales executive found.</CommandEmpty>
                        <CommandGroup>
                          {filteredExecs.map((user) => (
                            <CommandItem
                              key={user.id}
                              value={user.name}
                              onSelect={() => {
                                setSalesExec1(user)
                                setOpenExec1Popover(false)
                                if (errors.salesExec1) {
                                  const { salesExec1, ...rest } = errors
                                  setErrors(rest)
                                }
                              }}
                            >
                              <div className="flex items-center gap-2">
                                <Avatar className="h-6 w-6">
                                  <AvatarImage src={user.avatar || "/placeholder.svg"} alt={user.name} />
                                  <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                                </Avatar>
                                <span>{user.name}</span>
                              </div>
                              <Check
                                className={cn(
                                  "ml-auto h-4 w-4",
                                  salesExec1?.id === user.id ? "opacity-100" : "opacity-0",
                                )}
                              />
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
                {errors.salesExec1 && <p className="text-xs text-red-500">{errors.salesExec1}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="sales-exec-2">Sales Executive (2)</Label>
                <Popover open={openExec2Popover} onOpenChange={setOpenExec2Popover}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={openExec2Popover}
                      className={cn("w-full justify-between", errors.salesExec2 ? "border-red-500" : "")}
                    >
                      {salesExec2 ? (
                        <div className="flex items-center gap-2">
                          <Avatar className="h-6 w-6">
                            <AvatarImage src={salesExec2.avatar || "/placeholder.svg"} alt={salesExec2.name} />
                            <AvatarFallback>{getInitials(salesExec2.name)}</AvatarFallback>
                          </Avatar>
                          <span>{salesExec2.name}</span>
                        </div>
                      ) : (
                        "Select Sales Executive"
                      )}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[400px] p-0">
                    <Command>
                      <CommandInput placeholder="Search sales executives..." />
                      <CommandList>
                        <CommandEmpty>No sales executive found.</CommandEmpty>
                        <CommandGroup>
                          {filteredExecs.map((user) => (
                            <CommandItem
                              key={user.id}
                              value={user.name}
                              onSelect={() => {
                                setSalesExec2(user)
                                setOpenExec2Popover(false)
                                if (errors.salesExec2) {
                                  const { salesExec2, ...rest } = errors
                                  setErrors(rest)
                                }
                              }}
                            >
                              <div className="flex items-center gap-2">
                                <Avatar className="h-6 w-6">
                                  <AvatarImage src={user.avatar || "/placeholder.svg"} alt={user.name} />
                                  <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                                </Avatar>
                                <span>{user.name}</span>
                              </div>
                              <Check
                                className={cn(
                                  "ml-auto h-4 w-4",
                                  salesExec2?.id === user.id ? "opacity-100" : "opacity-0",
                                )}
                              />
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
                {errors.salesExec2 && <p className="text-xs text-red-500">{errors.salesExec2}</p>}
              </div>
            </div>
          </div>

          {team.assignedSites && team.assignedSites.length > 0 && (
            <div>
              <h3 className="text-sm font-medium mb-2">Assigned Sites</h3>
              <div className="flex flex-wrap gap-2">
                {team.assignedSites.map((site: string) => (
                  <Badge key={site} variant="secondary">
                    {site}
                  </Badge>
                ))}
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Note: Site assignments can be managed from the Site Management page.
              </p>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleUpdateTeam}>Update Team</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
