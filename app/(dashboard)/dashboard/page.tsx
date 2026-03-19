export const dynamic = "force-dynamic"

import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import Link from "next/link"
import {
  Briefcase,
  FileText,
  BarChart2,
  Zap,
  Clock,
  CheckCircle,
  MessageSquare,
  TrendingUp,
  ArrowRight,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { formatDate } from "@/lib/utils"
import type { ApplicationStatus } from "@/types/database.types"

const statusConfig: Record<ApplicationStatus, { label: string; color: string }> = {
  queued: { label: "Queued", color: "bg-muted text-muted-foreground" },
  applied: { label: "Applied", color: "bg-primary/10 text-primary" },
  under_review: { label: "Under Review", color: "bg-warning/10 text-warning" },
  interview: { label: "Interview", color: "bg-success/10 text-success" },
  rejected: { label: "Rejected", color: "bg-destructive/10 text-destructive" },
  offer: { label: "Offer!", color: "bg-success text-success-foreground" },
  withdrawn: { label: "Withdrawn", color: "bg-muted text-muted-foreground" },
}

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const [profileRes, applicationsRes, notificationsRes] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).single(),
    supabase
      .from("applications")
      .select("*, job_listings(*)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("notifications")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(5),
  ])

  const profile = profileRes.data
  const applications = applicationsRes.data ?? []
  const notifications = notificationsRes.data ?? []

  // Stats
  const { count: totalApps } = await supabase
    .from("applications")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id)

  const { count: interviewCount } = await supabase
    .from("applications")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("status", "interview")

  const { count: offerCount } = await supabase
    .from("applications")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("status", "offer")

  const stats = [
    {
      label: "Total Applications",
      value: totalApps ?? 0,
      icon: FileText,
      color: "text-primary",
      bg: "bg-primary/10",
    },
    {
      label: "Interviews",
      value: interviewCount ?? 0,
      icon: MessageSquare,
      color: "text-success",
      bg: "bg-success/10",
    },
    {
      label: "Offers",
      value: offerCount ?? 0,
      icon: CheckCircle,
      color: "text-warning",
      bg: "bg-warning/10",
    },
    {
      label: "Plan Usage",
      value: `${profile?.applications_used ?? 0}/${profile?.applications_limit ?? 5}`,
      icon: TrendingUp,
      color: "text-accent",
      bg: "bg-accent/10",
    },
  ]

  const firstName = profile?.full_name?.split(" ")[0] ?? "there"

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Welcome back, {firstName}! 👋
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Here&apos;s what&apos;s happening with your job search today.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge
            variant={profile?.subscription_tier === "free" ? "outline" : "default"}
            className="capitalize"
          >
            {profile?.subscription_tier ?? "free"} plan
          </Badge>
          {profile?.subscription_tier === "free" && (
            <Button size="sm" asChild>
              <Link href="/pricing">Upgrade</Link>
            </Button>
          )}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color, bg }) => (
          <Card key={label} className="bg-surface border-border">
            <CardContent className="pt-5 pb-5">
              <div className="flex items-center gap-3">
                <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${bg}`}>
                  <Icon className={`h-5 w-5 ${color}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{value}</p>
                  <p className="text-xs text-muted-foreground">{label}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Applications */}
        <div className="lg:col-span-2">
          <Card className="bg-surface border-border">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-semibold">Recent Applications</CardTitle>
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/dashboard/applications">
                    View all
                    <ArrowRight className="ml-1 h-3 w-3" />
                  </Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {applications.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                  <Briefcase className="h-10 w-10 text-muted-foreground/40 mb-3" />
                  <p className="text-sm font-medium text-foreground">No applications yet</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Start by finding jobs that match your profile.
                  </p>
                  <Button size="sm" className="mt-4" asChild>
                    <Link href="/dashboard/jobs">Find Jobs</Link>
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {applications.map((app) => {
                    const job = (app as { job_listings: { title: string; company: string } | null }).job_listings
                    const config = statusConfig[app.status as ApplicationStatus]
                    return (
                      <div
                        key={app.id}
                        className="flex items-center gap-3 p-3 rounded-lg bg-background border border-border"
                      >
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground truncate">
                            {job?.title ?? "Unknown Role"}
                          </p>
                          <p className="text-xs text-muted-foreground truncate">
                            {job?.company ?? "Unknown Company"}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {app.match_score && (
                            <span className="text-xs text-muted-foreground">{app.match_score}%</span>
                          )}
                          <Badge className={`text-xs ${config.color}`} variant="outline">
                            {config.label}
                          </Badge>
                          <span className="text-xs text-muted-foreground hidden sm:block">
                            {formatDate(app.created_at)}
                          </span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar: Notifications + Quick Actions */}
        <div className="space-y-4">
          {/* Quick Actions */}
          <Card className="bg-surface border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start gap-2" asChild>
                <Link href="/dashboard/jobs">
                  <Briefcase className="h-4 w-4 text-primary" />
                  Find Jobs
                </Link>
              </Button>
              <Button variant="outline" className="w-full justify-start gap-2" asChild>
                <Link href="/dashboard/apply">
                  <Zap className="h-4 w-4 text-primary" />
                  Auto Apply Settings
                </Link>
              </Button>
              <Button variant="outline" className="w-full justify-start gap-2" asChild>
                <Link href="/dashboard/analytics">
                  <BarChart2 className="h-4 w-4 text-primary" />
                  View Analytics
                </Link>
              </Button>
            </CardContent>
          </Card>

          {/* Recent Notifications */}
          <Card className="bg-surface border-border">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-semibold">Notifications</CardTitle>
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/dashboard/notifications">View all</Link>
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {notifications.length === 0 ? (
                <div className="text-center py-6">
                  <Clock className="h-8 w-8 text-muted-foreground/40 mx-auto mb-2" />
                  <p className="text-xs text-muted-foreground">No notifications yet</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {notifications.map((notif) => (
                    <div
                      key={notif.id}
                      className={`p-3 rounded-lg border ${
                        !notif.is_read
                          ? "bg-primary/5 border-primary/20"
                          : "bg-background border-border"
                      }`}
                    >
                      <p className="text-xs font-medium text-foreground">{notif.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                        {notif.message}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
