"use client"

import { useDroppable } from "@dnd-kit/core"
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { ApplicationCard } from "./ApplicationCard"
import type { Application } from "@/types/database.types"
import type { ApplicationStatus } from "@/types/database.types"

interface ColumnConfig {
  label: string
  color: string
  headerBg: string
}

const COLUMN_CONFIG: Record<ApplicationStatus, ColumnConfig> = {
  queued: { label: "Queued", color: "text-muted-foreground", headerBg: "bg-muted/30" },
  applied: { label: "Applied", color: "text-primary", headerBg: "bg-primary/10" },
  under_review: { label: "Under Review", color: "text-warning", headerBg: "bg-warning/10" },
  interview: { label: "Interview", color: "text-success", headerBg: "bg-success/10" },
  offer: { label: "Offer", color: "text-success", headerBg: "bg-success/20" },
  rejected: { label: "Rejected", color: "text-destructive", headerBg: "bg-destructive/10" },
  withdrawn: { label: "Withdrawn", color: "text-muted-foreground", headerBg: "bg-muted/20" },
}

interface KanbanColumnProps {
  status: ApplicationStatus
  applications: Array<Application & { job_listings?: { title: string; company: string } | null }>
  onCardClick?: (application: Application) => void
}

export function KanbanColumn({ status, applications, onCardClick }: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: status })
  const config = COLUMN_CONFIG[status]

  return (
    <div className="flex flex-col w-64 shrink-0">
      {/* Column Header */}
      <div className={cn("rounded-t-lg px-3 py-2.5 flex items-center justify-between", config.headerBg)}>
        <span className={cn("text-xs font-semibold uppercase tracking-wider", config.color)}>
          {config.label}
        </span>
        <Badge variant="outline" className={cn("text-xs min-w-[22px] justify-center", config.color)}>
          {applications.length}
        </Badge>
      </div>

      {/* Drop zone */}
      <div
        ref={setNodeRef}
        className={cn(
          "flex-1 min-h-[500px] rounded-b-lg border border-t-0 border-border p-2 space-y-2 transition-colors",
          isOver ? "bg-primary/5 border-primary/30" : "bg-surface/30"
        )}
      >
        <SortableContext
          items={applications.map((a) => a.id)}
          strategy={verticalListSortingStrategy}
        >
          {applications.map((app) => (
            <ApplicationCard
              key={app.id}
              application={app}
              onClick={() => onCardClick?.(app)}
            />
          ))}
        </SortableContext>

        {applications.length === 0 && (
          <div className={cn(
            "flex items-center justify-center h-20 rounded-lg border-2 border-dashed text-xs text-muted-foreground/50 transition-colors",
            isOver ? "border-primary/30 text-primary/50" : "border-border/50"
          )}>
            {isOver ? "Drop here" : "No applications"}
          </div>
        )}
      </div>
    </div>
  )
}
