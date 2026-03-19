"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  Search,
  Zap,
  FileText,
  BarChart2,
  User,
  Settings,
  Bell,
  CreditCard,
  Briefcase,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useUserStore } from "@/store/userStore"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"

interface SidebarProps {
  isOpen: boolean
  onClose: () => void
}

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/jobs", label: "Find Jobs", icon: Search },
  { href: "/dashboard/auto-apply", label: "Auto Apply", icon: Zap },
  { href: "/dashboard/applications", label: "Applications", icon: FileText },
  { href: "/dashboard/analytics", label: "Analytics", icon: BarChart2 },
  { href: "/dashboard/profile", label: "Profile", icon: User },
  { href: "/dashboard/preferences", label: "Preferences", icon: Settings },
  { href: "/dashboard/notifications", label: "Notifications", icon: Bell, showBadge: true },
  { href: "/dashboard/billing", label: "Billing", icon: CreditCard },
]

const tierLabel: Record<string, string> = {
  free: "Free",
  pro: "Pro",
  unlimited: "Unlimited",
}

const tierVariant: Record<string, "outline" | "default" | "success"> = {
  free: "outline",
  pro: "default",
  unlimited: "success",
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const pathname = usePathname()
  const { profile, unreadCount } = useUserStore()

  const initials = profile?.full_name
    ? profile.full_name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "U"

  const tier = profile?.subscription_tier ?? "free"

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-surface border-r border-border transition-transform duration-300 ease-in-out",
          "lg:relative lg:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Header */}
        <div className="flex h-16 items-center justify-between px-4 border-b border-border">
          <Link href="/dashboard" className="flex items-center gap-2 font-bold text-foreground text-lg">
            <Briefcase className="h-6 w-6 text-primary" />
            <span>HuntJob</span>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-1">
          {navItems.map(({ href, label, icon: Icon, showBadge }) => {
            const isActive =
              href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(href)

            return (
              <Link
                key={href}
                href={href}
                onClick={onClose}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-surface-hover hover:text-foreground"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="flex-1">{label}</span>
                {showBadge && unreadCount > 0 && (
                  <Badge variant="destructive" className="ml-auto h-5 min-w-[20px] px-1.5 text-xs">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </Badge>
                )}
              </Link>
            )
          })}
        </nav>

        {/* Footer */}
        <div className="border-t border-border p-4 space-y-3">
          <div className="flex items-center gap-2">
            <Badge variant={tierVariant[tier] as "outline" | "default" | "success"} className="text-xs">
              {tierLabel[tier]}
            </Badge>
            {profile && (
              <span className="text-xs text-muted-foreground">
                {profile.applications_used}/{profile.applications_limit} used
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <Avatar className="h-8 w-8">
              <AvatarImage src={profile?.avatar_url ?? undefined} alt={profile?.full_name ?? "User"} />
              <AvatarFallback className="text-xs">{initials}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-foreground">
                {profile?.full_name ?? "User"}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {profile?.email ?? ""}
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
