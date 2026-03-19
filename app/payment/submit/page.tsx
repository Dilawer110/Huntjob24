export const dynamic = "force-dynamic"

"use client"

import { useState, useCallback } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useDropzone } from "react-dropzone"
import { Upload, X, FileImage, Loader2, ArrowLeft, CheckCircle } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { PAYMENT_PLANS, PAYMENT_METHODS } from "@/types/payment.types"

const schema = z.object({
  plan: z.enum(["pro", "unlimited"], { required_error: "Please select a plan" }),
  payment_method: z.enum(["jazzcash", "easypaisa", "paypak", "sadapay"], {
    required_error: "Please select a payment method",
  }),
  transaction_id: z.string().min(4, "Transaction ID must be at least 4 characters"),
  amount: z.coerce.number().positive("Amount must be a positive number"),
  notes: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

export default function PaymentSubmitPage() {
  const router = useRouter()
  const [receiptFile, setReceiptFile] = useState<File | null>(null)
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
  })

  const selectedPlan = watch("plan")
  const selectedMethod = watch("payment_method")

  const selectedPlanData = PAYMENT_PLANS.find((p) => p.id === selectedPlan)
  const selectedMethodData = PAYMENT_METHODS.find((m) => m.id === selectedMethod)
  const pricingInfo = selectedPlanData?.pricing.find((p) => p.method === selectedMethod)

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0]
    if (!file) return
    setReceiptFile(file)
    const url = URL.createObjectURL(file)
    setReceiptPreview(url)
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [".png", ".jpg", ".jpeg", ".webp"], "application/pdf": [".pdf"] },
    maxFiles: 1,
    maxSize: 5 * 1024 * 1024,
  })

  function removeFile() {
    if (receiptPreview) URL.revokeObjectURL(receiptPreview)
    setReceiptFile(null)
    setReceiptPreview(null)
  }

  async function onSubmit(data: FormValues) {
    try {
      const formData = new FormData()
      formData.append("plan", data.plan)
      formData.append("payment_method", data.payment_method)
      formData.append("transaction_id", data.transaction_id)
      formData.append("amount", String(data.amount))
      if (data.notes) formData.append("notes", data.notes)
      if (receiptFile) formData.append("receipt", receiptFile)

      const res = await fetch("/api/payments/submit", {
        method: "POST",
        body: formData,
      })

      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body.error ?? "Submission failed. Please try again.")
      }

      router.push("/payment/pending")
    } catch (err) {
      const message = err instanceof Error ? err.message : "Something went wrong"
      toast.error(message)
    }
  }

  return (
    <div className="min-h-screen bg-background py-12 px-4">
      <div className="max-w-2xl mx-auto space-y-8">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/pricing">
              <ArrowLeft className="h-4 w-4 mr-1" />
              Back to Pricing
            </Link>
          </Button>
        </div>

        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Submit Payment</h1>
          <p className="text-muted-foreground">
            Fill in your payment details. Our team will verify and activate your plan within 2–6 hours.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Plan Selection */}
          <Card className="bg-surface border-border">
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Select Plan</CardTitle>
              <CardDescription>Choose the plan you&apos;re paying for</CardDescription>
            </CardHeader>
            <CardContent>
              <Controller
                name="plan"
                control={control}
                render={({ field }) => (
                  <div className="grid grid-cols-2 gap-3">
                    {PAYMENT_PLANS.filter((p) => p.id !== "free").map((plan) => (
                      <button
                        key={plan.id}
                        type="button"
                        onClick={() => {
                          field.onChange(plan.id)
                          if (selectedMethod) {
                            const price = plan.pricing.find((p) => p.method === selectedMethod)
                            if (price) setValue("amount", price.amount)
                          }
                        }}
                        className={`rounded-xl border-2 p-4 text-left transition-all ${
                          field.value === plan.id
                            ? "border-primary bg-primary/10"
                            : "border-border bg-background hover:border-border/80"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-semibold text-foreground text-sm">{plan.name}</span>
                          {plan.is_popular && <Badge className="text-xs">Popular</Badge>}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {typeof plan.applications_per_month === "number"
                            ? `${plan.applications_per_month} apps/mo`
                            : "Unlimited apps/mo"}
                        </p>
                      </button>
                    ))}
                  </div>
                )}
              />
              {errors.plan && (
                <p className="text-xs text-destructive mt-2">{errors.plan.message}</p>
              )}
            </CardContent>
          </Card>

          {/* Payment Method */}
          <Card className="bg-surface border-border">
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Payment Method</CardTitle>
              <CardDescription>Select how you made the payment</CardDescription>
            </CardHeader>
            <CardContent>
              <Controller
                name="payment_method"
                control={control}
                render={({ field }) => (
                  <div className="grid grid-cols-2 gap-3">
                    {PAYMENT_METHODS.map((method) => (
                      <button
                        key={method.id}
                        type="button"
                        onClick={() => {
                          field.onChange(method.id)
                          if (selectedPlanData) {
                            const price = selectedPlanData.pricing.find((p) => p.method === method.id)
                            if (price) setValue("amount", price.amount)
                          }
                        }}
                        className={`rounded-xl border-2 p-3 text-left transition-all ${
                          field.value === method.id
                            ? "border-primary bg-primary/10"
                            : "border-border bg-background hover:border-border/80"
                        }`}
                      >
                        <p className="font-medium text-foreground text-sm">{method.name}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{method.description}</p>
                      </button>
                    ))}
                  </div>
                )}
              />
              {errors.payment_method && (
                <p className="text-xs text-destructive mt-2">{errors.payment_method.message}</p>
              )}
            </CardContent>
          </Card>

          {/* Payment Info */}
          {pricingInfo && (
            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="pt-5">
                <div className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <div className="space-y-1 text-sm">
                    <p className="font-semibold text-foreground">
                      Send PKR {pricingInfo.amount.toLocaleString()} to {selectedMethodData?.name}
                    </p>
                    <p className="text-muted-foreground">
                      Account: <span className="font-mono text-foreground">{pricingInfo.account_number}</span>
                    </p>
                    <p className="text-muted-foreground">Name: {pricingInfo.account_title}</p>
                    <p className="text-muted-foreground">{pricingInfo.instructions}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Transaction Details */}
          <Card className="bg-surface border-border">
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Transaction Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="transaction_id">Transaction ID / Reference Number</Label>
                <Input
                  id="transaction_id"
                  placeholder="e.g. TXN123456789"
                  className="font-mono"
                  {...register("transaction_id")}
                />
                {errors.transaction_id && (
                  <p className="text-xs text-destructive">{errors.transaction_id.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="amount">Amount Paid (PKR)</Label>
                <Input
                  id="amount"
                  type="number"
                  placeholder="e.g. 2999"
                  {...register("amount")}
                />
                {errors.amount && (
                  <p className="text-xs text-destructive">{errors.amount.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Additional Notes (optional)</Label>
                <Input
                  id="notes"
                  placeholder="Any additional information..."
                  {...register("notes")}
                />
              </div>
            </CardContent>
          </Card>

          {/* Receipt Upload */}
          <Card className="bg-surface border-border">
            <CardHeader className="pb-4">
              <CardTitle className="text-base">Receipt / Screenshot</CardTitle>
              <CardDescription>
                Upload a screenshot or PDF of your payment confirmation (max 5MB)
              </CardDescription>
            </CardHeader>
            <CardContent>
              {receiptFile ? (
                <div className="flex items-center gap-4 p-4 rounded-lg bg-background border border-border">
                  {receiptPreview && receiptFile.type.startsWith("image/") ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={receiptPreview}
                      alt="Receipt preview"
                      className="h-16 w-16 object-cover rounded-lg"
                    />
                  ) : (
                    <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-primary/10">
                      <FileImage className="h-6 w-6 text-primary" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{receiptFile.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {(receiptFile.size / 1024).toFixed(0)} KB
                    </p>
                  </div>
                  <Button type="button" variant="ghost" size="icon" onClick={removeFile}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <div
                  {...getRootProps()}
                  className={`flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-8 cursor-pointer transition-colors ${
                    isDragActive
                      ? "border-primary bg-primary/10"
                      : "border-border hover:border-primary/50 hover:bg-primary/5"
                  }`}
                >
                  <input {...getInputProps()} />
                  <Upload className={`h-8 w-8 ${isDragActive ? "text-primary" : "text-muted-foreground"}`} />
                  <div className="text-center">
                    <p className="text-sm font-medium text-foreground">
                      {isDragActive ? "Drop your receipt here" : "Drag & drop receipt here"}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      PNG, JPG, WEBP, or PDF — max 5MB
                    </p>
                  </div>
                  <Button type="button" variant="outline" size="sm">
                    Browse Files
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          <Button type="submit" className="w-full h-12 text-base" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Submit Payment for Verification
          </Button>

          <p className="text-center text-xs text-muted-foreground">
            Payments are verified manually within 2–6 hours during business hours (9 AM – 9 PM PKT).
          </p>
        </form>
      </div>
    </div>
  )
}
