"use client"

import { useState } from "react"
import { useForm, useFieldArray } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Plus, Trash2, Briefcase, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"

const experienceSchema = z.object({
  company: z.string().min(1, "Company name is required"),
  title: z.string().min(1, "Job title is required"),
  location: z.string().optional(),
  start_date: z.string().min(1, "Start date is required"),
  end_date: z.string().optional(),
  is_current: z.boolean().default(false),
  description: z.string().optional(),
  technologies: z.string().optional(),
})

const schema = z.object({
  experiences: z.array(experienceSchema).min(0),
})

type FormValues = z.infer<typeof schema>

interface Props {
  onNext: () => void
  onBack: () => void
}

export function StepWorkExperience({ onNext, onBack }: Props) {
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { register, control, handleSubmit, watch, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      experiences: [
        {
          company: "",
          title: "",
          location: "",
          start_date: "",
          end_date: "",
          is_current: false,
          description: "",
          technologies: "",
        },
      ],
    },
  })

  const { fields, append, remove } = useFieldArray({ control, name: "experiences" })
  const watchedExperiences = watch("experiences")

  async function onSubmit(data: FormValues) {
    if (data.experiences.length === 0) {
      onNext()
      return
    }

    setIsSubmitting(true)
    try {
      const supabase = createClient()
      const { data: { user }, error: authError } = await supabase.auth.getUser()
      if (authError || !user) throw new Error("Not authenticated")

      // Delete existing and re-insert
      await supabase.from("work_experience").delete().eq("user_id", user.id)

      const rows = data.experiences
        .filter((e) => e.company && e.title)
        .map((e) => ({
          user_id: user.id,
          company: e.company,
          title: e.title,
          location: e.location || null,
          start_date: e.start_date,
          end_date: e.is_current ? null : (e.end_date || null),
          is_current: e.is_current,
          description: e.description || null,
          technologies: e.technologies
            ? e.technologies.split(",").map((t) => t.trim()).filter(Boolean)
            : [],
        }))

      if (rows.length > 0) {
        const { error } = await supabase.from("work_experience").insert(rows)
        if (error) throw error
      }

      toast.success("Work experience saved!")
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
          <Briefcase className="h-5 w-5 text-primary" />
        </div>
        <CardTitle className="text-xl">Work Experience</CardTitle>
        <CardDescription>
          Add your work history. You can skip this step if you&apos;re a fresh graduate.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {fields.map((field, index) => {
            const isCurrent = watchedExperiences[index]?.is_current

            return (
              <div key={field.id} className="rounded-xl border border-border bg-background p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-foreground">
                    Experience {index + 1}
                  </p>
                  {fields.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="text-destructive hover:text-destructive h-8 px-2"
                      onClick={() => remove(index)}
                    >
                      <Trash2 className="h-4 w-4 mr-1" />
                      Remove
                    </Button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Company <span className="text-destructive">*</span></Label>
                    <Input
                      placeholder="Google, Inc."
                      {...register(`experiences.${index}.company`)}
                    />
                    {errors.experiences?.[index]?.company && (
                      <p className="text-xs text-destructive">
                        {errors.experiences[index]?.company?.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label>Job Title <span className="text-destructive">*</span></Label>
                    <Input
                      placeholder="Software Engineer"
                      {...register(`experiences.${index}.title`)}
                    />
                    {errors.experiences?.[index]?.title && (
                      <p className="text-xs text-destructive">
                        {errors.experiences[index]?.title?.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Location</Label>
                  <Input
                    placeholder="Lahore, Pakistan"
                    {...register(`experiences.${index}.location`)}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Start Date <span className="text-destructive">*</span></Label>
                    <Input type="month" {...register(`experiences.${index}.start_date`)} />
                  </div>
                  <div className="space-y-2">
                    <Label>End Date</Label>
                    <Input
                      type="month"
                      disabled={isCurrent}
                      {...register(`experiences.${index}.end_date`)}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Checkbox
                    id={`current-${index}`}
                    {...register(`experiences.${index}.is_current`)}
                  />
                  <Label htmlFor={`current-${index}`} className="text-sm font-normal cursor-pointer">
                    I currently work here
                  </Label>
                </div>

                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea
                    placeholder="Describe your responsibilities, achievements, and key projects..."
                    rows={3}
                    {...register(`experiences.${index}.description`)}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Technologies Used</Label>
                  <Input
                    placeholder="React, Node.js, Python, AWS (comma-separated)"
                    {...register(`experiences.${index}.technologies`)}
                  />
                  <p className="text-xs text-muted-foreground">Separate technologies with commas</p>
                </div>

                {index < fields.length - 1 && <Separator />}
              </div>
            )
          })}

          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={() =>
              append({
                company: "",
                title: "",
                location: "",
                start_date: "",
                end_date: "",
                is_current: false,
                description: "",
                technologies: "",
              })
            }
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Another Experience
          </Button>

          <div className="flex justify-between pt-2">
            <Button type="button" variant="outline" onClick={onBack}>
              Back
            </Button>
            <Button type="submit" disabled={isSubmitting} className="px-8">
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save & Continue
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
