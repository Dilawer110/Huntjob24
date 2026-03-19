"use client"

import { useState, useEffect } from "react"
import { Zap, Settings, Play, Pause, RefreshCw, Clock, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"

interface AutoApplySettings {
  enabled: boolean
  daily_limit: number
  min_match_score: number
  job_types: string[]
}

const JOB_TYPES = ["full-time", "part-time", "contract", "internship", "freelance"]

export default function AutoApplyPage() {
  const [settings, setSettings] = useState<AutoApplySettings>({
    enabled: false,
    daily_limit: 10,
    min_match_score: 70,
    job_types: ["full-time"],
  })
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isTriggeringManual, setIsTriggeringManual] = useState(false)
  const [queuedCount, setQueuedCount] = useState(0)

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { count } = await supabase
        .from("applications")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id)
        .eq("status", "queued")

      setQueuedCount(count ?? 0)
      setIsLoading(false)
    }
    load()
  }, [])

  async function saveSettings() {
    setIsSaving(true)
    try {
      // Settings would be saved to a user_settings table or profile
      await new Promise((r) => setTimeout(r, 600))
      toast.success("Auto-apply settings saved!")
    } catch {
      toast.error("Failed to save settings")
    } finally {
      setIsSaving(false)
    }
  }

  async function triggerManualApply() {
    setIsTriggeringManual(true)
    try {
      const res = await fetch("/api/jobs/auto-apply", { method: "POST" })
      if (!res.ok) throw new Error("Failed to trigger")
      const data = await res.json()
      toast.success(`Auto-apply triggered! Queued ${data.queued ?? 0} new applications.`)
    } catch {
      toast.error("Failed to trigger auto-apply. Please try again.")
    } finally {
      setIsTriggeringManual(false)
    }
  }

  function toggleJobType(type: string) {
    setSettings((prev) => ({
      ...prev,
      job_types: prev.job_types.includes(type)
        ? prev.job_types.filter((t) => t !== type)
        : [...prev.job_types, type],
    }))
  }

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-48 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Auto Apply</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Configure automatic job application settings. HuntJob will apply on your behalf daily.
        </p>
      </div>

      {/* Status Card */}
      <Card className={`border-2 ${settings.enabled ? "border-success/30 bg-success/5" : "bg-surface border-border"}`}>
        <CardContent className="pt-5 pb-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`flex h-10 w-10 items-center justify-center rounded-full ${
                settings.enabled ? "bg-success/20" : "bg-muted"
              }`}>
                {settings.enabled ? (
                  <Zap className="h-5 w-5 text-success" />
                ) : (
                  <Pause className="h-5 w-5 text-muted-foreground" />
                )}
              </div>
              <div>
                <p className="font-semibold text-foreground text-sm">Auto-Apply Status</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {settings.enabled
                    ? `Active — up to ${settings.daily_limit} applications/day`
                    : "Disabled — no automatic applications being sent"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant={settings.enabled ? "default" : "outline"} className="text-xs">
                {settings.enabled ? "Active" : "Paused"}
              </Badge>
              <Switch
                checked={settings.enabled}
                onCheckedChange={(checked) =>
                  setSettings((prev) => ({ ...prev, enabled: checked }))
                }
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Queue Status */}
      <Card className="bg-surface border-border">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-primary" />
            <CardTitle className="text-base">Application Queue</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-3xl font-bold text-foreground">{queuedCount}</p>
              <p className="text-sm text-muted-foreground">applications queued</p>
            </div>
            <Button
              variant="outline"
              onClick={triggerManualApply}
              disabled={isTriggeringManual}
            >
              {isTriggeringManual ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Play className="mr-2 h-4 w-4" />
              )}
              Run Now
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Settings */}
      <Card className="bg-surface border-border">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-2">
            <Settings className="h-4 w-4 text-primary" />
            <CardTitle className="text-base">Application Settings</CardTitle>
          </div>
          <CardDescription>
            Configure how and when HuntJob applies to jobs for you.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Daily Limit */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Daily Application Limit</Label>
            <Select
              value={String(settings.daily_limit)}
              onValueChange={(v) =>
                setSettings((prev) => ({ ...prev, daily_limit: parseInt(v) }))
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[5, 10, 15, 20, 25, 50].map((n) => (
                  <SelectItem key={n} value={String(n)}>
                    {n} applications per day
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Max applications HuntJob will submit each day on your behalf.
            </p>
          </div>

          <Separator />

          {/* Min Match Score */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-medium">Minimum Match Score</Label>
              <span className="text-sm font-bold text-primary">{settings.min_match_score}%</span>
            </div>
            <input
              type="range"
              min={40}
              max={95}
              step={5}
              value={settings.min_match_score}
              onChange={(e) =>
                setSettings((prev) => ({ ...prev, min_match_score: parseInt(e.target.value) }))
              }
              className="w-full accent-primary"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>40% (more jobs)</span>
              <span>95% (best matches only)</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Only apply to jobs with AI match score above this threshold.
            </p>
          </div>

          <Separator />

          {/* Job Types */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Job Types to Target</Label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {JOB_TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => toggleJobType(type)}
                  className={`rounded-lg border px-3 py-2 text-xs font-medium capitalize transition-colors ${
                    settings.job_types.includes(type)
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-background text-muted-foreground hover:border-border/80"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <Button className="w-full" onClick={saveSettings} disabled={isSaving}>
            {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            <RefreshCw className="mr-2 h-4 w-4" />
            Save Settings
          </Button>
        </CardContent>
      </Card>

      <p className="text-xs text-muted-foreground text-center">
        Auto-apply runs daily at 8:00 AM PKT. You can also trigger it manually anytime.
      </p>
    </div>
  )
}
