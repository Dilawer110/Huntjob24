"use client"

import { useEffect, useState } from "react"
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  closestCenter,
} from "@dnd-kit/core"
import { toast } from "sonner"
import { createClient } from "@/lib/supabase/client"
import { useApplicationStore } from "@/store/applicationStore"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Skeleton } from "@/components/ui/skeleton"
import { KanbanColumn } from "./KanbanColumn"
import { ApplicationCard } from "./ApplicationCard"
import { ApplicationDetailDrawer } from "./ApplicationDetailDrawer"
import type { Application, ApplicationStatus } from "@/types/database.types"

const COLUMNS: ApplicationStatus[] = [
  "queued",
  "applied",
  "under_review",
  "interview",
  "offer",
  "rejected",
]

type ApplicationWithJob = Application & {
  job_listings?: { title: string; company: string } | null
}

export function KanbanBoard() {
  const [isLoading, setIsLoading] = useState(true)
  const [applications, setApplications] = useState<ApplicationWithJob[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const [selectedApp, setSelectedApp] = useState<ApplicationWithJob | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)

  const { updateApplicationStatus } = useApplicationStore()

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  )

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data } = await supabase
        .from("applications")
        .select("*, job_listings(title, company)")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })

      setApplications((data as ApplicationWithJob[]) ?? [])
      setIsLoading(false)
    }
    load()
  }, [])

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    setActiveId(null)

    if (!over || active.id === over.id) return

    const draggedId = String(active.id)
    const newStatus = String(over.id) as ApplicationStatus

    const validStatuses: ApplicationStatus[] = [
      "queued", "applied", "under_review", "interview", "offer", "rejected", "withdrawn",
    ]
    if (!validStatuses.includes(newStatus)) return

    const app = applications.find((a) => a.id === draggedId)
    if (!app || app.status === newStatus) return

    // Optimistic update
    setApplications((prev) =>
      prev.map((a) => (a.id === draggedId ? { ...a, status: newStatus } : a))
    )
    updateApplicationStatus(draggedId, newStatus)

    try {
      const supabase = createClient()
      const { error } = await supabase
        .from("applications")
        .update({ status: newStatus })
        .eq("id", draggedId)

      if (error) throw error
      toast.success(`Application moved to ${newStatus.replace("_", " ")}`)
    } catch {
      // Revert on error
      setApplications((prev) =>
        prev.map((a) => (a.id === draggedId ? { ...a, status: app.status } : a))
      )
      toast.error("Failed to update status")
    }
  }

  const activeApp = applications.find((a) => a.id === activeId)

  if (isLoading) {
    return (
      <div className="flex gap-4 overflow-x-auto pb-4">
        {COLUMNS.map((col) => (
          <div key={col} className="w-64 shrink-0 space-y-2">
            <Skeleton className="h-10 w-full rounded-t-lg" />
            <Skeleton className="h-20 w-full rounded-b-lg" />
            <Skeleton className="h-20 w-full rounded-lg" />
          </div>
        ))}
      </div>
    )
  }

  return (
    <>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={(e) => setActiveId(String(e.active.id))}
        onDragEnd={handleDragEnd}
        onDragCancel={() => setActiveId(null)}
      >
        <ScrollArea className="w-full">
          <div className="flex gap-4 pb-4 min-w-max">
            {COLUMNS.map((status) => (
              <KanbanColumn
                key={status}
                status={status}
                applications={applications.filter((a) => a.status === status)}
                onCardClick={(app) => {
                  setSelectedApp(app as ApplicationWithJob)
                  setDrawerOpen(true)
                }}
              />
            ))}
          </div>
        </ScrollArea>

        <DragOverlay>
          {activeApp ? (
            <div className="rotate-2 shadow-2xl">
              <ApplicationCard application={activeApp} />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      <ApplicationDetailDrawer
        application={selectedApp}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onStatusChange={(id, status) => {
          setApplications((prev) =>
            prev.map((a) => (a.id === id ? { ...a, status } : a))
          )
        }}
      />
    </>
  )
}
