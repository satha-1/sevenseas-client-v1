"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import type { LucideIcon } from "lucide-react"
import { TooltipProvider } from "@/components/ui/tooltip" // Import TooltipProvider

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

interface NavItemProps {
  href: string
  title: string
  icon: LucideIcon
  isCollapsed: boolean
  disabled?: boolean
}

export function NavItem({ href, title, icon: Icon, isCollapsed, disabled }: NavItemProps) {
  const pathname = usePathname()
  const isActive = pathname === href

  const NavContent = (
    <Button
      variant={isActive ? "secondary" : "ghost"}
      className={cn(
        "w-full justify-start",
        isActive ? "bg-accent text-accent-foreground" : "transparent",
        disabled && "cursor-not-allowed opacity-60",
      )}
      disabled={disabled}
    >
      <Icon className={cn("h-5 w-5", isCollapsed ? "mr-0" : "mr-2")} />
      {!isCollapsed && <span>{title}</span>}
    </Button>
  )

  return (
    <TooltipProvider>
      {" "}
      {/* Wrap the component in TooltipProvider */}
      {disabled ? (
        isCollapsed ? (
          <Tooltip delayDuration={0}>
            <TooltipTrigger asChild>{NavContent}</TooltipTrigger>
            <TooltipContent side="right" className="flex items-center gap-4">
              {title}
            </TooltipContent>
          </Tooltip>
        ) : (
          NavContent
        )
      ) : isCollapsed ? (
        <Tooltip delayDuration={0}>
          <TooltipTrigger asChild>
            <Link href={href} className="w-full">
              {NavContent}
            </Link>
          </TooltipTrigger>
          <TooltipContent side="right" className="flex items-center gap-4">
            {title}
          </TooltipContent>
        </Tooltip>
      ) : (
        <Link href={href} className="w-full">
          {NavContent}
        </Link>
      )}
    </TooltipProvider>
  )
}
