"use client"

import { useState } from "react"
import { MapPin, Building2, DollarSign, Clock, ExternalLink, Bookmark, Zap } from "lucide-react"
import { formatDate } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { MatchScoreBadge } from "@/components/jobs/MatchScoreBadge"
import type { NormalizedJob } from "@/types/job.types"

interface JobCardProps {
  job: NormalizedJob
  onQuickApply?: (job: NormalizedJob) => void
  onSave?: (job: NormalizedJob) => void
  onClick?: (job: NormalizedJob) => void
}

export function JobCard({ job, onQuickApply, onSave, onClick }: JobCardProps) {
  const [saved, setSaved] = useState(false)

  const salaryText =
    job.salary_min || job.salary_max
      ? [
          job.salary_min && `$${(job.salary_min / 1000).toFixed(0)}k`,
          job.salary_max && `$${(job.salary_max / 1000).toFixed(0)}k`,
        ]
          .filter(Boolean)
          .join(" – ")
      : null

  return (
    <Card
      className="bg-surface border-border hover:border-primary/40 transition-colors cursor-pointer group"
      onClick={() => onClick?.(job)}
    >
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <h3 className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-1">
                {job.title}
              </h3>
              {job.is_remote && (
                <Badge variant="outline" className="text-xs text-success border-success/30 shrink-0">
                  Remote
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Building2 className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{job.company}</span>
            </div>
          </div>
          {job.match_score != null && <MatchScoreBadge score={job.match_score} />}
        </div>

        <div className="flex flex-wrap gap-x-4 gap-y-1.5 mb-4">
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
        </div>

        {job.description && (
          <p className="text-xs text-muted-foreground line-clamp-2 mb-4 leading-relaxed">
            {job.description.replace(/<[^>]*>/g, "")}
          </p>
        )}

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            className="flex-1 h-8 text-xs"
            onClick={(e) => {
              e.stopPropagation()
              onQuickApply?.(job)
            }}
          >
            <Zap className="h-3.5 w-3.5 mr-1" />
            Quick Apply
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="h-8 w-8 p-0"
            onClick={(e) => {
              e.stopPropagation()
              setSaved((s) => !s)
              onSave?.(job)
            }}
            title="Save job"
          >
            <Bookmark className={`h-3.5 w-3.5 ${saved ? "fill-primary text-primary" : ""}`} />
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="h-8 w-8 p-0"
            onClick={(e) => {
              e.stopPropagation()
              window.open(job.apply_url, "_blank", "noopener,noreferrer")
            }}
            title="Open original job"
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
