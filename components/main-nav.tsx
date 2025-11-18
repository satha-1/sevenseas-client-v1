"use client"

import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import {
Home,
  LayoutDashboard,
  Map,
  Settings,
  Users,
  FileText,
  BarChart3,
  ChevronRight,
  GitPullRequestCreateArrow,
  FileCheck,
  Library,
  HelpCircle,
  Briefcase,
  UserPlus,
  Coins ,
ShieldCheck,
FilePlus,
  Lock,
  UserCircle,
  CircleDollarSign,
  Signature,
  CalendarClock,
  Percent,
  User,
  DollarSign,
  HandCoins,
  TrendingUpDown ,
   TimerReset ,
   File
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/contexts/auth-context"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { useMediaQuery } from "@/hooks/use-media-query"
import type { PermissionAction } from "@/types/User"

interface MainNavProps {
  className?: string
}

export function MainNav({ className }: MainNavProps) {
  const isMobile = useMediaQuery("(max-width: 1024px)")
  if (isMobile) return null

  const pathname = usePathname()
  const { user } = useAuth()

  if (!user) return null

  // Helper: Check nested permissions
  const hasActivePermission = (module: string, submodule: string, action: PermissionAction) => {
    if (!user || !user.permissions) return false
    return !!user.permissions[module]?.[submodule]?.[action]
  }

  const navItems = [
        {
      title: "Dashboard",
      href: "/",
      icon: <LayoutDashboard className="h-5 w-5" />,
      active: pathname === "/",
      visible: hasActivePermission("main_navigation", "Dashboard", "index"),
      group: "main_navigation",
    },
    {
      title: "Analytics",
      href: "/analitics",
      icon: <BarChart3 className="h-5 w-5" />,
      active: pathname === "/analitics",
        visible: hasActivePermission("main_navigation", "Dashboard", "index"),
      group: "main_navigation",
    },
    {
      title: "Sites",
      href: "/sites",
      icon: <Map className="h-5 w-5" />,
      active: pathname === "/sites" || pathname.startsWith("/sites/"),
      visible: hasActivePermission("main_navigation", "Sites (All)", "index"),
      group: "main_navigation",
    },
    {
      title: "Property Management",
      href: "/property-management",
      icon: <Home className="h-5 w-5" />,
      active: pathname === "/property-management",
      visible: hasActivePermission("main_navigation", "Property Management", "index"),
      group: "main_navigation",
    },
    {
      title: "Discount Requests",
      href: "/discount-requests",
      icon: <Coins className="h-5 w-5" />,
      active: pathname === "/discount-requests",
      visible: hasActivePermission("main_navigation", "Discount Requests", "index"),
      group: "main_navigation",

    },
    {
      title: "Agreements",
      href: "/agreements",
      icon: <FileCheck className="h-5 w-5" />,
      active: pathname === "/agreements",
      visible: hasActivePermission("main_navigation", "Agreements", "index"),
      group: "main_navigation",
    },
     {
      title: "Quotations",
      href: "/quotations",
      icon: <FilePlus className="h-5 w-5" />,
      active: pathname === "/quotations",
      visible: hasActivePermission("main_navigation", "Agreements", "index"),
      group: "main_navigation",
    },
    {
      title: "Deed Process",
      href: "/deed",
      icon: <CalendarClock className="h-5 w-5" />,
      active: pathname === "/deed",
      visible: hasActivePermission("main_navigation", "Deed Process", "index"),
      group: "main_navigation",
    },
    {
      title: "Payments",
      href: "/payments",
      icon: <CircleDollarSign className="h-5 w-5" />,
      active: pathname === "/payments",
      visible: hasActivePermission("main_navigation", "Payments", "index"),
      group: "main_navigation",
    },
    {
      title: "Cost Management",
      href: "/cost",
      icon: <Library className="h-5 w-5" />,
      active: pathname === "/cost",
      visible: hasActivePermission("main_navigation", "Cost Management", "index"),
      group: "main_navigation",
    },

     {
      title: "Site Cost Estimation",
      href: "/site-cost-estimation",
      icon: <TrendingUpDown  className="h-5 w-5" />, 
      active: pathname === "/site-cost-estimation",
     visible: hasActivePermission("main_navigation", "Cost Management", "index"),
      group: "main_navigation",
    },
    {
      title: "Account Management",
      href: "/accounts",
      icon: <User className="h-5 w-5" />,
      active: pathname === "/accounts",
      visible: hasActivePermission("main_navigation", "Account Management", "index"),
      group: "main_navigation",
    },

    // -------- Sales Management --------
    {
      title: "Team Assignment",
      href: "/manage-sites",
      icon: <UserPlus className="h-5 w-5" />,
      active: pathname === "/manage-sites" || pathname.startsWith("/manage-sites/"),
      visible: hasActivePermission("sales_management", "Team Assignment", "index"),
      group: "sales_management",
      highlight: true,
    },
    {
      title: "Team Management",
      href: "/team-management",
      icon: <Briefcase className="h-5 w-5" />,
      active: pathname === "/team-management",
      visible: hasActivePermission("sales_management", "Team Management", "index"),
      group: "sales_management",
    },
    {
      title: "Discount Management",
      href: "/discounts",
      icon: <Percent className="h-5 w-5" />,
      active: pathname === "/discounts",
      visible: hasActivePermission("sales_management", "Discount Management", "index"),
      group: "sales_management",
    },
       
    /*{
      title: "Reports",
      href: "/reports",
      icon: <FileText className="h-5 w-5" />,
      active: pathname === "/reports",
      visible: hasActivePermission("analytics_reporting", "Reports", "index"),
      group: "analytics_reporting",
    },*/
    {
      title: "Reports",
      href: "/reports-new",
      icon: <FileText className="h-5 w-5" />,
      active: pathname === "/reports-new",
      visible: hasActivePermission("analytics_reporting", "Reports", "index"),
      group: "analytics_reporting",
    },

    {

      title: "Realtime Analysis",
      href: "/realtime-analysis",
      icon: < TimerReset  className="h-5 w-5" />,
      active: pathname === "/realtime-analysis",
      visible: hasActivePermission("analytics_reporting", "Realtime Analysis", "index"),
      group: "analytics_reporting",
    },
    
    {
      title: "User Management",
      href: "/users",
      icon: <Users className="h-5 w-5" />,
      active: pathname === "/users",
      visible: hasActivePermission("administration", "User Management", "index"),
      group: "administration",
    },
    {
      title: "Request Commission",
      href: "/request-commissions",
      icon: <GitPullRequestCreateArrow className="h-5 w-5" />,
      active: pathname === "/request-commissions",
      visible: hasActivePermission("sales_management", "Request Commission", "index"),
      group: "sales_management",
    },
    {
      title: "Commission Requests",
      href: "/commission-requests",
      icon: <Signature className="h-5 w-5" />,
      active: pathname === "/commission-requests",
      visible: hasActivePermission("sales_management", "Commission Requests", "index"),
      group: "sales_management",
    },
 {
      title: "My Commissions",
      href: "/my-commissions",
      icon: <DollarSign className="h-5 w-5" />,
      active: pathname === "/my-commissions",
      visible: hasActivePermission("sales_management", "My Commissions", "index"),
      group: "sales_management",
    },
    {
      title: "Withdrawal Requests",
      href: "/withdrawal-requests",
      icon: <HandCoins className="h-5 w-5" />,
      active: pathname === "/withdrawal-requests",
      visible: hasActivePermission("sales_management", "Withdrawal Requests", "index"),
      group: "sales_management",
    },
    {
      title: "Settings",
      href: "/settings",
      icon: <Settings className="h-5 w-5" />,
      active: pathname === "/settings",
      visible: hasActivePermission("administration", "Settings", "index"),
      group: "administration",
    },
    {
      title: "Help & Support",
      href: "/help",
      icon: <HelpCircle className="h-5 w-5" />,
      active: pathname === "/help",
      visible: hasActivePermission("support", "Help & Support", "index"),
      group: "support",
disabled: true,
    },
  ]

  const visibleNavItems = navItems.filter(item => item.visible)

  const groupedNavItems = visibleNavItems.reduce((acc, item) => {
    if (!acc[item.group]) acc[item.group] = []
    acc[item.group].push(item)
    return acc
  }, {} as Record<string, typeof navItems>)

  const groupLabels: Record<string, string> = {
    main_navigation: "Main Navigation",
    sales_management: "Sales Management",
    analytics_reporting: "Analytics & Reporting",
    administration: "Administration",
    support: "Support",
  }

  const roleBadgeColors: Record<string, string> = {
    super_admin: "bg-red-100 text-red-800 border-red-200",
    admin: "bg-orange-100 text-orange-800 border-orange-200",
    sales_manager: "bg-blue-100 text-blue-800 border-blue-200",
    assistant_sales_manager: "bg-green-100 text-green-800 border-green-200",
    sales_executive: "bg-purple-100 text-purple-800 border-purple-200",
  }

  const roleDisplayNames: Record<string, string> = {
    super_admin: "Super Admin",
    admin: "Admin",
    sales_manager: "Sales Manager",
    assistant_sales_manager: "Asst. Manager",
    sales_executive: "Sales Executive",
    recovery_officer: "Recovery Officer",
    accountant: "Accountant",
    customer: "Customer",
    legal_officer: "Legal Officer",
    assistant_accountant: "Asst. Accountant",
    development_officer: "Development Officer",
  }

  return (
    <div className={cn("flex h-screen w-64 flex-col border-r bg-background shadow-sm overflow-hidden", className)}>
      {/* Header */}
      <div className="flex h-16 items-center border-b px-6">
        <Image src="/logo.png" alt="Seven Seas Lands" width={35} height={35} className="mr-2 h-7 w-7 rounded-full" />
        <span className="font-semibold">Sevenseas Admin</span>
      </div>

      {/* User info */}
      <div className="border-b px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="relative h-10 w-10 overflow-hidden rounded-full bg-muted">
            {user.avatar && <img src={user.avatar} alt={user.name} className="h-full w-full object-cover" />}
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="truncate text-sm font-medium">{user.name}</p>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          </div>
        </div>
        <div className="mt-2">
          <Badge variant="outline" className={cn("w-full justify-center", roleBadgeColors[user.role])}>
            {roleDisplayNames[user.role]}
          </Badge>
        </div>
      </div>

      {/* Navigation */}
      <ScrollArea className="flex-1 px-2 overflow-y-auto">
        <nav className="grid gap-1 p-2">
          {Object.entries(groupedNavItems).map(([group, items], groupIndex) => (
            <div key={group} className="mb-4">
              {groupIndex > 0 && <Separator className="my-4" />}
              <div className="mb-2 px-3">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  {groupLabels[group]}
                </p>
              </div>
              <div className="grid gap-1">
                {items.map(item => (
                  <Button
                    key={item.href}
                    variant={item.active ? "secondary" : "ghost"}
                    className={cn(
                      "justify-start h-10 px-3 py-6",
                      item.active
                        ? "bg-primary/10 text-primary font-medium"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/50",
                      item.highlight && !item.active && "text-foreground font-semibold"
                    )}
                    asChild
                  >
                    <Link href={item.href}>
                      <div className="flex items-center gap-2">
                        {item.icon}
                        <span>{item.title}</span>
                        {item.disabled && <ChevronRight className="ml-auto h-4 w-4 text-muted-foreground" />}
                      </div>
                    </Link>
                  </Button>
                ))}
              </div>
            </div>
          ))}
        </nav>
      </ScrollArea>

      {/* Footer */}
      <div className="border-t p-4">
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">Admin Portal</span>
          <Badge variant="outline" className="text-xs bg-primary/5 text-primary">
            v1.2.0
          </Badge>
        </div>
      </div>
    </div>
  )
}