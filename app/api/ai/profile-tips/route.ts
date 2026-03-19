import { NextRequest, NextResponse } from "next/server"
import { callAI } from "@/lib/openrouter/client"
import { PROFILE_TIPS_SYSTEM_PROMPT } from "@/lib/openrouter/prompts"
import { createClient } from "@/lib/supabase/server"
import type { ProfileTipsResult } from "@/types/ai.types"

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { userProfile, applicationStats } = await request.json()
    if (!userProfile) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const userMessage = `Profile Data:\n${JSON.stringify(userProfile, null, 2)}\n\nApplication Stats:\n${JSON.stringify(applicationStats ?? {}, null, 2)}`

    const result = await callAI([
      { role: "system", content: PROFILE_TIPS_SYSTEM_PROMPT },
      { role: "user", content: userMessage },
    ])

    const parsed: ProfileTipsResult = JSON.parse(result)
    return NextResponse.json(parsed)
  } catch (error) {
    console.error("Profile tips error:", error)
    return NextResponse.json({ error: "AI temporarily unavailable" }, { status: 500 })
  }
}
