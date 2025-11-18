"use client"

import { AlertTriangle } from "lucide-react"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"

interface DeleteTeamDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  team: any
  onDeleteTeam: (teamId: string) => void
}

export function DeleteTeamDialog({ open, onOpenChange, team, onDeleteTeam }: DeleteTeamDialogProps) {
  const handleDelete = () => {
    onDeleteTeam(team._id)
    onOpenChange(false)
  }

  const hasSites = team?.assignedSites && team.assignedSites.length > 0

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Delete Team</DialogTitle>
          <DialogDescription>
            Are you sure you want to delete this team? This action cannot be undone.
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          {hasSites && (
            <Alert variant="destructive" className="mb-4">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                This team is currently assigned to {team.assignedSites.length} site(s). Deleting this team will remove
                it from all assigned sites.
              </AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <p className="text-sm font-medium">Team Details:</p>
            <p className="text-sm">
              <span className="font-medium">Name:</span> {team?.name}
            </p>
            <p className="text-sm">
              <span className="font-medium">Region:</span> {team?.region || 'N/A'}
            </p>
            <p className="text-sm">
              <span className="font-medium">Members:</span> {team?.memberIds?.length || 0}
            </p>
            {hasSites && (
              <div className="text-sm">
                <span className="font-medium">Assigned Sites:</span>
                <div className="flex flex-wrap gap-2 mt-2">
                  {team.assignedSites.map((site: string) => (
                    <Badge key={site} variant="outline">
                      {site}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={handleDelete}>
            Delete Team
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
