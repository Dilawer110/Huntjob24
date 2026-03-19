export const dynamic = "force-dynamic"

import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import Link from "next/link"
import { CreditCard, ArrowRight, CheckCircle, Clock, XCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { formatDate } from "@/lib/utils"
import { PAYMENT_PLANS } from "@/types/payment.types"
import type { Metadata } from "next"
import type { PaymentStatus, SubscriptionTier, ProfileRow, PaymentSubmissionRow } from "@/types/database.types"

export const metadata: Metadata = {
  title: "Billing",
  description: "Manage your HuntJob subscription and payment history",
}

const statusConfig: Record<PaymentStatus, { label: string; icon: typeof CheckCircle; className: string }> = {
  pending: { label: "Pending", icon: Clock, className: "text-warning" },
  verified: { label: "Verified", icon: CheckCircle, className: "text-success" },
  rejected: { label: "Rejected", icon: XCircle, className: "text-destructive" },
}

const tierColors: Record<SubscriptionTier, string> = {
  free: "bg-muted text-muted-foreground",
  pro: "bg-primary text-primary-foreground",
  unlimited: "bg-success text-success-foreground",
}

export default async function BillingPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const [profileRes, paymentsRes] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).single() as unknown as Promise<{ data: ProfileRow | null; error: unknown }>,
    supabase
      .from("payment_submissions")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }) as unknown as Promise<{ data: PaymentSubmissionRow[] | null; error: unknown }>,
  ])

  const profile = profileRes.data
  const payments = paymentsRes.data ?? []
  const currentPlan = PAYMENT_PLANS.find((p) => p.id === (profile?.subscription_tier ?? "free"))
  const tier = profile?.subscription_tier ?? "free"

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Billing</h1>
        <p className="text-muted-foreground text-sm mt-1">Manage your subscription and view payment history.</p>
      </div>

      {/* Current Plan */}
      <Card className="bg-surface border-border">
        <CardHeader className="pb-4">
          <CardTitle className="text-base flex items-center gap-2">
            <CreditCard className="h-4 w-4 text-primary" />
            Current Subscription
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-lg font-bold text-foreground capitalize">{tier} Plan</span>
                <Badge className={tierColors[tier]}>{tier.toUpperCase()}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">{currentPlan?.description}</p>
            </div>
            {tier !== "unlimited" && (
              <Button size="sm" asChild>
                <Link href="/pricing">
                  Upgrade
                  <ArrowRight className="ml-1 h-3.5 w-3.5" />
                </Link>
              </Button>
            )}
          </div>

          {profile && (
            <div className="rounded-lg bg-background border border-border p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-muted-foreground">Applications Used</span>
                <span className="text-xs font-bold text-foreground">
                  {profile.applications_used} / {profile.applications_limit}
                </span>
              </div>
              <div className="h-2 rounded-full bg-border overflow-hidden">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{
                    width: `${Math.min(
                      (profile.applications_used / Math.max(profile.applications_limit, 1)) * 100,
                      100
                    )}%`,
                  }}
                />
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                {Math.max(profile.applications_limit - profile.applications_used, 0)} applications remaining this month
              </p>
            </div>
          )}

          {currentPlan && currentPlan.features.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Included features</p>
              <ul className="space-y-1">
                {currentPlan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CheckCircle className="h-3.5 w-3.5 text-success shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Upgrade Options */}
      {tier === "free" && (
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="pt-5 pb-5">
            <div className="flex items-center gap-4">
              <div>
                <p className="font-semibold text-foreground mb-1">Unlock AI Features</p>
                <p className="text-sm text-muted-foreground">
                  Upgrade to Pro for AI cover letters, auto-apply, and 100 applications/month.
                </p>
              </div>
              <Button className="shrink-0" asChild>
                <Link href="/payment/submit">Upgrade Now</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Payment History */}
      <Card className="bg-surface border-border">
        <CardHeader className="pb-4">
          <CardTitle className="text-base">Payment History</CardTitle>
        </CardHeader>
        <CardContent>
          {payments.length === 0 ? (
            <div className="text-center py-8">
              <CreditCard className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">No payments yet.</p>
              <Button size="sm" variant="outline" className="mt-3" asChild>
                <Link href="/payment/submit">Make a payment</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {payments.map((payment) => {
                const config = statusConfig[payment.status]
                const Icon = config.icon

                return (
                  <div
                    key={payment.id}
                    className="flex items-center gap-4 rounded-lg bg-background border border-border p-4"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-sm font-semibold text-foreground capitalize">
                          {payment.plan} Plan
                        </p>
                        <Badge variant="outline" className={`text-xs ${config.className}`}>
                          <Icon className="h-3 w-3 mr-1" />
                          {config.label}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        PKR {payment.amount.toLocaleString()} via {payment.payment_method}
                        {payment.transaction_id ? ` · TXN: ${payment.transaction_id}` : ""}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {formatDate(payment.created_at)}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <p className="text-xs text-muted-foreground text-center">
        Need help?{" "}
        <a href="mailto:support@huntjob.app" className="text-primary hover:underline">
          Contact support
        </a>
      </p>
    </div>
  )
}
