export interface MatchScoreResult {
  score: number
  summary: string
  strengths: string[]
  gaps: string[]
  recommendation: "apply" | "tailor" | "skip"
}

export interface CoverLetterResult {
  cover_letter: string
  word_count: number
  tone: "professional" | "friendly" | "technical"
  key_points_addressed: string[]
}

export interface TailoredResumeResult {
  tailored_summary: string
  highlighted_skills: string[]
  suggested_bullet_points: string[]
  keywords_added: string[]
  ats_score: number
}

export interface ProfileTipsResult {
  overall_completeness: number
  missing_fields: string[]
  suggestions: ProfileTip[]
  priority: "high" | "medium" | "low"
}

export interface ProfileTip {
  field: string
  current_value: string | null
  suggestion: string
  impact: "high" | "medium" | "low"
}
