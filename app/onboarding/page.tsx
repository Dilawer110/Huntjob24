export const dynamic = "force-dynamic"

import type { Metadata } from "next"
import { OnboardingWizard } from "@/components/onboarding/OnboardingWizard"

export const metadata: Metadata = {
  title: "Complete Your Profile",
  description: "Set up your HuntJob profile to start your AI-powered job search",
}

export default function OnboardingPage() {
  return <OnboardingWizard />
}
