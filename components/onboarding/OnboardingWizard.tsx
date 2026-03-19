"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Briefcase } from "lucide-react"
import { Progress } from "@/components/ui/progress"
import { StepPersonalInfo } from "./StepPersonalInfo"
import { StepWorkExperience } from "./StepWorkExperience"
import { StepEducation } from "./StepEducation"
import { StepSkillsResume } from "./StepSkillsResume"
import { StepPreferences } from "./StepPreferences"

const STEPS = [
  { id: 1, label: "Personal Info" },
  { id: 2, label: "Work Experience" },
  { id: 3, label: "Education" },
  { id: 4, label: "Skills & Resume" },
  { id: 5, label: "Preferences" },
]

export function OnboardingWizard() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(1)

  const progress = ((currentStep - 1) / (STEPS.length - 1)) * 100

  function handleNext() {
    if (currentStep < STEPS.length) {
      setCurrentStep((s) => s + 1)
    } else {
      handleFinish()
    }
  }

  function handleBack() {
    if (currentStep > 1) setCurrentStep((s) => s - 1)
  }

  function handleFinish() {
    toast.success("Profile setup complete! Welcome to HuntJob.")
    router.push("/dashboard")
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-border bg-surface/50 px-4 py-4">
        <div className="max-w-2xl mx-auto flex items-center gap-3">
          <Briefcase className="h-6 w-6 text-primary" />
          <span className="font-bold text-foreground text-lg">HuntJob</span>
          <span className="text-muted-foreground text-sm ml-2">— Profile Setup</span>
        </div>
      </header>

      {/* Progress */}
      <div className="border-b border-border bg-surface/30 px-4 py-4">
        <div className="max-w-2xl mx-auto space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-foreground">
              Step {currentStep} of {STEPS.length}:{" "}
              <span className="text-primary">{STEPS[currentStep - 1].label}</span>
            </p>
            <p className="text-xs text-muted-foreground">{Math.round(progress)}% complete</p>
          </div>
          <Progress value={progress} className="h-2" />
          {/* Step indicators */}
          <div className="flex gap-1">
            {STEPS.map((step) => (
              <div
                key={step.id}
                className={`flex-1 h-1 rounded-full transition-colors ${
                  step.id <= currentStep ? "bg-primary" : "bg-border"
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Step content */}
      <div className="flex-1 py-8 px-4">
        <div className="max-w-2xl mx-auto">
          {currentStep === 1 && (
            <StepPersonalInfo onNext={handleNext} />
          )}
          {currentStep === 2 && (
            <StepWorkExperience onNext={handleNext} onBack={handleBack} />
          )}
          {currentStep === 3 && (
            <StepEducation onNext={handleNext} onBack={handleBack} />
          )}
          {currentStep === 4 && (
            <StepSkillsResume onNext={handleNext} onBack={handleBack} />
          )}
          {currentStep === 5 && (
            <StepPreferences onNext={handleFinish} onBack={handleBack} isLastStep />
          )}
        </div>
      </div>
    </div>
  )
}
