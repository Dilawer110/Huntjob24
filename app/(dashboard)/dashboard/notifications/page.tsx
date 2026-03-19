"use client"

import { useEffect, useState } from "react"
import { Bell, CheckCheck, Info, AlertTriangle, CheckCircle, AlertCircle, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { createClient } from "@/lib/supabase/client"
import { useUserStore } from "@/store/userStore"
import { formatDate } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import type { Notification } from "@/types/database.types"

const typeConfig = {
  info: { icon: Info, color: "text-primary", bg: "bg-primary/10" },
  success: { icon: CheckCircle, color: "text-success", bg: "bg-success/10" },
  warning: { icon: AlertTriangle, color: "text-warning", bg: "bg-warning/10" },
  error: { icon: AlertCircle, color: "text-destructive", bg: "bg-destructive/10" },
}

type FilterType = "all" | "unread" | "info" | "success" | "warning" | "error"

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [filter, setFilter] = useState<FilterType>("all")
  const [isMarkingAll, setIsMarkingAll] = useState(false)
  const { markAllRead, markAsRead } = useUserStore()

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data } = await supabase
        .from("notifications")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })

      setNotifications(data ?? [])
      setIsLoading(false)
    }
    load()
  }, [])

  async function handleMarkAsRead(id: string) {
    try {
      const supabase = createClient()
      await supabase.from("notifications").update({ is_read: true }).eq("id", id)
      setNotifications((prev) => prev.map((n) => n.id === id ? { ...n, is_read: true } : n))
      markAsRead(id)
    } catch {
      toast.error("Failed to mark as read")
    }
  }

  async function handleMarkAllRead() {
    setIsMarkingAll(true)
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      await supabase.from("notifications").update({ is_read: true }).eq("user_id", user.id)
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })))
      markAllRead()
      toast.success("All notifications marked as read")
    } catch {
      toast.error("Failed to mark all as read")
    } finally {
      setIsMarkingAll(false)
    }
  }

  const filtered = notifications.filter((n) => {
    if (filter === "all") return true
    if (filter === "unread") return !n.is_read
    return n.type === filter
  })

  const unreadCount = notifications.filter((n) => !n.is_read).length

  const filterButtons: { key: FilterType; label: string }[] = [
    { key: "all", label: "All" },
    { key: "unread", label: `Unread (${unreadCount})` },
    { key: "info", label: "Info" },
    { key: "success", label: "Success" },
    { key: "warning", label: "Warning" },
    { key: "error", label: "Error" },
  ]

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Notifications</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount !== 1 ? "s" : ""}` : "All caught up!"}
          </p>
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" size="sm" onClick={handleMarkAllRead} disabled={isMarkingAll}>
            {isMarkingAll ? <Loader2 className="mr-2 h-3 w-3 animate-spin" /> : <CheckCheck className="mr-2 h-3.5 w-3.5" />}
            Mark all read
          </Button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {filterButtons.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={cn(
              "rounded-full px-3 py-1.5 text-xs font-medium transition-colors border",
              filter === key
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-surface border-border text-muted-foreground hover:text-foreground"
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Notification List */}
      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full rounded-xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Bell className="h-12 w-12 text-muted-foreground/40 mb-4" />
          <p className="text-sm font-medium text-foreground">No notifications</p>
          <p className="text-xs text-muted-foreground mt-1">
            {filter !== "all" ? "No notifications match this filter." : "You're all caught up!"}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((notif) => {
            const config = typeConfig[notif.type]
            const Icon = config.icon

            return (
              <div
                key={notif.id}
                className={cn(
                  "flex items-start gap-4 rounded-xl border p-4 transition-colors",
                  !notif.is_read
                    ? "bg-primary/5 border-primary/20"
                    : "bg-surface border-border"
                )}
              >
                <div className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg", config.bg)}>
                  <Icon className={cn("h-4 w-4", config.color)} />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-foreground">{notif.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{notif.message}</p>
                    </div>
                    {!notif.is_read && (
                      <div className="h-2 w-2 rounded-full bg-primary shrink-0 mt-1.5" />
                    )}
                  </div>
                  <div className="flex items-center gap-3 mt-2">
                    <span className="text-xs text-muted-foreground">{formatDate(notif.created_at)}</span>
                    {!notif.is_read && (
                      <button
                        className="text-xs text-primary hover:underline"
                        onClick={() => handleMarkAsRead(notif.id)}
                      >
                        Mark read
                      </button>
                    )}
                    {notif.action_url && (
                      <a href={notif.action_url} className="text-xs text-primary hover:underline">
                        View details
                      </a>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
