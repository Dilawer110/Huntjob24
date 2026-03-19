"use client"

import { useState } from "react"
import { X, Building2, MapPin, FileText, MessageSquare, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { createClient } from "@/lib/supabase/client"
import { formatDate } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { MatchScoreBadge } from "@/components/jobs/MatchScoreBadge"
import type { Application, ApplicationStatus } from "@/types/database.types"

const STATUS_OPTIONS: { value: ApplicationStatus; label: string }[] = [
  { value: "queued", label: "Queued" },
  { value: "applied", label: "Applied" },
  { value: "under_review", label: "Under Review" },
  { value: "interview", label: "Interview" },
  { value: "offer", label: "Offer" },
  { value: "rejected", label: "Rejected" },
  { value: "withdrawn", label: "Withdrawn" },
]

interface ApplicationDetailDrawerProps {
  application: (Application & { job_listings?: { title: string; company: string } | null }) | null
  open: boolean
  onClose: () => void
  onStatusChange?: (id: string, status: ApplicationStatus) => void
}

export function ApplicationDetailDrawer({
  application,
  open,
  onClose,
  onStatusChange,
}: ApplicationDetailDrawerProps) {
  const [notes, setNotes] = useState(application?.notes ?? "")
  const [isSaving, setIsSaving] = useState(false)

  async function handleStatusChange(newStatus: ApplicationStatus) {
    if (!application) return
    try {
      const supabase = createClient()
      const { error } = await supabase
        .from("applications")
        .update({ status: newStatus })
        .eq("id", application.id)
      if (error) throw error
      onStatusChange?.(application.id, newStatus)
      toast.success("Status updated")
    } catch {
      toast.error("Failed to update status")
    }
  }

  async function saveNotes() {
    if (!application) return
    setIsSaving(true)
    try {
      const supabase = createClient()
      const { error } = await supabase
        .from("applications")
        .update({ notes })
        .eq("id", application.id)
      if (error) throw error
      toast.success("Notes saved")
    } catch {
      toast.error("Failed to save notes")
    } finally {
      setIsSaving(false)
    }
  }

  if (!application) return null

  const job = application.job_listings

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-full sm:max-w-lg bg-surface border-border p-0 flex flex-col">
        <SheetHeader className="px-6 pt-6 pb-4 border-b border-border">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <SheetTitle className="text-base font-bold text-foreground leading-tight">
                {job?.title ?? "Unknown Role"}
              </SheetTitle>
              <div className="flex items-center gap-1.5 mt-1 text-sm text-muted-foreground">
                <Building2 className="h-3.5 w-3.5" />
                <span>{job?.company ?? "Unknown Company"}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {application.match_score != null && (
                <MatchScoreBadge score={application.match_score} />
              )}
              <Button variant="ghost" size="icon" onClick={onClose}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Applied {formatDate(application.created_at)}
          </p>
        </SheetHeader>

        <ScrollArea className="flex-1 px-6 py-4">
          <div className="space-y-5">
            {/* Status */}
            <div className="space-y-2">
              <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Application Status
              </Label>
              <Select
                defaultValue={application.status}
                onValueChange={(v) => handleStatusChange(v as ApplicationStatus)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_OPTIONS.map(({ value, label }) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Separator />

            {/* Cover Letter */}
            {application.cover_letter && (
              <>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-primary" />
                    <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      AI Cover Letter
                    </Label>
                  </div>
                  <div className="rounded-lg bg-background border border-border p-4">
                    <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
                      {application.cover_letter}
                    </p>
                  </div>
                </div>
                <Separator />
              </>
            )}

            {/* Notes */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-primary" />
                <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Personal Notes
                </Label>
              </div>
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add notes about this application, interview feedback, contacts, etc..."
                rows={4}
                className="resize-none text-sm"
              />
              <Button
                size="sm"
                variant="outline"
                onClick={saveNotes}
                disabled={isSaving}
                className="w-full"
              >
                {isSaving && <Loader2 className="mr-2 h-3 w-3 animate-spin" />}
                Save Notes
              </Button>
            </div>
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  )
}
