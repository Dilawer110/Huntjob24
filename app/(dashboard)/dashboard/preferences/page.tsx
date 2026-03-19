"use client"

import { useState, useEffect, KeyboardEvent } from "react"
import { Settings, Loader2, X } from "lucide-react"
import { toast } from "sonner"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Switch } from "@/components/ui/switch"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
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

export default function PreferencesPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [desiredRoles, setDesiredRoles] = useState<string[]>([])
  const [roleInput, setRoleInput] = useState("")
  const [locations, setLocations] = useState<string[]>([])
  const [locationInput, setLocationInput] = useState("")
  const [remotePreference, setRemotePreference] = useState<RemotePreference>("any")
  const [salaryMin, setSalaryMin] = useState("")
  const [salaryMax, setSalaryMax] = useState("")
  const [jobTypes, setJobTypes] = useState<string[]>(["full-time"])
  const [dailyLimit, setDailyLimit] = useState(10)
  const [autoApplyEnabled, setAutoApplyEnabled] = useState(false)
  const [minMatchScore, setMinMatchScore] = useState(70)

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data } = await supabase
        .from("job_preferences")
        .select("*")
        .eq("user_id", user.id)
        .single()

      if (data) {
        setDesiredRoles(data.desired_roles ?? [])
        setLocations(data.desired_locations ?? [])
        setRemotePreference(data.remote_preference ?? "any")
        setSalaryMin(data.salary_min ? String(data.salary_min) : "")
        setSalaryMax(data.salary_max ? String(data.salary_max) : "")
        setJobTypes(data.employment_types?.length ? data.employment_types : ["full-time"])
      }
      setIsLoading(false)
    }
    load()
  }, [])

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

  async function save() {
    setIsSaving(true)
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")

      const prefs = {
        desired_roles: desiredRoles,
        desired_locations: locations,
        remote_preference: remotePreference,
        salary_min: salaryMin ? parseInt(salaryMin) : null,
        salary_max: salaryMax ? parseInt(salaryMax) : null,
        employment_types: jobTypes,
      }

      const { data: existing } = await supabase
        .from("job_preferences")
        .select("id")
        .eq("user_id", user.id)
        .single()

      if (existing) {
        const { error } = await supabase.from("job_preferences").update(prefs).eq("user_id", user.id)
        if (error) throw error
      } else {
        const { error } = await supabase.from("job_preferences").insert({
          user_id: user.id, ...prefs,
          industries: [], excluded_companies: [], keywords: [],
        })
        if (error) throw error
      }

      toast.success("Preferences saved!")
    } catch {
      toast.error("Failed to save preferences")
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-64 w-full rounded-xl" />
        <Skeleton className="h-48 w-full rounded-xl" />
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Preferences</h1>
        <p className="text-muted-foreground text-sm mt-1">Configure your job search preferences and auto-apply settings.</p>
      </div>

      {/* Job Preferences */}
      <Card className="bg-surface border-border">
        <CardHeader className="pb-4">
          <CardTitle className="text-base flex items-center gap-2">
            <Settings className="h-4 w-4 text-primary" />
            Job Search Preferences
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          {/* Desired Roles */}
          <div className="space-y-2">
            <Label>Desired Roles</Label>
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
                onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => {
                  if (e.key === "Enter" || e.key === ",") { e.preventDefault(); addTag(roleInput, setDesiredRoles, setRoleInput, desiredRoles) }
                }}
                onBlur={() => { if (roleInput.trim()) addTag(roleInput, setDesiredRoles, setRoleInput, desiredRoles) }}
                placeholder="Add role..."
                className="border-0 bg-transparent shadow-none focus-visible:ring-0 p-0 h-auto min-w-[150px] flex-1 text-sm"
              />
            </div>
          </div>

          {/* Locations */}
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
                onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => {
                  if (e.key === "Enter" || e.key === ",") { e.preventDefault(); addTag(locationInput, setLocations, setLocationInput, locations) }
                }}
                onBlur={() => { if (locationInput.trim()) addTag(locationInput, setLocations, setLocationInput, locations) }}
                placeholder="Add location..."
                className="border-0 bg-transparent shadow-none focus-visible:ring-0 p-0 h-auto min-w-[150px] flex-1 text-sm"
              />
            </div>
          </div>

          {/* Remote Preference */}
          <div className="space-y-2">
            <Label>Remote Preference</Label>
            <Select value={remotePreference} onValueChange={(v) => setRemotePreference(v as RemotePreference)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="any">Any (Remote, Hybrid, On-site)</SelectItem>
                <SelectItem value="remote">Remote only</SelectItem>
                <SelectItem value="hybrid">Hybrid</SelectItem>
                <SelectItem value="onsite">On-site only</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Salary Range */}
          <div className="space-y-2">
            <Label>Expected Salary (PKR/month)</Label>
            <div className="grid grid-cols-2 gap-3">
              <Input type="number" placeholder="Min" value={salaryMin} onChange={(e) => setSalaryMin(e.target.value)} />
              <Input type="number" placeholder="Max" value={salaryMax} onChange={(e) => setSalaryMax(e.target.value)} />
            </div>
          </div>

          {/* Job Types */}
          <div className="space-y-2">
            <Label>Job Types</Label>
            <div className="grid grid-cols-2 gap-2">
              {JOB_TYPES.map(({ id, label }) => (
                <div key={id} className="flex items-center gap-2">
                  <Checkbox
                    id={`jt-${id}`}
                    checked={jobTypes.includes(id)}
                    onCheckedChange={() =>
                      setJobTypes((prev) =>
                        prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
                      )
                    }
                  />
                  <Label htmlFor={`jt-${id}`} className="text-sm font-normal cursor-pointer">{label}</Label>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Auto-Apply Settings */}
      <Card className="bg-surface border-border">
        <CardHeader className="pb-4">
          <CardTitle className="text-base">Auto-Apply Settings</CardTitle>
          <CardDescription>Control how HuntJob automatically applies to jobs.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-foreground">Enable Auto-Apply</p>
              <p className="text-xs text-muted-foreground">Automatically apply to matching jobs daily</p>
            </div>
            <Switch checked={autoApplyEnabled} onCheckedChange={setAutoApplyEnabled} />
          </div>

          <div className="space-y-2">
            <Label>Daily Apply Limit</Label>
            <Select value={String(dailyLimit)} onValueChange={(v) => setDailyLimit(parseInt(v))}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {[5, 10, 15, 20, 25, 50].map((n) => (
                  <SelectItem key={n} value={String(n)}>{n} per day</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between">
              <Label>Minimum Match Score</Label>
              <span className="text-sm font-bold text-primary">{minMatchScore}%</span>
            </div>
            <input
              type="range" min={40} max={95} step={5}
              value={minMatchScore}
              onChange={(e) => setMinMatchScore(parseInt(e.target.value))}
              className="w-full accent-primary"
            />
          </div>
        </CardContent>
      </Card>

      <Button className="w-full" onClick={save} disabled={isSaving}>
        {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Save All Preferences
      </Button>
    </div>
  )
}
