"use client"

import { useDraggable } from "@dnd-kit/core"
import { GripVertical, Building2, Calendar } from "lucide-react"
import { cn, formatDate } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { MatchScoreBadge } from "@/components/jobs/MatchScoreBadge"
import type { Application } from "@/types/database.types"

interface ApplicationCardProps {
  application: Application & {
    job_listings?: { title: string; company: string } | null
  }
  onClick?: () => void
}

export function ApplicationCard({ application, onClick }: ApplicationCardProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: application.id,
  })

  const style = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : undefined

  const job = application.job_listings

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "group rounded-lg border border-border bg-background p-3 shadow-sm cursor-pointer hover:border-primary/40 transition-colors",
        isDragging && "opacity-50 shadow-xl ring-2 ring-primary"
      )}
      onClick={onClick}
    >
      <div className="flex items-start gap-2">
        {/* Drag Handle */}
        <div
          {...attributes}
          {...listeners}
          className="mt-0.5 cursor-grab active:cursor-grabbing text-muted-foreground/40 hover:text-muted-foreground shrink-0"
          onClick={(e) => e.stopPropagation()}
        >
          <GripVertical className="h-4 w-4" />
        </div>

        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-foreground leading-tight truncate">
                {job?.title ?? "Unknown Role"}
              </p>
              <div className="flex items-center gap-1 mt-0.5">
                <Building2 className="h-3 w-3 text-muted-foreground shrink-0" />
                <p className="text-xs text-muted-foreground truncate">
                  {job?.company ?? "Unknown Company"}
                </p>
              </div>
            </div>
            {application.match_score != null && (
              <MatchScoreBadge score={application.match_score} className="text-[10px] px-1.5 py-0.5" />
            )}
          </div>

          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Calendar className="h-3 w-3" />
            <span>{formatDate(application.created_at)}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
