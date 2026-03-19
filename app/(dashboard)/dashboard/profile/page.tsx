"use client"

import { useState, useEffect, KeyboardEvent, useCallback } from "react"
import { User, Briefcase, GraduationCap, Tag, FileText, Plus, Trash2, Upload, Loader2, X } from "lucide-react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useDropzone } from "react-dropzone"
import { toast } from "sonner"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import type { Profile, WorkExperience, Education, Resume } from "@/types/database.types"

const profileSchema = z.object({
  full_name: z.string().min(2),
  phone: z.string().optional(),
  location: z.string().optional(),
  linkedin_url: z.string().url().optional().or(z.literal("")),
  portfolio_url: z.string().url().optional().or(z.literal("")),
  bio: z.string().max(500).optional(),
})
type ProfileForm = z.infer<typeof profileSchema>

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [workExp, setWorkExp] = useState<WorkExperience[]>([])
  const [education, setEducation] = useState<Education[]>([])
  const [resumes, setResumes] = useState<Resume[]>([])
  const [skills, setSkills] = useState<string[]>([])
  const [skillInput, setSkillInput] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [isSavingProfile, setIsSavingProfile] = useState(false)
  const [isUploadingResume, setIsUploadingResume] = useState(false)

  const { register, handleSubmit, reset, formState: { errors } } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
  })

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const [profileRes, workRes, eduRes, resumeRes, prefRes] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", user.id).single(),
        supabase.from("work_experience").select("*").eq("user_id", user.id).order("start_date", { ascending: false }),
        supabase.from("education").select("*").eq("user_id", user.id).order("start_date", { ascending: false }),
        supabase.from("resumes").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
        supabase.from("job_preferences").select("keywords").eq("user_id", user.id).single(),
      ])

      if (profileRes.data) {
        setProfile(profileRes.data)
        reset({
          full_name: profileRes.data.full_name ?? "",
          phone: profileRes.data.phone ?? "",
          location: profileRes.data.location ?? "",
          linkedin_url: profileRes.data.linkedin_url ?? "",
          portfolio_url: profileRes.data.portfolio_url ?? "",
          bio: profileRes.data.bio ?? "",
        })
      }
      setWorkExp(workRes.data ?? [])
      setEducation(eduRes.data ?? [])
      setResumes(resumeRes.data ?? [])
      setSkills(prefRes.data?.keywords ?? [])
      setIsLoading(false)
    }
    load()
  }, [reset])

  async function saveProfile(data: ProfileForm) {
    setIsSavingProfile(true)
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")
      const { error } = await supabase.from("profiles").update({
        full_name: data.full_name,
        phone: data.phone || null,
        location: data.location || null,
        linkedin_url: data.linkedin_url || null,
        portfolio_url: data.portfolio_url || null,
        bio: data.bio || null,
      }).eq("id", user.id)
      if (error) throw error
      toast.success("Profile saved!")
    } catch {
      toast.error("Failed to save profile")
    } finally {
      setIsSavingProfile(false)
    }
  }

  function addSkill(value: string) {
    const trimmed = value.trim()
    if (trimmed && !skills.includes(trimmed)) setSkills((p) => [...p, trimmed])
    setSkillInput("")
  }

  async function saveSkills() {
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      await supabase.from("job_preferences").update({ keywords: skills }).eq("user_id", user.id)
      toast.success("Skills saved!")
    } catch {
      toast.error("Failed to save skills")
    }
  }

  const onDropResume = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0]
    if (!file) return
    setIsUploadingResume(true)
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")
      const fileName = `${user.id}/${Date.now()}-${file.name}`
      const { data: upload, error: uploadErr } = await supabase.storage.from("resumes").upload(fileName, file, { upsert: true })
      if (uploadErr) throw uploadErr
      const { data: { publicUrl } } = supabase.storage.from("resumes").getPublicUrl(upload.path)
      const { data: newResume, error } = await supabase.from("resumes").insert({
        user_id: user.id,
        name: file.name.replace(/\.[^.]+$/, ""),
        file_url: publicUrl,
        file_name: file.name,
        file_size: file.size,
        is_primary: resumes.length === 0,
      }).select().single()
      if (error) throw error
      setResumes((prev) => [newResume, ...prev])
      toast.success("Resume uploaded!")
    } catch {
      toast.error("Failed to upload resume")
    } finally {
      setIsUploadingResume(false)
    }
  }, [resumes])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: onDropResume,
    accept: { "application/pdf": [".pdf"], "application/msword": [".doc"], "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"] },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024,
  })

  async function deleteResume(resumeId: string) {
    try {
      const supabase = createClient()
      await supabase.from("resumes").delete().eq("id", resumeId)
      setResumes((prev) => prev.filter((r) => r.id !== resumeId))
      toast.success("Resume deleted")
    } catch {
      toast.error("Failed to delete resume")
    }
  }

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Profile</h1>
        <p className="text-muted-foreground text-sm mt-1">Manage your professional profile and documents.</p>
      </div>

      <Tabs defaultValue="personal">
        <TabsList className="bg-surface border border-border w-full justify-start overflow-x-auto">
          <TabsTrigger value="personal" className="gap-1.5"><User className="h-3.5 w-3.5" />Personal</TabsTrigger>
          <TabsTrigger value="work" className="gap-1.5"><Briefcase className="h-3.5 w-3.5" />Work</TabsTrigger>
          <TabsTrigger value="education" className="gap-1.5"><GraduationCap className="h-3.5 w-3.5" />Education</TabsTrigger>
          <TabsTrigger value="skills" className="gap-1.5"><Tag className="h-3.5 w-3.5" />Skills</TabsTrigger>
          <TabsTrigger value="resumes" className="gap-1.5"><FileText className="h-3.5 w-3.5" />Resumes</TabsTrigger>
        </TabsList>

        {/* Personal Info */}
        <TabsContent value="personal">
          <Card className="bg-surface border-border">
            <CardHeader><CardTitle className="text-base">Personal Information</CardTitle></CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(saveProfile)} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Full Name <span className="text-destructive">*</span></Label>
                    <Input {...register("full_name")} />
                    {errors.full_name && <p className="text-xs text-destructive">{errors.full_name.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label>Phone</Label>
                    <Input {...register("phone")} placeholder="+92 300 1234567" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Location</Label>
                  <Input {...register("location")} placeholder="Karachi, Pakistan" />
                </div>
                <div className="space-y-2">
                  <Label>LinkedIn URL</Label>
                  <Input {...register("linkedin_url")} placeholder="https://linkedin.com/in/..." type="url" />
                  {errors.linkedin_url && <p className="text-xs text-destructive">{errors.linkedin_url.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label>Portfolio URL</Label>
                  <Input {...register("portfolio_url")} placeholder="https://yoursite.com" type="url" />
                </div>
                <div className="space-y-2">
                  <Label>Bio / Summary</Label>
                  <Textarea {...register("bio")} rows={4} placeholder="Brief professional summary..." />
                </div>
                <Button type="submit" disabled={isSavingProfile}>
                  {isSavingProfile && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Save Profile
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Work Experience */}
        <TabsContent value="work">
          <div className="space-y-4">
            {workExp.length === 0 ? (
              <Card className="bg-surface border-border">
                <CardContent className="py-12 text-center">
                  <Briefcase className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">No work experience added yet.</p>
                </CardContent>
              </Card>
            ) : workExp.map((exp) => (
              <Card key={exp.id} className="bg-surface border-border">
                <CardContent className="pt-5 pb-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-semibold text-foreground text-sm">{exp.title}</p>
                      <p className="text-sm text-muted-foreground">{exp.company}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {exp.start_date} — {exp.is_current ? "Present" : (exp.end_date ?? "N/A")}
                        {exp.location ? ` · ${exp.location}` : ""}
                      </p>
                      {exp.description && <p className="text-xs text-muted-foreground mt-2">{exp.description}</p>}
                      {exp.technologies?.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {exp.technologies.map((t) => <Badge key={t} variant="secondary" className="text-xs">{t}</Badge>)}
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
            <Button variant="outline" className="w-full" asChild>
              <a href="/onboarding">Edit Work Experience in Onboarding</a>
            </Button>
          </div>
        </TabsContent>

        {/* Education */}
        <TabsContent value="education">
          <div className="space-y-4">
            {education.length === 0 ? (
              <Card className="bg-surface border-border">
                <CardContent className="py-12 text-center">
                  <GraduationCap className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">No education added yet.</p>
                </CardContent>
              </Card>
            ) : education.map((edu) => (
              <Card key={edu.id} className="bg-surface border-border">
                <CardContent className="pt-5 pb-5">
                  <p className="font-semibold text-foreground text-sm">{edu.institution}</p>
                  <p className="text-sm text-muted-foreground">{edu.degree}{edu.field_of_study ? ` in ${edu.field_of_study}` : ""}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {edu.start_date} — {edu.is_current ? "Present" : (edu.end_date ?? "N/A")}
                    {edu.gpa ? ` · GPA: ${edu.gpa}` : ""}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Skills */}
        <TabsContent value="skills">
          <Card className="bg-surface border-border">
            <CardHeader><CardTitle className="text-base">Skills</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2 min-h-[44px] p-3 rounded-lg border border-border bg-background focus-within:ring-2 focus-within:ring-primary/30">
                {skills.map((skill) => (
                  <Badge key={skill} variant="secondary" className="gap-1 pl-2 pr-1 py-1">
                    {skill}
                    <button type="button" onClick={() => setSkills((p) => p.filter((s) => s !== skill))}>
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
                <Input
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => {
                    if (e.key === "Enter" || e.key === ",") { e.preventDefault(); addSkill(skillInput) }
                  }}
                  onBlur={() => { if (skillInput.trim()) addSkill(skillInput) }}
                  placeholder={skills.length === 0 ? "Type skill and press Enter..." : "Add skill..."}
                  className="border-0 bg-transparent shadow-none focus-visible:ring-0 p-0 h-auto min-w-[150px] flex-1 text-sm"
                />
              </div>
              <Button onClick={saveSkills}>Save Skills</Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Resumes */}
        <TabsContent value="resumes">
          <div className="space-y-4">
            {/* Upload */}
            <div
              {...getRootProps()}
              className={`flex flex-col items-center gap-3 rounded-xl border-2 border-dashed p-8 cursor-pointer transition-colors ${isDragActive ? "border-primary bg-primary/10" : "border-border hover:border-primary/50"}`}
            >
              <input {...getInputProps()} />
              {isUploadingResume ? (
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              ) : (
                <>
                  <Upload className="h-8 w-8 text-muted-foreground" />
                  <p className="text-sm font-medium text-foreground">Upload Resume</p>
                  <p className="text-xs text-muted-foreground">PDF, DOC, DOCX — max 10MB</p>
                </>
              )}
            </div>

            {/* Resume List */}
            {resumes.map((resume) => (
              <Card key={resume.id} className="bg-surface border-border">
                <CardContent className="pt-4 pb-4">
                  <div className="flex items-center gap-3">
                    <FileText className="h-8 w-8 text-primary shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{resume.name}</p>
                      <p className="text-xs text-muted-foreground">{resume.file_name} · {(resume.file_size / 1024).toFixed(0)} KB</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {resume.is_primary && <Badge variant="outline" className="text-xs text-success border-success/30">Primary</Badge>}
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => deleteResume(resume.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {resumes.length === 0 && !isUploadingResume && (
              <p className="text-center text-sm text-muted-foreground py-4">No resumes uploaded yet.</p>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
