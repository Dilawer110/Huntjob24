import type { AdzunaJob } from "./client"
import type { NormalizedJob } from "@/types/job.types"

export function normalizeAdzunaJob(job: AdzunaJob): NormalizedJob {
  return {
    external_id: job.id,
    title: job.title,
    company: job.company.display_name,
    location: job.location.display_name,
    is_remote:
      job.title.toLowerCase().includes("remote") ||
      job.location.display_name.toLowerCase().includes("remote"),
    description: job.description,
    requirements: [],
    salary_min: job.salary_min ?? null,
    salary_max: job.salary_max ?? null,
    job_board: "adzuna",
    apply_url: job.redirect_url,
    posted_at: job.created,
    fetched_at: new Date().toISOString(),
  }
}
