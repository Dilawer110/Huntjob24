import type { SubscriptionTier, PaymentMethod as DBPaymentMethod } from "./database.types"

export type { DBPaymentMethod as PaymentMethodType }

export interface PaymentPlan {
  id: SubscriptionTier
  name: string
  description: string
  applications_per_month: number | "unlimited"
  features: string[]
  pricing: PlanPricing[]
  is_popular?: boolean
}

export interface PlanPricing {
  method: DBPaymentMethod
  amount: number
  currency: string
  account_number: string
  account_title: string
  instructions: string
}

export interface PaymentMethod {
  id: DBPaymentMethod
  name: string
  logo_url: string
  description: string
}

export interface PaymentSubmission {
  plan: SubscriptionTier
  payment_method: DBPaymentMethod
  transaction_id: string
  amount: number
  receipt_file?: File
  notes?: string
}

/**
 * Payment plan definitions with per-method pricing.
 * NOTE: account_number and account_title are placeholder values.
 * Replace them with real account details via environment variables
 * or a CMS before going to production.
 */
export const PAYMENT_PLANS: PaymentPlan[] = [
  {
    id: "free",
    name: "Free",
    description: "Get started with manual job tracking",
    applications_per_month: 5,
    features: [
      "5 applications per month",
      "Job search & browsing",
      "Basic profile",
      "Application tracking",
    ],
    pricing: [],
  },
  {
    id: "pro",
    name: "Pro",
    description: "Supercharge your job search with AI",
    applications_per_month: 100,
    is_popular: true,
    features: [
      "100 applications per month",
      "AI cover letter generation",
      "AI resume tailoring",
      "Match score analysis",
      "Priority support",
      "Advanced filters",
    ],
    pricing: [
      {
        method: "jazzcash",
        amount: 2999,
        currency: "PKR",
        account_number: "03001234567",
        account_title: "HuntJob24",
        instructions: "Send to mobile number and share transaction ID",
      },
      {
        method: "easypaisa",
        amount: 2999,
        currency: "PKR",
        account_number: "03001234567",
        account_title: "HuntJob24",
        instructions: "Send to mobile number and share transaction ID",
      },
      {
        method: "paypak",
        amount: 2999,
        currency: "PKR",
        account_number: "1234-5678-9012-3456",
        account_title: "HuntJob24",
        instructions: "Transfer to card number and share reference",
      },
      {
        method: "sadapay",
        amount: 2999,
        currency: "PKR",
        account_number: "03001234567",
        account_title: "HuntJob24",
        instructions: "Send via SadaPay tag and share transaction ID",
      },
    ],
  },
  {
    id: "unlimited",
    name: "Unlimited",
    description: "No limits — apply to every opportunity",
    applications_per_month: "unlimited",
    features: [
      "Unlimited applications",
      "All Pro features",
      "Bulk auto-apply",
      "Profile tips AI",
      "Priority queue",
      "Dedicated support",
    ],
    pricing: [
      {
        method: "jazzcash",
        amount: 7999,
        currency: "PKR",
        account_number: "03001234567",
        account_title: "HuntJob24",
        instructions: "Send to mobile number and share transaction ID",
      },
      {
        method: "easypaisa",
        amount: 7999,
        currency: "PKR",
        account_number: "03001234567",
        account_title: "HuntJob24",
        instructions: "Send to mobile number and share transaction ID",
      },
      {
        method: "paypak",
        amount: 7999,
        currency: "PKR",
        account_number: "1234-5678-9012-3456",
        account_title: "HuntJob24",
        instructions: "Transfer to card number and share reference",
      },
      {
        method: "sadapay",
        amount: 7999,
        currency: "PKR",
        account_number: "03001234567",
        account_title: "HuntJob24",
        instructions: "Send via SadaPay tag and share transaction ID",
      },
    ],
  },
]

export const PAYMENT_METHODS: PaymentMethod[] = [
  {
    id: "jazzcash",
    name: "JazzCash",
    logo_url: "/images/jazzcash.png",
    description: "Pay via JazzCash mobile wallet or account",
  },
  {
    id: "easypaisa",
    name: "Easypaisa",
    logo_url: "/images/easypaisa.png",
    description: "Pay via Easypaisa mobile wallet or account",
  },
  {
    id: "paypak",
    name: "PayPak",
    logo_url: "/images/paypak.png",
    description: "Pay via PayPak debit card",
  },
  {
    id: "sadapay",
    name: "SadaPay",
    logo_url: "/images/sadapay.png",
    description: "Pay via SadaPay digital wallet",
  },
]
