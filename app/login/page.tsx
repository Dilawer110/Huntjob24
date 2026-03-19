export const dynamic = "force-dynamic"

import type { Metadata } from "next"
import Link from "next/link"
import { Briefcase } from "lucide-react"
import { AuthForm } from "@/components/auth/AuthForm"

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to your HuntJob account",
}

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <Link href="/" className="inline-flex items-center gap-2 font-bold text-2xl text-foreground mb-2">
            <Briefcase className="h-7 w-7 text-primary" />
            <span>HuntJob</span>
          </Link>
          <p className="text-muted-foreground text-sm mt-2">AI-Powered Job Applier</p>
        </div>
        <AuthForm mode="login" />
        <p className="text-center text-sm text-muted-foreground">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="text-primary hover:underline font-medium">
            Create one free
          </Link>
        </p>
      </div>
    </div>
  )
}
