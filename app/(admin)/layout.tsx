"use client"

import { useEffect, useState } from "react"
import { useRouter, usePathname } from "next/navigation"
import Link from "next/link"
import { ShieldAlert, LayoutDashboard, CreditCard, Users, LogOut, Briefcase } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

const adminNav = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/payments", label: "Payments", icon: CreditCard },
  { href: "/admin/users", label: "Users", icon: Users },
]

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const [isLoading, setIsLoading] = useState(true)
  const [adminName, setAdminName] = useState("")

  useEffect(() => {
    async function checkAdmin() {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.replace("/login"); return }

      const { data: profile } = await supabase
        .from("profiles")
        .select("is_admin, full_name")
        .eq("id", user.id)
        .single() as { data: { is_admin: boolean; full_name: string | null } | null; error: unknown }

      if (!profile?.is_admin) { router.replace("/dashboard"); return }
      setAdminName(profile.full_name ?? "Admin")
      setIsLoading(false)
    }
    checkAdmin()
  }, [router])

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/login")
  }

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="space-y-3 w-64">
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-background">
      {/* Admin Sidebar */}
      <aside className="flex w-56 shrink-0 flex-col bg-surface border-r border-border">
        <div className="flex h-14 items-center gap-2 px-4 border-b border-border">
          <ShieldAlert className="h-5 w-5 text-primary" />
          <span className="font-bold text-foreground text-sm">Admin Panel</span>
        </div>

        <nav className="flex-1 py-3 px-2 space-y-1">
          {adminNav.map(({ href, label, icon: Icon }) => {
            const isActive = href === "/admin" ? pathname === "/admin" : pathname.startsWith(href)
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-surface hover:text-foreground"
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            )
          })}
        </nav>

        <div className="border-t border-border p-3 space-y-2">
          <Button variant="ghost" size="sm" className="w-full justify-start gap-2 text-xs" asChild>
            <Link href="/dashboard">
              <Briefcase className="h-3.5 w-3.5" />
              Back to App
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start gap-2 text-xs text-destructive hover:text-destructive"
            onClick={handleSignOut}
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign out
          </Button>
          <p className="text-xs text-muted-foreground px-1 truncate">Logged in as {adminName}</p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto bg-background p-6">{children}</main>
    </div>
  )
}
