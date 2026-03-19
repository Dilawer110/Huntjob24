import { LucideIcon } from "lucide-react"
import { TrendingUp, TrendingDown, Minus } from "lucide-react"
import { cn } from "@/lib/utils"
import { Card, CardContent } from "@/components/ui/card"

interface MetricCardProps {
  label: string
  value: string | number
  icon: LucideIcon
  trend?: number
  iconColor?: string
  iconBg?: string
  description?: string
}

export function MetricCard({
  label,
  value,
  icon: Icon,
  trend,
  iconColor = "text-primary",
  iconBg = "bg-primary/10",
  description,
}: MetricCardProps) {
  const trendIsPositive = trend != null && trend > 0
  const trendIsNegative = trend != null && trend < 0

  return (
    <Card className="bg-surface border-border">
      <CardContent className="pt-5 pb-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">
              {label}
            </p>
            <p className="text-3xl font-bold text-foreground">{value}</p>
            {description && (
              <p className="text-xs text-muted-foreground mt-1">{description}</p>
            )}
            {trend != null && (
              <div className={cn(
                "flex items-center gap-1 mt-2 text-xs font-medium",
                trendIsPositive ? "text-success" : trendIsNegative ? "text-destructive" : "text-muted-foreground"
              )}>
                {trendIsPositive ? (
                  <TrendingUp className="h-3 w-3" />
                ) : trendIsNegative ? (
                  <TrendingDown className="h-3 w-3" />
                ) : (
                  <Minus className="h-3 w-3" />
                )}
                <span>
                  {Math.abs(trend)}% {trendIsPositive ? "increase" : trendIsNegative ? "decrease" : "no change"} vs last month
                </span>
              </div>
            )}
          </div>
          <div className={cn("flex h-12 w-12 shrink-0 items-center justify-center rounded-xl", iconBg)}>
            <Icon className={cn("h-6 w-6", iconColor)} />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
