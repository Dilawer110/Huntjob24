"use client"

import { X, FileImage, ExternalLink } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"

interface ReceiptImageModalProps {
  url: string | null
  open: boolean
  onClose: () => void
}

export function ReceiptImageModal({ url, open, onClose }: ReceiptImageModalProps) {
  if (!url) return null

  const isPdf = url.toLowerCase().includes(".pdf")

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl bg-surface border-border">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-base font-semibold text-foreground">
              Payment Receipt
            </DialogTitle>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                className="gap-1.5 text-xs"
                onClick={() => window.open(url, "_blank", "noopener,noreferrer")}
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Open original
              </Button>
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onClose}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </DialogHeader>

        <div className="mt-2">
          {isPdf ? (
            <div className="flex flex-col items-center justify-center py-10 gap-4">
              <FileImage className="h-16 w-16 text-muted-foreground/40" />
              <p className="text-sm text-muted-foreground">PDF receipt cannot be previewed inline.</p>
              <Button
                variant="outline"
                onClick={() => window.open(url, "_blank", "noopener,noreferrer")}
              >
                <ExternalLink className="mr-2 h-4 w-4" />
                Open PDF
              </Button>
            </div>
          ) : (
            <div className="rounded-lg overflow-hidden bg-black/20 border border-border">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url}
                alt="Payment receipt"
                className="max-h-[65vh] w-full object-contain"
                onError={(e) => {
                  e.currentTarget.style.display = "none"
                }}
              />
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
