import type { JobBoard } from "./database.types"

export interface NormalizedJob {
  id?: string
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
  /** AI-computed match score (0–100), populated client-side */
  match_score?: number | null
}

export interface JobFilters {
  query?: string
  location?: string
  is_remote?: boolean
  salary_min?: number
  salary_max?: number
  job_board?: JobBoard | "all"
  date_posted?: "24h" | "7d" | "30d" | "all"
  employment_type?: string
}

export interface JobSearchParams {
  role?: string
  location?: string
  salary_min?: number
  page?: number
  country?: string
  remote?: boolean
}
