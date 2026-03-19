import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"
import { createClient as createServerClient } from "@/lib/supabase/server"

const adminClient = () =>
  createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("is_admin")
      .eq("id", user.id)
      .single()

    if (!profile?.is_admin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const { submissionId, adminNotes } = await request.json()

    if (!submissionId) {
      return NextResponse.json({ error: "Missing submissionId" }, { status: 400 })
    }

    const admin = adminClient()

    const { data: submission, error: fetchError } = await admin
      .from("payment_submissions")
      .select("user_id")
      .eq("id", submissionId)
      .single()

    if (fetchError || !submission) {
      return NextResponse.json({ error: "Submission not found" }, { status: 404 })
    }

    const { error: updateError } = await admin
      .from("payment_submissions")
      .update({
        status: "rejected",
        reviewed_at: new Date().toISOString(),
        reviewed_by: user.id,
        admin_notes: adminNotes || null,
      })
      .eq("id", submissionId)

    if (updateError) throw updateError

    await admin.from("notifications").insert({
      user_id: submission.user_id,
      type: "payment_rejected",
      message: `Your payment was rejected.${adminNotes ? ` Reason: ${adminNotes}` : ""}`,
      is_read: false,
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Payment reject error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
