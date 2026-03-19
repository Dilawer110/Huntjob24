export const dynamic = "force-dynamic"

import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Users, CreditCard, CheckCircle, Clock } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import type { Metadata } from "next"
import type { ProfileRow } from "@/types/database.types"

export const metadata: Metadata = {
  title: "Admin Overview",
}

export default async function AdminPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: adminCheck } = await supabase
    .from("profiles")
    .select("is_admin")
    .eq("id", user.id)
    .single() as { data: Pick<ProfileRow, "is_admin"> | null; error: unknown }

  if (!adminCheck?.is_admin) redirect("/dashboard")

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const [
    { count: totalUsers },
    { count: pendingPayments },
    { count: verifiedToday },
    { count: totalPayments },
  ] = await Promise.all([
    supabase.from("profiles").select("*", { count: "exact", head: true }),
    supabase
      .from("payment_submissions")
      .select("*", { count: "exact", head: true })
      .eq("status", "pending"),
    supabase
      .from("payment_submissions")
      .select("*", { count: "exact", head: true })
      .eq("status", "verified")
      .gte("verified_at", today.toISOString()),
    supabase.from("payment_submissions").select("*", { count: "exact", head: true }),
  ])

  const stats = [
    {
      label: "Total Users",
      value: totalUsers ?? 0,
      icon: Users,
      color: "text-primary",
      bg: "bg-primary/10",
    },
    {
      label: "Pending Payments",
      value: pendingPayments ?? 0,
      icon: Clock,
      color: "text-warning",
      bg: "bg-warning/10",
    },
    {
      label: "Verified Today",
      value: verifiedToday ?? 0,
      icon: CheckCircle,
      color: "text-success",
      bg: "bg-success/10",
    },
    {
      label: "Total Payments",
      value: totalPayments ?? 0,
      icon: CreditCard,
      color: "text-accent",
      bg: "bg-accent/10",
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Admin Overview</h1>
        <p className="text-muted-foreground text-sm mt-1">Platform statistics and quick actions.</p>
      </div>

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

      {pendingPayments != null && pendingPayments > 0 && (
        <Card className="bg-warning/5 border-warning/20">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-3">
              <Clock className="h-5 w-5 text-warning shrink-0" />
              <div>
                <p className="text-sm font-semibold text-foreground">
                  {pendingPayments} payment{pendingPayments !== 1 ? "s" : ""} awaiting review
                </p>
                <p className="text-xs text-muted-foreground">
                  Review and verify pending payment submissions from users.
                </p>
              </div>
              <a
                href="/admin/payments"
                className="ml-auto shrink-0 text-xs font-medium text-warning hover:underline"
              >
                Review now →
              </a>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
