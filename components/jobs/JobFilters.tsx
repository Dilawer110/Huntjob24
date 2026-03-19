"use client"

import { useEffect } from "react"
import { Search, SlidersHorizontal, X } from "lucide-react"
import { useJobStore } from "@/store/jobStore"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Separator } from "@/components/ui/separator"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const JOB_TYPES = [
  { id: "full-time", label: "Full-time" },
  { id: "part-time", label: "Part-time" },
  { id: "contract", label: "Contract" },
  { id: "internship", label: "Internship" },
]

const DATE_FILTERS = [
  { value: "all", label: "Any time" },
  { value: "24h", label: "Last 24 hours" },
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
]

interface JobFiltersProps {
  onClose?: () => void
}

export function JobFilters({ onClose }: JobFiltersProps) {
  const { filters, setFilters, resetFilters } = useJobStore()

  function handleEmploymentTypeToggle(type: string) {
    const types = (filters.employment_type?.split(",") ?? []).filter(Boolean)
    const updated = types.includes(type)
      ? types.filter((t) => t !== type)
      : [...types, type]
    setFilters({ employment_type: updated.join(",") || undefined })
  }

  const selectedTypes = (filters.employment_type?.split(",") ?? []).filter(Boolean)

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">Filters</h3>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="text-xs h-7 px-2"
            onClick={resetFilters}
          >
            Clear all
          </Button>
          {onClose && (
            <Button variant="ghost" size="icon" className="h-7 w-7 lg:hidden" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Keyword / Role */}
      <div className="space-y-2">
        <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Role / Keyword
        </Label>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={filters.query ?? ""}
            onChange={(e) => setFilters({ query: e.target.value })}
            placeholder="e.g. Frontend Developer"
            className="pl-9 h-9 text-sm"
          />
        </div>
      </div>

      {/* Location */}
      <div className="space-y-2">
        <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Location
        </Label>
        <Input
          value={filters.location ?? ""}
          onChange={(e) => setFilters({ location: e.target.value })}
          placeholder="e.g. Karachi, Pakistan"
          className="h-9 text-sm"
        />
      </div>

      <Separator />

      {/* Salary Range */}
      <div className="space-y-2">
        <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Minimum Salary (USD/yr)
        </Label>
        <Input
          type="number"
          value={filters.salary_min ?? ""}
          onChange={(e) =>
            setFilters({ salary_min: e.target.value ? parseInt(e.target.value) : undefined })
          }
          placeholder="e.g. 40000"
          className="h-9 text-sm"
        />
      </div>

      <Separator />

      {/* Date Posted */}
      <div className="space-y-2">
        <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Date Posted
        </Label>
        <Select
          value={filters.date_posted ?? "all"}
          onValueChange={(v) => setFilters({ date_posted: v as "all" | "24h" | "7d" | "30d" })}
        >
          <SelectTrigger className="h-9 text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {DATE_FILTERS.map(({ value, label }) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Separator />

      {/* Job Type */}
      <div className="space-y-3">
        <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Job Type
        </Label>
        <div className="space-y-2">
          {JOB_TYPES.map(({ id, label }) => (
            <div key={id} className="flex items-center gap-2">
              <Checkbox
                id={`type-${id}`}
                checked={selectedTypes.includes(id)}
                onCheckedChange={() => handleEmploymentTypeToggle(id)}
              />
              <Label htmlFor={`type-${id}`} className="text-sm font-normal cursor-pointer">
                {label}
              </Label>
            </div>
          ))}
        </div>
      </div>

      <Separator />

      {/* Remote Toggle */}
      <div className="flex items-center justify-between">
        <Label className="text-sm font-medium text-foreground cursor-pointer">
          Remote jobs only
        </Label>
        <Checkbox
          checked={filters.is_remote ?? false}
          onCheckedChange={(checked) => setFilters({ is_remote: !!checked })}
        />
      </div>
    </div>
  )
}
