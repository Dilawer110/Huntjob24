import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { createClient as createSupabaseClient } from "@supabase/supabase-js"
import type { PaymentMethod, SubscriptionTier } from "@/types/database.types"

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const formData = await request.formData()
    const plan_requested = formData.get("plan_requested") as SubscriptionTier | null
    const payment_method = formData.get("payment_method") as PaymentMethod | null
    const transaction_id = formData.get("transaction_id") as string | null
    const amount_paid = formData.get("amount_paid") as string | null
    const receipt = formData.get("receipt") as File | null

    if (!plan_requested || !payment_method || !transaction_id || !amount_paid) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const adminClient = createSupabaseClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    let receipt_url: string | null = null

    if (receipt) {
      const ext = receipt.name.split(".").pop() ?? "jpg"
      const filePath = `payment-receipts/${user.id}/${Date.now()}.${ext}`
      const arrayBuffer = await receipt.arrayBuffer()
      const buffer = new Uint8Array(arrayBuffer)

      const { error: uploadError } = await adminClient.storage
        .from("payment-receipts")
        .upload(filePath, buffer, {
          contentType: receipt.type,
          upsert: false,
        })

      if (uploadError) {
        console.error("Receipt upload error:", uploadError)
        return NextResponse.json({ error: "Failed to upload receipt" }, { status: 500 })
      }

      const { data: publicUrlData } = adminClient.storage
        .from("payment-receipts")
        .getPublicUrl(filePath)

      receipt_url = publicUrlData.publicUrl
    }

    const { error: insertError } = await adminClient
      .from("payment_submissions")
      .insert({
        user_id: user.id,
        plan: plan_requested,
        amount: Number(amount_paid),
        currency: "PKR",
        payment_method,
        transaction_id,
        receipt_url,
        status: "pending",
      })

    if (insertError) {
      console.error("Payment submission insert error:", insertError)
      return NextResponse.json({ error: "Failed to submit payment" }, { status: 500 })
    }

    return NextResponse.json({ success: true, message: "Payment submitted for review" })
  } catch (error) {
    console.error("Payment submit error:", error)
    return NextResponse.json({ error: "Failed to submit payment" }, { status: 500 })
  }
}
