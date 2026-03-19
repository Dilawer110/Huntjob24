"use client"

import { useState, useCallback, KeyboardEvent } from "react"
import { useDropzone } from "react-dropzone"
import { Upload, X, FileText, Tag, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

interface Props {
  onNext: () => void
  onBack: () => void
}

export function StepSkillsResume({ onNext, onBack }: Props) {
  const [skills, setSkills] = useState<string[]>([])
  const [skillInput, setSkillInput] = useState("")
  const [resumeFile, setResumeFile] = useState<File | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  function addSkill(value: string) {
    const trimmed = value.trim()
    if (trimmed && !skills.includes(trimmed)) {
      setSkills((prev) => [...prev, trimmed])
    }
    setSkillInput("")
  }

  function removeSkill(skill: string) {
    setSkills((prev) => prev.filter((s) => s !== skill))
  }

  function handleSkillKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault()
      addSkill(skillInput)
    }
    if (e.key === "Backspace" && skillInput === "" && skills.length > 0) {
      setSkills((prev) => prev.slice(0, -1))
    }
  }

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0]
    if (file) setResumeFile(file)
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "application/msword": [".doc"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024,
  })

  async function handleSave() {
    if (skills.length === 0 && !resumeFile) {
      toast.warning("Add at least some skills or upload your resume to continue.")
      return
    }

    setIsSubmitting(true)
    try {
      const supabase = createClient()
      const { data: { user }, error: authError } = await supabase.auth.getUser()
      if (authError || !user) throw new Error("Not authenticated")

      let resumeUrl: string | null = null

      if (resumeFile) {
        const fileName = `${user.id}/${Date.now()}-${resumeFile.name}`
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from("resumes")
          .upload(fileName, resumeFile, { upsert: true })

        if (uploadError) throw uploadError

        const { data: { publicUrl } } = supabase.storage
          .from("resumes")
          .getPublicUrl(uploadData.path)

        resumeUrl = publicUrl

        await supabase.from("resumes").insert({
          user_id: user.id,
          name: resumeFile.name.replace(/\.[^.]+$/, ""),
          file_url: resumeUrl,
          file_name: resumeFile.name,
          file_size: resumeFile.size,
          is_primary: true,
        })
      }

      // Store skills in job_preferences keywords field
      if (skills.length > 0) {
        const { data: existing } = await supabase
          .from("job_preferences")
          .select("id")
          .eq("user_id", user.id)
          .single()

        if (existing) {
          await supabase
            .from("job_preferences")
            .update({ keywords: skills })
            .eq("user_id", user.id)
        } else {
          await supabase.from("job_preferences").insert({
            user_id: user.id,
            desired_roles: [],
            desired_locations: [],
            remote_preference: "any",
            employment_types: [],
            industries: [],
            excluded_companies: [],
            keywords: skills,
          })
        }
      }

      toast.success("Skills and resume saved!")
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
          <Tag className="h-5 w-5 text-primary" />
        </div>
        <CardTitle className="text-xl">Skills & Resume</CardTitle>
        <CardDescription>
          Add your technical and soft skills, then upload your resume for AI analysis.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Skills Input */}
        <div className="space-y-3">
          <Label>Your Skills</Label>
          <div className="flex flex-wrap gap-2 min-h-[44px] p-3 rounded-lg border border-border bg-background focus-within:ring-2 focus-within:ring-primary/30 focus-within:border-primary">
            {skills.map((skill) => (
              <Badge key={skill} variant="secondary" className="gap-1 pl-2 pr-1 py-1">
                {skill}
                <button
                  type="button"
                  onClick={() => removeSkill(skill)}
                  className="rounded-sm opacity-70 hover:opacity-100 transition-opacity"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
            <Input
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={handleSkillKeyDown}
              onBlur={() => { if (skillInput.trim()) addSkill(skillInput) }}
              placeholder={skills.length === 0 ? "Type a skill and press Enter..." : "Add more skills..."}
              className="border-0 bg-transparent shadow-none focus-visible:ring-0 p-0 h-auto min-w-[180px] flex-1 text-sm"
            />
          </div>
          <p className="text-xs text-muted-foreground">
            Press <kbd className="rounded bg-muted px-1 py-0.5 text-xs font-mono">Enter</kbd> or{" "}
            <kbd className="rounded bg-muted px-1 py-0.5 text-xs font-mono">,</kbd> to add a skill
          </p>

          {/* Suggested skills */}
          <div className="flex flex-wrap gap-2">
            {["JavaScript", "Python", "React", "Node.js", "SQL", "TypeScript", "AWS", "Docker"].map(
              (s) =>
                !skills.includes(s) && (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSkills((prev) => [...prev, s])}
                    className="text-xs px-2 py-1 rounded-full border border-border text-muted-foreground hover:border-primary hover:text-primary transition-colors"
                  >
                    + {s}
                  </button>
                )
            )}
          </div>
        </div>

        {/* Resume Upload */}
        <div className="space-y-3">
          <Label>Upload Resume</Label>
          {resumeFile ? (
            <div className="flex items-center gap-4 p-4 rounded-lg bg-background border border-border">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <FileText className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{resumeFile.name}</p>
                <p className="text-xs text-muted-foreground">
                  {(resumeFile.size / 1024).toFixed(0)} KB — PDF/DOC
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setResumeFile(null)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <div
              {...getRootProps()}
              className={`flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-8 cursor-pointer transition-colors ${
                isDragActive
                  ? "border-primary bg-primary/10"
                  : "border-border hover:border-primary/50 hover:bg-primary/5"
              }`}
            >
              <input {...getInputProps()} />
              <Upload className={`h-8 w-8 ${isDragActive ? "text-primary" : "text-muted-foreground"}`} />
              <div className="text-center">
                <p className="text-sm font-medium text-foreground">
                  {isDragActive ? "Drop your resume here" : "Drag & drop your resume"}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  PDF, DOC, DOCX — max 10MB
                </p>
              </div>
              <Button type="button" variant="outline" size="sm">
                Browse Files
              </Button>
            </div>
          )}
        </div>

        <div className="flex justify-between pt-2">
          <Button type="button" variant="outline" onClick={onBack}>
            Back
          </Button>
          <Button onClick={handleSave} disabled={isSubmitting} className="px-8">
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save & Continue
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
