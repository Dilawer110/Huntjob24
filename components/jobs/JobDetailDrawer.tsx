"use client"

import { useState } from "react"
import {
  MapPin,
  Building2,
  DollarSign,
  Clock,
  ExternalLink,
  Zap,
  CheckCircle,
  Loader2,
  X,
} from "lucide-react"
import { toast } from "sonner"
import { formatDate } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { MatchScoreBadge } from "@/components/jobs/MatchScoreBadge"
import type { NormalizedJob } from "@/types/job.types"

interface JobDetailDrawerProps {
  job: NormalizedJob | null
  open: boolean
  onClose: () => void
}

export function JobDetailDrawer({ job, open, onClose }: JobDetailDrawerProps) {
  const [isApplying, setIsApplying] = useState(false)
  const [applied, setApplied] = useState(false)

  async function handleApply() {
    if (!job) return
    setIsApplying(true)
    try {
      const res = await fetch("/api/jobs/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ job_id: job.id ?? job.external_id }),
      })
      if (!res.ok) throw new Error("Failed to apply")
      setApplied(true)
      toast.success("Application queued! AI will process it shortly.")
    } catch {
      toast.error("Failed to apply. Please try again.")
    } finally {
      setIsApplying(false)
    }
  }

  if (!job) return null

  const salaryText =
    job.salary_min || job.salary_max
      ? [
          job.salary_min && `$${(job.salary_min / 1000).toFixed(0)}k`,
          job.salary_max && `$${(job.salary_max / 1000).toFixed(0)}k`,
        ]
          .filter(Boolean)
          .join(" – ") + " /year"
      : null

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-full sm:max-w-xl bg-surface border-border p-0 flex flex-col">
        <SheetHeader className="px-6 pt-6 pb-4 border-b border-border">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <SheetTitle className="text-lg font-bold text-foreground leading-tight">
                {job.title}
              </SheetTitle>
              <div className="flex items-center gap-1.5 mt-1.5 text-sm text-muted-foreground">
                <Building2 className="h-4 w-4" />
                <span>{job.company}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {job.match_score != null && <MatchScoreBadge score={job.match_score} />}
              <Button variant="ghost" size="icon" onClick={onClose}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-3">
            {job.location && (
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <MapPin className="h-3.5 w-3.5" />
                {job.location}
              </span>
            )}
            {salaryText && (
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <DollarSign className="h-3.5 w-3.5" />
                {salaryText}
              </span>
            )}
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="h-3.5 w-3.5" />
              {formatDate(job.posted_at)}
            </span>
            {job.is_remote && (
              <Badge variant="outline" className="text-xs text-success border-success/30">
                Remote
              </Badge>
            )}
          </div>
        </SheetHeader>

        <ScrollArea className="flex-1 px-6 py-4">
          <div className="space-y-5">
            {/* AI Match Score Breakdown */}
            {job.match_score != null && (
              <div className="rounded-xl bg-primary/5 border border-primary/20 p-4">
                <div className="flex items-center gap-2 mb-3">
                  <CheckCircle className="h-4 w-4 text-primary" />
                  <p className="text-sm font-semibold text-foreground">AI Match Analysis</p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Overall Match</span>
                    <span className="font-bold text-foreground">{job.match_score}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-border overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${job.match_score}%` }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {job.match_score >= 80
                      ? "Excellent match! You should definitely apply."
                      : job.match_score >= 60
                      ? "Good match. Consider tailoring your resume."
                      : "Moderate match. Review requirements carefully."}
                  </p>
                </div>
              </div>
            )}

            {/* Requirements */}
            {job.requirements?.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold text-foreground mb-3">Requirements</h4>
                <ul className="space-y-2">
                  {job.requirements.map((req, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <CheckCircle className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                      {req}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {job.requirements?.length > 0 && job.description && <Separator />}

            {/* Description */}
            {job.description && (
              <div>
                <h4 className="text-sm font-semibold text-foreground mb-3">Job Description</h4>
                <div
                  className="text-sm text-muted-foreground leading-relaxed prose-sm space-y-2"
                  dangerouslySetInnerHTML={{
                    __html: job.description.replace(/\n/g, "<br/>"),
                  }}
                />
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Actions */}
        <div className="px-6 py-4 border-t border-border flex gap-3">
          <Button
            className="flex-1 h-10"
            onClick={handleApply}
            disabled={isApplying || applied}
          >
            {isApplying ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : applied ? (
              <CheckCircle className="mr-2 h-4 w-4" />
            ) : (
              <Zap className="mr-2 h-4 w-4" />
            )}
            {applied ? "Application Queued!" : "Quick Apply with AI"}
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-10 w-10"
            onClick={() => window.open(job.apply_url, "_blank", "noopener,noreferrer")}
            title="View original posting"
          >
            <ExternalLink className="h-4 w-4" />
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
