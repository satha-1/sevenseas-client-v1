"use client"

import { X } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

interface ClientFilterBadgeProps {
  label: string
  value: string
  onRemove: () => void
}

export function ClientFilterBadge({ label, value, onRemove }: ClientFilterBadgeProps) {
  return (
    <Badge variant="outline" className="flex items-center gap-1 bg-muted/40 hover:bg-muted/60">
      <span className="text-xs font-medium text-muted-foreground">{label}:</span>
      <span className="text-xs">{value}</span>
      <Button
        variant="ghost"
        size="icon"
        className="h-4 w-4 rounded-full p-0 text-muted-foreground hover:bg-muted"
        onClick={onRemove}
      >
        <X className="h-3 w-3" />
        <span className="sr-only">Remove {label} filter</span>
      </Button>
    </Badge>
  )
}
