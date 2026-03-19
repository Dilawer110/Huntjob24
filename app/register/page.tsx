export const dynamic = "force-dynamic"

import type { Metadata } from "next"
import Link from "next/link"
import { Briefcase } from "lucide-react"
import { AuthForm } from "@/components/auth/AuthForm"

export const metadata: Metadata = {
  title: "Create Account",
  description: "Create your free HuntJob account and start your AI-powered job search",
}

export default function RegisterPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <Link href="/" className="inline-flex items-center gap-2 font-bold text-2xl text-foreground mb-2">
            <Briefcase className="h-7 w-7 text-primary" />
            <span>HuntJob</span>
          </Link>
          <p className="text-muted-foreground text-sm mt-2">Create your free account today</p>
        </div>
        <AuthForm mode="register" />
        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href="/login" className="text-primary hover:underline font-medium">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
