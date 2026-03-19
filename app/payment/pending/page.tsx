export const dynamic = "force-dynamic"

import type { Metadata } from "next"
import Link from "next/link"
import { Clock, CheckCircle, Mail, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export const metadata: Metadata = {
  title: "Payment Pending",
  description: "Your payment is being reviewed",
}

export default function PaymentPendingPage() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full space-y-8 text-center">
        {/* Status Icon */}
        <div className="flex justify-center">
          <div className="relative">
            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-warning/10 border-2 border-warning/30">
              <Clock className="h-12 w-12 text-warning" />
            </div>
            <div className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full bg-primary border-2 border-background">
              <CheckCircle className="h-4 w-4 text-primary-foreground" />
            </div>
          </div>
        </div>

        {/* Heading */}
        <div className="space-y-2">
          <Badge variant="outline" className="text-warning border-warning/30 mb-3">Under Review</Badge>
          <h1 className="text-3xl font-bold text-foreground">Payment Submitted!</h1>
          <p className="text-muted-foreground text-lg leading-relaxed">
            Your payment is currently being reviewed by our team. We&apos;ll activate your plan as soon as it&apos;s verified.
          </p>
        </div>

        {/* Info Cards */}
        <div className="space-y-3 text-left">
          <Card className="bg-surface border-border">
            <CardContent className="pt-5 pb-5">
              <div className="flex items-start gap-3">
                <Clock className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-foreground mb-1">Review Timeline</p>
                  <p className="text-sm text-muted-foreground">
                    Payments are typically verified within <strong className="text-foreground">2–6 hours</strong> during business hours (9 AM – 9 PM PKT, Mon–Sat).
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-surface border-border">
            <CardContent className="pt-5 pb-5">
              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-foreground mb-1">Email Notification</p>
                  <p className="text-sm text-muted-foreground">
                    You&apos;ll receive an email notification once your payment is verified and your plan is activated.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-success/5 border-success/20">
            <CardContent className="pt-5 pb-5">
              <div className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-success shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-foreground mb-1">What happens next?</p>
                  <ul className="text-sm text-muted-foreground space-y-1.5">
                    <li>✓ Our team reviews your payment details</li>
                    <li>✓ We verify the transaction ID and receipt</li>
                    <li>✓ Your plan is activated immediately upon approval</li>
                    <li>✓ You can start auto-applying right away</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-3">
          <Button asChild>
            <Link href="/dashboard">Go to Dashboard</Link>
          </Button>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/payment/submit">
              <ArrowLeft className="h-4 w-4 mr-1" />
              Submit another payment
            </Link>
          </Button>
        </div>

        <p className="text-xs text-muted-foreground">
          If you have questions, contact us at{" "}
          <a href="mailto:support@huntjob.app" className="text-primary hover:underline">
            support@huntjob.app
          </a>
        </p>
      </div>
    </div>
  )
}
