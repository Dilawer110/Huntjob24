"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Loader2, User } from "lucide-react"
import { toast } from "sonner"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

const schema = z.object({
  full_name: z.string().min(2, "Full name must be at least 2 characters"),
  phone: z.string().optional(),
  location: z.string().optional(),
  linkedin_url: z.string().url("Enter a valid LinkedIn URL").optional().or(z.literal("")),
  portfolio_url: z.string().url("Enter a valid URL").optional().or(z.literal("")),
  bio: z.string().max(500, "Bio must be under 500 characters").optional(),
})

type FormValues = z.infer<typeof schema>

interface Props {
  onNext: () => void
}

export function StepPersonalInfo({ onNext }: Props) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
  })

  async function onSubmit(data: FormValues) {
    try {
      const supabase = createClient()
      const { data: { user }, error: authError } = await supabase.auth.getUser()
      if (authError || !user) throw new Error("Not authenticated")

      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: data.full_name,
          phone: data.phone || null,
          location: data.location || null,
          linkedin_url: data.linkedin_url || null,
          portfolio_url: data.portfolio_url || null,
          bio: data.bio || null,
        })
        .eq("id", user.id)

      if (error) throw error

      toast.success("Personal info saved!")
      onNext()
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to save"
      toast.error(message)
    }
  }

  return (
    <Card className="bg-surface border-border">
      <CardHeader>
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 mb-2">
          <User className="h-5 w-5 text-primary" />
        </div>
        <CardTitle className="text-xl">Personal Information</CardTitle>
        <CardDescription>
          Tell us about yourself so we can personalize your job search experience.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="full_name">
                Full Name <span className="text-destructive">*</span>
              </Label>
              <Input id="full_name" placeholder="John Doe" {...register("full_name")} />
              {errors.full_name && (
                <p className="text-xs text-destructive">{errors.full_name.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input id="phone" placeholder="+92 300 1234567" type="tel" {...register("phone")} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="location">Location</Label>
            <Input id="location" placeholder="Karachi, Pakistan" {...register("location")} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="linkedin_url">LinkedIn Profile URL</Label>
            <Input
              id="linkedin_url"
              placeholder="https://linkedin.com/in/yourprofile"
              type="url"
              {...register("linkedin_url")}
            />
            {errors.linkedin_url && (
              <p className="text-xs text-destructive">{errors.linkedin_url.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="portfolio_url">Portfolio / Website URL</Label>
            <Input
              id="portfolio_url"
              placeholder="https://yourportfolio.com"
              type="url"
              {...register("portfolio_url")}
            />
            {errors.portfolio_url && (
              <p className="text-xs text-destructive">{errors.portfolio_url.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="bio">
              Professional Summary{" "}
              <span className="text-muted-foreground font-normal text-xs">(optional)</span>
            </Label>
            <Textarea
              id="bio"
              placeholder="Brief summary of your professional background, key skills, and career goals..."
              rows={4}
              {...register("bio")}
            />
            {errors.bio && (
              <p className="text-xs text-destructive">{errors.bio.message}</p>
            )}
          </div>

          <div className="flex justify-end pt-2">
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
