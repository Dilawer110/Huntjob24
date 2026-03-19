export type SubscriptionTier = "free" | "pro" | "unlimited"
export type AccountStatus = "active" | "pending" | "suspended"
export type RemotePreference = "remote" | "hybrid" | "onsite" | "any"
export type JobBoard = "adzuna" | "linkedin_rss"
export type ApplicationStatus =
  | "queued"
  | "applied"
  | "under_review"
  | "interview"
  | "rejected"
  | "offer"
  | "withdrawn"
export type PaymentMethod = "jazzcash" | "easypaisa" | "paypak" | "sadapay"
/**
 * Payment status workflow:
 * pending  → User has submitted payment details; awaiting admin review.
 * verified → Admin has confirmed the payment; subscription is activated.
 * rejected → Admin rejected the submission (wrong amount, invalid receipt, etc.).
 */
export type PaymentStatus = "pending" | "verified" | "rejected"

// ─── Table row types ────────────────────────────────────────────────────────

export interface ProfileRow {
  id: string
  email: string
  full_name: string | null
  phone: string | null
  location: string | null
  linkedin_url: string | null
  portfolio_url: string | null
  bio: string | null
  subscription_tier: SubscriptionTier
  account_status: AccountStatus
  is_admin: boolean
  applications_used: number
  applications_limit: number
  avatar_url: string | null
  created_at: string
  updated_at: string
}

export interface WorkExperienceRow {
  id: string
  user_id: string
  company: string
  title: string
  location: string | null
  start_date: string
  end_date: string | null
  is_current: boolean
  description: string | null
  technologies: string[]
  created_at: string
  updated_at: string
}

export interface EducationRow {
  id: string
  user_id: string
  institution: string
  degree: string
  field_of_study: string | null
  start_date: string
  end_date: string | null
  is_current: boolean
  gpa: string | null
  description: string | null
  created_at: string
  updated_at: string
}

export interface ResumeRow {
  id: string
  user_id: string
  name: string
  file_url: string
  file_name: string
  file_size: number
  is_primary: boolean
  parsed_content: Record<string, unknown> | null
  created_at: string
  updated_at: string
}

export interface JobPreferencesRow {
  id: string
  user_id: string
  desired_roles: string[]
  desired_locations: string[]
  remote_preference: RemotePreference
  salary_min: number | null
  salary_max: number | null
  employment_types: string[]
  industries: string[]
  excluded_companies: string[]
  keywords: string[]
  created_at: string
  updated_at: string
}

export interface JobListingRow {
  id: string
  external_id: string
  title: string
  company: string
  location: string
  is_remote: boolean
  description: string
  requirements: string[]
  salary_min: number | null
  salary_max: number | null
  job_board: JobBoard
  apply_url: string
  posted_at: string
  fetched_at: string
  is_active: boolean
  created_at: string
}

export interface ApplicationRow {
  id: string
  user_id: string
  job_listing_id: string
  status: ApplicationStatus
  cover_letter: string | null
  tailored_resume_url: string | null
  match_score: number | null
  notes: string | null
  applied_at: string | null
  created_at: string
  updated_at: string
}

export interface PaymentSubmissionRow {
  id: string
  user_id: string
  plan: SubscriptionTier
  amount: number
  currency: string
  payment_method: PaymentMethod
  transaction_id: string | null
  receipt_url: string | null
  status: PaymentStatus
  admin_notes: string | null
  verified_by: string | null
  verified_at: string | null
  created_at: string
  updated_at: string
}

export interface NotificationRow {
  id: string
  user_id: string
  title: string
  message: string
  type: "info" | "success" | "warning" | "error"
  is_read: boolean
  action_url: string | null
  created_at: string
}

export interface AnalyticsRow {
  id: string
  user_id: string
  event: string
  properties: Record<string, unknown> | null
  created_at: string
}

// ─── Supabase Database type ─────────────────────────────────────────────────

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: ProfileRow
        Insert: Omit<ProfileRow, "created_at" | "updated_at"> &
          Partial<Pick<ProfileRow, "created_at" | "updated_at">>
        Update: Partial<Omit<ProfileRow, "id">>
      }
      work_experience: {
        Row: WorkExperienceRow
        Insert: Omit<WorkExperienceRow, "id" | "created_at" | "updated_at"> &
          Partial<Pick<WorkExperienceRow, "id" | "created_at" | "updated_at">>
        Update: Partial<Omit<WorkExperienceRow, "id">>
      }
      education: {
        Row: EducationRow
        Insert: Omit<EducationRow, "id" | "created_at" | "updated_at"> &
          Partial<Pick<EducationRow, "id" | "created_at" | "updated_at">>
        Update: Partial<Omit<EducationRow, "id">>
      }
      resumes: {
        Row: ResumeRow
        Insert: Omit<ResumeRow, "id" | "created_at" | "updated_at"> &
          Partial<Pick<ResumeRow, "id" | "created_at" | "updated_at">>
        Update: Partial<Omit<ResumeRow, "id">>
      }
      job_preferences: {
        Row: JobPreferencesRow
        Insert: Omit<JobPreferencesRow, "id" | "created_at" | "updated_at"> &
          Partial<Pick<JobPreferencesRow, "id" | "created_at" | "updated_at">>
        Update: Partial<Omit<JobPreferencesRow, "id">>
      }
      job_listings: {
        Row: JobListingRow
        Insert: Omit<JobListingRow, "id" | "created_at"> &
          Partial<Pick<JobListingRow, "id" | "created_at">>
        Update: Partial<Omit<JobListingRow, "id">>
      }
      applications: {
        Row: ApplicationRow
        Insert: Omit<ApplicationRow, "id" | "created_at" | "updated_at"> &
          Partial<Pick<ApplicationRow, "id" | "created_at" | "updated_at">>
        Update: Partial<Omit<ApplicationRow, "id">>
      }
      payment_submissions: {
        Row: PaymentSubmissionRow
        Insert: Omit<PaymentSubmissionRow, "id" | "created_at" | "updated_at"> &
          Partial<Pick<PaymentSubmissionRow, "id" | "created_at" | "updated_at">>
        Update: Partial<Omit<PaymentSubmissionRow, "id">>
      }
      notifications: {
        Row: NotificationRow
        Insert: Omit<NotificationRow, "id" | "created_at"> &
          Partial<Pick<NotificationRow, "id" | "created_at">>
        Update: Partial<Omit<NotificationRow, "id">>
      }
      analytics: {
        Row: AnalyticsRow
        Insert: Omit<AnalyticsRow, "id" | "created_at"> &
          Partial<Pick<AnalyticsRow, "id" | "created_at">>
        Update: Partial<Omit<AnalyticsRow, "id">>
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: {
      subscription_tier: SubscriptionTier
      account_status: AccountStatus
      remote_preference: RemotePreference
      job_board: JobBoard
      application_status: ApplicationStatus
      payment_method: PaymentMethod
      payment_status: PaymentStatus
    }
  }
}

// Convenience re-exports for common row types
export type Profile = ProfileRow
export type WorkExperience = WorkExperienceRow
export type Education = EducationRow
export type Resume = ResumeRow
export type JobPreferences = JobPreferencesRow
export type JobListing = JobListingRow
export type Application = ApplicationRow
export type PaymentSubmission = PaymentSubmissionRow
export type Notification = NotificationRow
export type Analytics = AnalyticsRow
