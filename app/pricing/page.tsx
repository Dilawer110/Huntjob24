import type { Metadata } from "next"
import Link from "next/link"
import { CheckCircle, ArrowRight, Smartphone, CreditCard } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { PAYMENT_PLANS, PAYMENT_METHODS } from "@/types/payment.types"

export const metadata: Metadata = {
  title: "Pricing",
  description: "Choose the HuntJob plan that fits your job search. Pay via JazzCash, Easypaisa, SadaPay, or PayPak.",
}

const comparisonFeatures = [
  { feature: "Monthly applications", free: "5", pro: "100", unlimited: "Unlimited" },
  { feature: "Job search & browsing", free: true, pro: true, unlimited: true },
  { feature: "Application tracking", free: true, pro: true, unlimited: true },
  { feature: "Basic profile", free: true, pro: true, unlimited: true },
  { feature: "AI match scoring", free: false, pro: true, unlimited: true },
  { feature: "Auto-apply", free: false, pro: true, unlimited: true },
  { feature: "AI cover letters", free: false, pro: true, unlimited: true },
  { feature: "AI resume tailoring", free: false, pro: true, unlimited: true },
  { feature: "Advanced filters", free: false, pro: true, unlimited: true },
  { feature: "Analytics dashboard", free: false, pro: true, unlimited: true },
  { feature: "Bulk auto-apply", free: false, pro: false, unlimited: true },
  { feature: "AI profile tips", free: false, pro: false, unlimited: true },
  { feature: "Priority queue", free: false, pro: false, unlimited: true },
  { feature: "Dedicated support", free: false, pro: false, unlimited: true },
  { feature: "Early access features", free: false, pro: false, unlimited: true },
]

function FeatureCell({ value }: { value: string | boolean }) {
  if (typeof value === "boolean") {
    return value ? (
      <CheckCircle className="h-4 w-4 text-success mx-auto" />
    ) : (
      <span className="text-muted-foreground/40 text-lg mx-auto block text-center">—</span>
    )
  }
  return <span className="text-foreground text-sm font-medium text-center block">{value}</span>
}

export default function PricingPage() {
  const proPlan = PAYMENT_PLANS.find((p) => p.id === "pro")!
  const unlimitedPlan = PAYMENT_PLANS.find((p) => p.id === "unlimited")!

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <div className="border-b border-border bg-surface/50 py-16 px-4 text-center">
        <Badge variant="outline" className="mb-4 text-primary border-primary/30">Transparent Pricing</Badge>
        <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-4">
          Simple, honest pricing
        </h1>
        <p className="max-w-2xl mx-auto text-muted-foreground text-lg">
          Start free, upgrade when you&apos;re ready. Pay using popular Pakistani payment methods.
          No hidden fees, no surprises.
        </p>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Plan Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-20">
          {PAYMENT_PLANS.map((plan) => (
            <Card
              key={plan.id}
              className={`relative bg-surface border-border flex flex-col ${
                plan.is_popular ? "border-primary ring-1 ring-primary" : ""
              }`}
            >
              {plan.is_popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge className="px-3 py-1">Most Popular</Badge>
                </div>
              )}
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                    {plan.name}
                  </p>
                </div>
                {plan.pricing.length > 0 ? (
                  <div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-bold text-foreground">
                        PKR {plan.pricing[0].amount.toLocaleString()}
                      </span>
                      <span className="text-sm text-muted-foreground">/mo</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      ~${Math.round(plan.pricing[0].amount / 280)}/mo USD
                    </p>
                  </div>
                ) : (
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-bold text-foreground">PKR 0</span>
                    <span className="text-sm text-muted-foreground">/mo</span>
                  </div>
                )}
                <p className="text-sm text-muted-foreground mt-2">{plan.description}</p>
                <p className="text-xs font-medium text-primary mt-1">
                  {typeof plan.applications_per_month === "number"
                    ? `${plan.applications_per_month} applications/month`
                    : "Unlimited applications/month"}
                </p>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col gap-4">
                <ul className="space-y-2">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-sm">
                      <CheckCircle className="h-4 w-4 text-success shrink-0 mt-0.5" />
                      <span className="text-muted-foreground">{feature}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-auto pt-4">
                  {plan.id === "free" ? (
                    <Button variant="outline" className="w-full" asChild>
                      <Link href="/register">Get Started Free</Link>
                    </Button>
                  ) : (
                    <Button
                      variant={plan.is_popular ? "default" : "outline"}
                      className="w-full"
                      asChild
                    >
                      <Link href="/payment/submit">
                        Get {plan.name}
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Feature Comparison Table */}
        <div className="mb-20">
          <h2 className="text-2xl font-bold text-foreground mb-8 text-center">Full feature comparison</h2>
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full">
              <thead>
                <tr className="bg-surface border-b border-border">
                  <th className="text-left px-6 py-4 text-sm font-semibold text-muted-foreground w-1/2">Feature</th>
                  <th className="px-4 py-4 text-center text-sm font-semibold text-muted-foreground">Free</th>
                  <th className="px-4 py-4 text-center text-sm font-semibold text-primary">Pro</th>
                  <th className="px-4 py-4 text-center text-sm font-semibold text-muted-foreground">Unlimited</th>
                </tr>
              </thead>
              <tbody>
                {comparisonFeatures.map((row, i) => (
                  <tr
                    key={row.feature}
                    className={`border-b border-border/50 ${i % 2 === 0 ? "bg-background" : "bg-surface/30"}`}
                  >
                    <td className="px-6 py-3 text-sm text-foreground">{row.feature}</td>
                    <td className="px-4 py-3"><FeatureCell value={row.free} /></td>
                    <td className="px-4 py-3 bg-primary/5"><FeatureCell value={row.pro} /></td>
                    <td className="px-4 py-3"><FeatureCell value={row.unlimited} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Payment Instructions */}
        <div className="mb-16">
          <h2 className="text-2xl font-bold text-foreground mb-4 text-center">How to pay</h2>
          <p className="text-center text-muted-foreground mb-10">
            We accept all major Pakistani payment methods. After payment, submit your transaction ID for verification.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {PAYMENT_METHODS.map((method) => {
              const proPrice = proPlan.pricing.find((p) => p.method === method.id)
              const unlimitedPrice = unlimitedPlan.pricing.find((p) => p.method === method.id)

              return (
                <Card key={method.id} className="bg-surface border-border">
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                        <Smartphone className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-semibold text-foreground text-sm">{method.name}</p>
                        <p className="text-xs text-muted-foreground">{method.description}</p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {proPrice && (
                      <div className="rounded-lg bg-background p-3">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-medium text-muted-foreground">Account</span>
                          <Badge variant="outline" className="text-xs">Pro</Badge>
                        </div>
                        <p className="text-sm font-mono text-foreground">{proPrice.account_number}</p>
                        <p className="text-xs text-muted-foreground mt-1">{proPrice.account_title}</p>
                        <Separator className="my-2" />
                        <p className="text-xs font-semibold text-primary">
                          PKR {proPrice.amount.toLocaleString()}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">{proPrice.instructions}</p>
                      </div>
                    )}
                    {unlimitedPrice && (
                      <div className="rounded-lg bg-background p-3">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-medium text-muted-foreground">Account</span>
                          <Badge variant="outline" className="text-xs">Unlimited</Badge>
                        </div>
                        <p className="text-sm font-mono text-foreground">{unlimitedPrice.account_number}</p>
                        <p className="text-xs text-muted-foreground mt-1">{unlimitedPrice.account_title}</p>
                        <Separator className="my-2" />
                        <p className="text-xs font-semibold text-primary">
                          PKR {unlimitedPrice.amount.toLocaleString()}
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>

        {/* CTA */}
        <div className="text-center rounded-2xl bg-surface border border-border p-10">
          <CreditCard className="h-10 w-10 text-primary mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-foreground mb-3">Ready to upgrade?</h3>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">
            Make your payment using any of the methods above, then submit your transaction details for quick verification.
          </p>
          <Button size="lg" asChild>
            <Link href="/payment/submit">
              Submit Payment
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <p className="text-xs text-muted-foreground mt-4">
            Payments are typically verified within 2–6 hours during business hours.
          </p>
        </div>
      </div>
    </div>
  )
}
