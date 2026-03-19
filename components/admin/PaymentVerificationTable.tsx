"use client"

import { useState } from "react"
import { CheckCircle, XCircle, Eye, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { formatDate } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ReceiptImageModal } from "./ReceiptImageModal"
import type { PaymentSubmissionRow, PaymentStatus } from "@/types/database.types"

interface PaymentVerificationTableProps {
  payments: PaymentSubmissionRow[]
  onUpdate?: (id: string, status: PaymentStatus) => void
}

const statusConfig: Record<PaymentStatus, { label: string; className: string }> = {
  pending: { label: "Pending", className: "bg-warning/10 text-warning border-warning/30" },
  verified: { label: "Verified", className: "bg-success/10 text-success border-success/30" },
  rejected: { label: "Rejected", className: "bg-destructive/10 text-destructive border-destructive/30" },
}

export function PaymentVerificationTable({ payments: initialPayments, onUpdate }: PaymentVerificationTableProps) {
  const [payments, setPayments] = useState(initialPayments)
  const [processingId, setProcessingId] = useState<string | null>(null)
  const [receiptUrl, setReceiptUrl] = useState<string | null>(null)
  const [modalOpen, setModalOpen] = useState(false)

  async function updateStatus(id: string, status: PaymentStatus) {
    setProcessingId(id)
    try {
      const res = await fetch(`/api/admin/payments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      })
      if (!res.ok) throw new Error("Failed to update")

      setPayments((prev) =>
        prev.map((p) => p.id === id ? { ...p, status } : p)
      )
      onUpdate?.(id, status)
      toast.success(`Payment ${status === "verified" ? "approved" : "rejected"}`)
    } catch {
      toast.error("Failed to update payment status")
    } finally {
      setProcessingId(null)
    }
  }

  function viewReceipt(url: string) {
    setReceiptUrl(url)
    setModalOpen(true)
  }

  if (payments.length === 0) {
    return (
      <div className="text-center py-12">
        <CheckCircle className="h-12 w-12 text-muted-foreground/40 mx-auto mb-3" />
        <p className="text-sm text-muted-foreground">No payments to review.</p>
      </div>
    )
  }

  return (
    <>
      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-surface border-b border-border text-left">
              <th className="px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">User</th>
              <th className="px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Plan</th>
              <th className="px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Amount</th>
              <th className="px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Method</th>
              <th className="px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">TXN ID</th>
              <th className="px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Date</th>
              <th className="px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</th>
              <th className="px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((payment, i) => {
              const config = statusConfig[payment.status]
              const isProcessing = processingId === payment.id

              return (
                <tr
                  key={payment.id}
                  className={`border-b border-border/50 ${i % 2 === 0 ? "bg-background" : "bg-surface/20"}`}
                >
                  <td className="px-4 py-3">
                    <p className="font-mono text-xs text-muted-foreground">
                      {payment.user_id.slice(0, 8)}...
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant="outline" className="capitalize text-xs">
                      {payment.plan}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 font-semibold text-foreground">
                    PKR {payment.amount.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 capitalize text-muted-foreground">
                    {payment.payment_method}
                  </td>
                  <td className="px-4 py-3">
                    <code className="text-xs font-mono bg-muted px-1.5 py-0.5 rounded text-foreground">
                      {payment.transaction_id ?? "—"}
                    </code>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {formatDate(payment.created_at)}
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant="outline" className={`text-xs ${config.className}`}>
                      {config.label}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      {payment.receipt_url && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => viewReceipt(payment.receipt_url!)}
                          title="View receipt"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </Button>
                      )}
                      {payment.status === "pending" && (
                        <>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-success hover:text-success"
                            onClick={() => updateStatus(payment.id, "verified")}
                            disabled={isProcessing}
                            title="Approve"
                          >
                            {isProcessing ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <CheckCircle className="h-3.5 w-3.5" />
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-destructive hover:text-destructive"
                            onClick={() => updateStatus(payment.id, "rejected")}
                            disabled={isProcessing}
                            title="Reject"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                          </Button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <ReceiptImageModal
        url={receiptUrl}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </>
  )
}
