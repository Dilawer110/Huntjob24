"use client"

import { useState, KeyboardEvent } from "react"
import { Loader2, Settings } from "lucide-react"
import { X } from "lucide-react"
import { toast } from "sonner"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { RemotePreference } from "@/types/database.types"

const JOB_TYPES = [
  { id: "full-time", label: "Full-time" },
  { id: "part-time", label: "Part-time" },
  { id: "contract", label: "Contract" },
  { id: "freelance", label: "Freelance" },
  { id: "internship", label: "Internship" },
]

interface Props {
  onNext: () => void
  onBack: () => void
  isLastStep?: boolean
}

export function StepPreferences({ onNext, onBack, isLastStep }: Props) {
  const [desiredRoles, setDesiredRoles] = useState<string[]>([])
  const [roleInput, setRoleInput] = useState("")
  const [locations, setLocations] = useState<string[]>([])
  const [locationInput, setLocationInput] = useState("")
  const [remotePreference, setRemotePreference] = useState<RemotePreference>("any")
  const [salaryMin, setSalaryMin] = useState("")
  const [salaryMax, setSalaryMax] = useState("")
  const [jobTypes, setJobTypes] = useState<string[]>(["full-time"])
  const [isSubmitting, setIsSubmitting] = useState(false)

  function addTag(
    value: string,
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    inputSetter: React.Dispatch<React.SetStateAction<string>>,
    existing: string[]
  ) {
    const trimmed = value.trim()
    if (trimmed && !existing.includes(trimmed)) setter((p) => [...p, trimmed])
    inputSetter("")
  }

  function handleRoleKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault()
      addTag(roleInput, setDesiredRoles, setRoleInput, desiredRoles)
    }
  }

  function handleLocationKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault()
      addTag(locationInput, setLocations, setLocationInput, locations)
    }
  }

  function toggleJobType(id: string) {
    setJobTypes((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
    )
  }

  async function handleSave() {
    if (desiredRoles.length === 0) {
      toast.warning("Please add at least one desired role.")
      return
    }

    setIsSubmitting(true)
    try {
      const supabase = createClient()
      const { data: { user }, error: authError } = await supabase.auth.getUser()
      if (authError || !user) throw new Error("Not authenticated")

      const { data: existing } = await supabase
        .from("job_preferences")
        .select("id")
        .eq("user_id", user.id)
        .single()

      const prefs = {
        user_id: user.id,
        desired_roles: desiredRoles,
        desired_locations: locations,
        remote_preference: remotePreference,
        salary_min: salaryMin ? parseInt(salaryMin) : null,
        salary_max: salaryMax ? parseInt(salaryMax) : null,
        employment_types: jobTypes,
        industries: [],
        excluded_companies: [],
        keywords: [],
      }

      if (existing) {
        const { error } = await supabase
          .from("job_preferences")
          .update(prefs)
          .eq("user_id", user.id)
        if (error) throw error
      } else {
        const { error } = await supabase.from("job_preferences").insert(prefs)
        if (error) throw error
      }

      toast.success("Preferences saved! Your profile is complete.")
      onNext()
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to save"
      toast.error(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card className="bg-surface border-border">
      <CardHeader>
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 mb-2">
          <Settings className="h-5 w-5 text-primary" />
        </div>
        <CardTitle className="text-xl">Job Preferences</CardTitle>
        <CardDescription>
          Tell us what kind of jobs you&apos;re looking for so we can find the best matches.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Desired Roles */}
        <div className="space-y-2">
          <Label>Desired Roles <span className="text-destructive">*</span></Label>
          <div className="flex flex-wrap gap-2 min-h-[44px] p-3 rounded-lg border border-border bg-background focus-within:ring-2 focus-within:ring-primary/30">
            {desiredRoles.map((role) => (
              <Badge key={role} variant="secondary" className="gap-1 pl-2 pr-1 py-1">
                {role}
                <button type="button" onClick={() => setDesiredRoles((p) => p.filter((r) => r !== role))}>
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
            <Input
              value={roleInput}
              onChange={(e) => setRoleInput(e.target.value)}
              onKeyDown={handleRoleKey}
              onBlur={() => { if (roleInput.trim()) addTag(roleInput, setDesiredRoles, setRoleInput, desiredRoles) }}
              placeholder={desiredRoles.length === 0 ? "e.g. Software Engineer, Frontend Developer..." : "Add role..."}
              className="border-0 bg-transparent shadow-none focus-visible:ring-0 p-0 h-auto min-w-[200px] flex-1 text-sm"
            />
          </div>
          <p className="text-xs text-muted-foreground">Press Enter or comma to add</p>
        </div>

        {/* Preferred Locations */}
        <div className="space-y-2">
          <Label>Preferred Locations</Label>
          <div className="flex flex-wrap gap-2 min-h-[44px] p-3 rounded-lg border border-border bg-background focus-within:ring-2 focus-within:ring-primary/30">
            {locations.map((loc) => (
              <Badge key={loc} variant="secondary" className="gap-1 pl-2 pr-1 py-1">
                {loc}
                <button type="button" onClick={() => setLocations((p) => p.filter((l) => l !== loc))}>
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
            <Input
              value={locationInput}
              onChange={(e) => setLocationInput(e.target.value)}
              onKeyDown={handleLocationKey}
              onBlur={() => { if (locationInput.trim()) addTag(locationInput, setLocations, setLocationInput, locations) }}
              placeholder={locations.length === 0 ? "e.g. Karachi, Lahore, Remote..." : "Add location..."}
              className="border-0 bg-transparent shadow-none focus-visible:ring-0 p-0 h-auto min-w-[200px] flex-1 text-sm"
            />
          </div>
        </div>

        {/* Remote Preference */}
        <div className="space-y-2">
          <Label>Remote Preference</Label>
          <Select
            value={remotePreference}
            onValueChange={(v) => setRemotePreference(v as RemotePreference)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="any">Any (Remote, Hybrid, or On-site)</SelectItem>
              <SelectItem value="remote">Remote only</SelectItem>
              <SelectItem value="hybrid">Hybrid</SelectItem>
              <SelectItem value="onsite">On-site only</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Salary Range */}
        <div className="space-y-2">
          <Label>Expected Salary Range (PKR/month)</Label>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Input
                type="number"
                placeholder="Min (e.g. 50000)"
                value={salaryMin}
                onChange={(e) => setSalaryMin(e.target.value)}
              />
            </div>
            <div>
              <Input
                type="number"
                placeholder="Max (e.g. 150000)"
                value={salaryMax}
                onChange={(e) => setSalaryMax(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Job Types */}
        <div className="space-y-3">
          <Label>Job Types</Label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {JOB_TYPES.map(({ id, label }) => (
              <div key={id} className="flex items-center gap-2">
                <Checkbox
                  id={`type-${id}`}
                  checked={jobTypes.includes(id)}
                  onCheckedChange={() => toggleJobType(id)}
                />
                <Label htmlFor={`type-${id}`} className="text-sm font-normal cursor-pointer">
                  {label}
                </Label>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-between pt-2">
          <Button type="button" variant="outline" onClick={onBack}>
            Back
          </Button>
          <Button onClick={handleSave} disabled={isSubmitting} className="px-8">
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isLastStep ? "Complete Setup" : "Save & Continue"}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
