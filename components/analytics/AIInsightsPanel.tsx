"use client"

import { useState } from "react"
import { Sparkles, RefreshCw, Loader2, Lightbulb, TrendingUp, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

interface InsightTip {
  type: "tip" | "warning" | "success"
  title: string
  body: string
}

const STATIC_TIPS: InsightTip[] = [
  {
    type: "tip",
    title: "Complete your LinkedIn URL",
    body: "Profiles with LinkedIn URLs get 35% more callbacks. Add yours in your profile settings.",
  },
  {
    type: "success",
    title: "Strong match score average",
    body: "Your average match score is above 70%. You're targeting the right jobs for your profile.",
  },
  {
    type: "tip",
    title: "Try remote positions",
    body: "Based on your skills, you qualify for 40% more jobs if you include remote positions.",
  },
  {
    type: "warning",
    title: "Resume not uploaded",
    body: "Upload your resume to enable AI resume tailoring and increase match accuracy significantly.",
  },
]

const typeConfig = {
  tip: {
    icon: Lightbulb,
    badge: "Tip",
    badgeClass: "bg-primary/10 text-primary border-primary/20",
    iconClass: "text-primary",
  },
  warning: {
    icon: AlertCircle,
    badge: "Attention",
    badgeClass: "bg-warning/10 text-warning border-warning/20",
    iconClass: "text-warning",
  },
  success: {
    icon: TrendingUp,
    badge: "Great",
    badgeClass: "bg-success/10 text-success border-success/20",
    iconClass: "text-success",
  },
}

export function AIInsightsPanel() {
  const [tips, setTips] = useState<InsightTip[]>(STATIC_TIPS)
  const [isRefreshing, setIsRefreshing] = useState(false)

  async function refresh() {
    setIsRefreshing(true)
    try {
      const res = await fetch("/api/ai/profile-tips", { method: "GET" })
      if (res.ok) {
        const data = await res.json()
        if (data.tips?.length > 0) setTips(data.tips)
      }
    } catch {
      // silently fail; keep existing tips
    } finally {
      setIsRefreshing(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">AI Insights</h3>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 gap-1.5 text-xs"
          onClick={refresh}
          disabled={isRefreshing}
        >
          {isRefreshing ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : (
            <RefreshCw className="h-3 w-3" />
          )}
          Refresh
        </Button>
      </div>

      <div className="space-y-3">
        {tips.map((tip, i) => {
          const config = typeConfig[tip.type]
          const Icon = config.icon

          return (
            <div
              key={i}
              className="flex items-start gap-3 rounded-lg border border-border bg-background p-4"
            >
              <div className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-lg", `${config.iconClass}/10`)}>
                <Icon className={cn("h-4 w-4", config.iconClass)} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <p className="text-xs font-semibold text-foreground">{tip.title}</p>
                  <Badge variant="outline" className={cn("text-[10px] px-1.5 py-0.5", config.badgeClass)}>
                    {config.badge}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">{tip.body}</p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
