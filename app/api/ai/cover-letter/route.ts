import { NextRequest, NextResponse } from "next/server"
import { callAI } from "@/lib/openrouter/client"
import { COVER_LETTER_SYSTEM_PROMPT } from "@/lib/openrouter/prompts"
import { createClient } from "@/lib/supabase/server"
import type { CoverLetterResult } from "@/types/ai.types"

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { jobTitle, company, jobDescription, userProfile } = await request.json()
    if (!jobTitle || !company || !jobDescription || !userProfile) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const userMessage = `Job Title: ${jobTitle}\nCompany: ${company}\n\nJob Description:\n${jobDescription}\n\nCandidate Profile:\n${JSON.stringify(userProfile, null, 2)}`

    const result = await callAI([
      { role: "system", content: COVER_LETTER_SYSTEM_PROMPT },
      { role: "user", content: userMessage },
    ])

    const parsed: CoverLetterResult = JSON.parse(result)
    return NextResponse.json(parsed)
  } catch (error) {
    console.error("Cover letter error:", error)
    return NextResponse.json({ error: "AI temporarily unavailable" }, { status: 500 })
  }
}
