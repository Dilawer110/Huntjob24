export const dynamic = "force-dynamic"

import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Search } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { formatDate } from "@/lib/utils"
import type { Metadata } from "next"
import type { ProfileRow } from "@/types/database.types"
import type { SubscriptionTier } from "@/types/database.types"

export const metadata: Metadata = { title: "User Management - Admin" }

const tierConfig: Record<SubscriptionTier, string> = {
  free: "bg-muted text-muted-foreground border-muted",
  pro: "bg-primary/10 text-primary border-primary/30",
  unlimited: "bg-success/10 text-success border-success/30",
}

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: adminCheck } = await supabase
    .from("profiles").select("is_admin").eq("id", user.id).single() as { data: Pick<ProfileRow, "is_admin"> | null; error: unknown }
  if (!adminCheck?.is_admin) redirect("/dashboard")

  const params = await searchParams
  const query = params.q ?? ""

  let dbQuery = supabase
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false })

  if (query) {
    dbQuery = dbQuery.or(
      `full_name.ilike.%${query}%,email.ilike.%${query}%`
    )
  }

  const { data: users } = await dbQuery as { data: ProfileRow[] | null; error: unknown }
  const { count: totalUsers } = await supabase.from("profiles").select("*", { count: "exact", head: true })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">User Management</h1>
        <p className="text-muted-foreground text-sm mt-1">
          {totalUsers ?? 0} total users registered.
        </p>
      </div>

      {/* Search */}
      <form className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          name="q"
          defaultValue={query}
          placeholder="Search by name or email..."
          className="pl-9 h-10"
        />
      </form>

      {/* Users Table */}
      <Card className="border-border bg-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-surface border-b border-border text-left">
                <th className="px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">User</th>
                <th className="px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Email</th>
                <th className="px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Plan</th>
                <th className="px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Apps Used</th>
                <th className="px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</th>
                <th className="px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Admin</th>
                <th className="px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Joined</th>
              </tr>
            </thead>
            <tbody>
              {(users ?? []).map((u, i) => (
                <tr
                  key={u.id}
                  className={`border-b border-border/50 ${i % 2 === 0 ? "bg-background" : "bg-surface/20"}`}
                >
                  <td className="px-4 py-3">
                    <p className="font-medium text-foreground text-sm">
                      {u.full_name ?? "—"}
                    </p>
                    <p className="text-xs font-mono text-muted-foreground">
                      {u.id.slice(0, 8)}...
                    </p>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground text-sm">{u.email}</td>
                  <td className="px-4 py-3">
                    <Badge
                      variant="outline"
                      className={`capitalize text-xs ${tierConfig[u.subscription_tier]}`}
                    >
                      {u.subscription_tier}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-sm text-foreground">
                    {u.applications_used}/{u.applications_limit}
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      variant="outline"
                      className={`text-xs capitalize ${
                        u.account_status === "active"
                          ? "text-success border-success/30"
                          : u.account_status === "suspended"
                          ? "text-destructive border-destructive/30"
                          : "text-warning border-warning/30"
                      }`}
                    >
                      {u.account_status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    {u.is_admin && (
                      <Badge className="text-xs bg-primary/10 text-primary border-primary/30">Admin</Badge>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {formatDate(u.created_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {(users ?? []).length === 0 && (
          <div className="text-center py-12">
            <Search className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">No users found matching &quot;{query}&quot;</p>
          </div>
        )}
      </Card>
    </div>
  )
}
