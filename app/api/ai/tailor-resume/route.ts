import { NextRequest, NextResponse } from "next/server"
import { callAI } from "@/lib/openrouter/client"
import { TAILOR_RESUME_SYSTEM_PROMPT } from "@/lib/openrouter/prompts"
import { createClient } from "@/lib/supabase/server"
import type { TailoredResumeResult } from "@/types/ai.types"

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { resumeText, jobDescription } = await request.json()
    if (!resumeText || !jobDescription) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const userMessage = `Job Description:\n${jobDescription}\n\nResume Content:\n${resumeText}`

    const result = await callAI([
      { role: "system", content: TAILOR_RESUME_SYSTEM_PROMPT },
      { role: "user", content: userMessage },
    ])

    const parsed: TailoredResumeResult = JSON.parse(result)
    return NextResponse.json(parsed)
  } catch (error) {
    console.error("Tailor resume error:", error)
    return NextResponse.json({ error: "AI temporarily unavailable" }, { status: 500 })
  }
}
