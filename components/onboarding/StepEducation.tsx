"use client"

import { useState } from "react"
import { useForm, useFieldArray } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Plus, Trash2, GraduationCap, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

const educationSchema = z.object({
  institution: z.string().min(1, "Institution name is required"),
  degree: z.string().min(1, "Degree is required"),
  field_of_study: z.string().optional(),
  start_date: z.string().min(1, "Start date is required"),
  end_date: z.string().optional(),
  is_current: z.boolean().default(false),
  gpa: z.string().optional(),
  description: z.string().optional(),
})

const schema = z.object({
  education: z.array(educationSchema),
})

type FormValues = z.infer<typeof schema>

interface Props {
  onNext: () => void
  onBack: () => void
}

export function StepEducation({ onNext, onBack }: Props) {
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { register, control, handleSubmit, watch, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      education: [
        {
          institution: "",
          degree: "",
          field_of_study: "",
          start_date: "",
          end_date: "",
          is_current: false,
          gpa: "",
          description: "",
        },
      ],
    },
  })

  const { fields, append, remove } = useFieldArray({ control, name: "education" })
  const watchedEducation = watch("education")

  async function onSubmit(data: FormValues) {
    if (data.education.length === 0) {
      onNext()
      return
    }

    setIsSubmitting(true)
    try {
      const supabase = createClient()
      const { data: { user }, error: authError } = await supabase.auth.getUser()
      if (authError || !user) throw new Error("Not authenticated")

      await supabase.from("education").delete().eq("user_id", user.id)

      const rows = data.education
        .filter((e) => e.institution && e.degree)
        .map((e) => ({
          user_id: user.id,
          institution: e.institution,
          degree: e.degree,
          field_of_study: e.field_of_study || null,
          start_date: e.start_date,
          end_date: e.is_current ? null : (e.end_date || null),
          is_current: e.is_current,
          gpa: e.gpa || null,
          description: e.description || null,
        }))

      if (rows.length > 0) {
        const { error } = await supabase.from("education").insert(rows)
        if (error) throw error
      }

      toast.success("Education saved!")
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
          <GraduationCap className="h-5 w-5 text-primary" />
        </div>
        <CardTitle className="text-xl">Education</CardTitle>
        <CardDescription>
          Add your educational background including degrees, certifications, and courses.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {fields.map((field, index) => {
            const isCurrent = watchedEducation[index]?.is_current

            return (
              <div key={field.id} className="rounded-xl border border-border bg-background p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-foreground">
                    Education {index + 1}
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

                <div className="space-y-2">
                  <Label>Institution <span className="text-destructive">*</span></Label>
                  <Input
                    placeholder="University of Karachi"
                    {...register(`education.${index}.institution`)}
                  />
                  {errors.education?.[index]?.institution && (
                    <p className="text-xs text-destructive">
                      {errors.education[index]?.institution?.message}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Degree <span className="text-destructive">*</span></Label>
                    <Input
                      placeholder="Bachelor of Science"
                      {...register(`education.${index}.degree`)}
                    />
                    {errors.education?.[index]?.degree && (
                      <p className="text-xs text-destructive">
                        {errors.education[index]?.degree?.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label>Field of Study</Label>
                    <Input
                      placeholder="Computer Science"
                      {...register(`education.${index}.field_of_study`)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Start Date <span className="text-destructive">*</span></Label>
                    <Input type="month" {...register(`education.${index}.start_date`)} />
                  </div>
                  <div className="space-y-2">
                    <Label>End Date</Label>
                    <Input
                      type="month"
                      disabled={isCurrent}
                      {...register(`education.${index}.end_date`)}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Checkbox
                    id={`edu-current-${index}`}
                    {...register(`education.${index}.is_current`)}
                  />
                  <Label htmlFor={`edu-current-${index}`} className="text-sm font-normal cursor-pointer">
                    Currently studying here
                  </Label>
                </div>

                <div className="space-y-2">
                  <Label>GPA / Grade</Label>
                  <Input
                    placeholder="3.8 / 4.0"
                    {...register(`education.${index}.gpa`)}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Description / Achievements</Label>
                  <Textarea
                    placeholder="Relevant coursework, achievements, societies, etc."
                    rows={2}
                    {...register(`education.${index}.description`)}
                  />
                </div>
              </div>
            )
          })}

          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={() =>
              append({
                institution: "",
                degree: "",
                field_of_study: "",
                start_date: "",
                end_date: "",
                is_current: false,
                gpa: "",
                description: "",
              })
            }
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Another Education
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
