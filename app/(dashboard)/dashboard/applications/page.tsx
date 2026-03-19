import type { Metadata } from "next"
import { KanbanBoard } from "@/components/applications/KanbanBoard"

export const metadata: Metadata = {
  title: "Applications",
  description: "Track all your job applications with a Kanban board",
}

export default function ApplicationsPage() {
  return (
    <div className="space-y-4 max-w-full">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Applications</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Track your applications through every stage. Drag cards to update status.
        </p>
      </div>
      <KanbanBoard />
    </div>
  )
}
