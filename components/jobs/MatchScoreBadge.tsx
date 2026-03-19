import { cn } from "@/lib/utils"

interface MatchScoreBadgeProps {
  score: number
  className?: string
}

export function MatchScoreBadge({ score, className }: MatchScoreBadgeProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(score)))

  const colorClass =
    clamped >= 80
      ? "bg-success/20 text-success border-success/30"
      : clamped >= 50
      ? "bg-warning/20 text-warning border-warning/30"
      : "bg-destructive/20 text-destructive border-destructive/30"

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        colorClass,
        className
      )}
      title={`Match score: ${clamped}%`}
    >
      {clamped}% Match
    </span>
  )
}
