export const dynamic = "force-dynamic"

import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { PaymentVerificationTable } from "@/components/admin/PaymentVerificationTable"
import { Badge } from "@/components/ui/badge"
import type { Metadata } from "next"
import type { PaymentStatus, ProfileRow } from "@/types/database.types"

export const metadata: Metadata = { title: "Payment Verification - Admin" }

const STATUS_FILTERS: { value: string; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "verified", label: "Verified" },
  { value: "rejected", label: "Rejected" },
]

export default async function AdminPaymentsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: adminCheck } = await supabase
    .from("profiles")
    .select("is_admin")
    .eq("id", user.id)
    .single() as { data: Pick<ProfileRow, "is_admin"> | null; error: unknown }
  if (!adminCheck?.is_admin) redirect("/dashboard")

  const params = await searchParams
  const statusFilter = params.status ?? "pending"

  let query = supabase
    .from("payment_submissions")
    .select("*")
    .order("created_at", { ascending: false })

  if (statusFilter !== "all") {
    query = query.eq("status", statusFilter as PaymentStatus)
  }

  const { data: payments } = await query

  const { count: pendingCount } = await supabase
    .from("payment_submissions")
    .select("*", { count: "exact", head: true })
    .eq("status", "pending")

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Payment Verification</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Review and approve payment submissions from users.
          </p>
        </div>
        {(pendingCount ?? 0) > 0 && (
          <Badge variant="outline" className="text-warning border-warning/30 text-sm px-3 py-1">
            {pendingCount} pending
          </Badge>
        )}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {STATUS_FILTERS.map(({ value, label }) => (
          <a
            key={value}
            href={`/admin/payments?status=${value}`}
            className={`rounded-full px-4 py-1.5 text-xs font-medium border transition-colors ${
              statusFilter === value
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-surface border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            {label}
          </a>
        ))}
      </div>

      <PaymentVerificationTable payments={payments ?? []} />
    </div>
  )
}
