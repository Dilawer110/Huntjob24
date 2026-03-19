export const dynamic = "force-dynamic"

import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { FileText, MessageSquare, TrendingUp, Target } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { MetricCard } from "@/components/analytics/MetricCard"
import { ApplicationsChart } from "@/components/analytics/ApplicationsChart"
import { StatusDonutChart } from "@/components/analytics/StatusDonutChart"
import { AIInsightsPanel } from "@/components/analytics/AIInsightsPanel"
import type { Metadata } from "next"
import type { ApplicationRow } from "@/types/database.types"

export const metadata: Metadata = {
  title: "Analytics",
  description: "View your job search analytics and performance metrics",
}

export default async function AnalyticsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const [
    { count: totalApps },
    { count: interviewCount },
    { count: offerCount },
    { data: allApps },
  ] = await Promise.all([
    supabase
      .from("applications")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id),
    supabase
      .from("applications")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("status", "interview"),
    supabase
      .from("applications")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("status", "offer"),
    supabase
      .from("applications")
      .select("status, match_score, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }) as unknown as Promise<{ data: Pick<ApplicationRow, "status" | "match_score" | "created_at">[] | null; error: unknown }>,
  ])

  const total = totalApps ?? 0
  const interviews = interviewCount ?? 0
  const offers = offerCount ?? 0
  const interviewRate = total > 0 ? Math.round((interviews / total) * 100) : 0
  const offerRate = total > 0 ? Math.round((offers / total) * 100) : 0
  const avgMatchScore =
    allApps && allApps.length > 0
      ? Math.round(
          allApps
            .filter((a) => a.match_score != null)
            .reduce((sum, a) => sum + (a.match_score ?? 0), 0) /
            Math.max(allApps.filter((a) => a.match_score != null).length, 1)
        )
      : 0

  // Status breakdown for donut chart
  const statusCounts: Record<string, number> = {}
  const COLOR_MAP: Record<string, string> = {
    applied: "hsl(var(--primary))",
    under_review: "hsl(var(--warning))",
    interview: "hsl(var(--success))",
    offer: "#22c55e",
    rejected: "hsl(var(--destructive))",
    queued: "hsl(var(--muted-foreground))",
  }
  for (const app of allApps ?? []) {
    statusCounts[app.status] = (statusCounts[app.status] ?? 0) + 1
  }

  const donutData = Object.entries(statusCounts)
    .filter(([key]) => key !== "withdrawn")
    .map(([status, count]) => ({
      name: status.replace("_", " ").replace(/\b\w/g, (c) => c.toUpperCase()),
      value: count,
      color: COLOR_MAP[status] ?? "#888",
    }))

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Analytics</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Track your job search performance and get AI-powered insights.
        </p>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          label="Total Applications"
          value={total}
          icon={FileText}
          iconColor="text-primary"
          iconBg="bg-primary/10"
          description="All time"
        />
        <MetricCard
          label="Interview Rate"
          value={`${interviewRate}%`}
          icon={MessageSquare}
          iconColor="text-success"
          iconBg="bg-success/10"
          description={`${interviews} interviews`}
        />
        <MetricCard
          label="Offer Rate"
          value={`${offerRate}%`}
          icon={TrendingUp}
          iconColor="text-warning"
          iconBg="bg-warning/10"
          description={`${offers} offers received`}
        />
        <MetricCard
          label="Avg Match Score"
          value={avgMatchScore > 0 ? `${avgMatchScore}%` : "N/A"}
          icon={Target}
          iconColor="text-accent"
          iconBg="bg-accent/10"
          description="Across all applications"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-surface border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Applications Over Time</CardTitle>
          </CardHeader>
          <CardContent>
            <ApplicationsChart />
          </CardContent>
        </Card>

        <Card className="bg-surface border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Application Status Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <StatusDonutChart data={donutData.length > 0 ? donutData : undefined} />
          </CardContent>
        </Card>
      </div>

      {/* AI Insights */}
      <Card className="bg-surface border-border">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold">AI Recommendations</CardTitle>
        </CardHeader>
        <CardContent>
          <AIInsightsPanel />
        </CardContent>
      </Card>
    </div>
  )
}
