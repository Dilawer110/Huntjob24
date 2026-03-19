import { NextRequest, NextResponse } from "next/server"
import { fetchAdzunaJobs } from "@/lib/adzuna/client"
import { normalizeAdzunaJob } from "@/lib/adzuna/normalizer"
import { createClient } from "@/lib/supabase/server"
import type { NormalizedJob } from "@/types/job.types"

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const role = searchParams.get("role") ?? undefined
    const location = searchParams.get("location") ?? undefined
    const salary_min = searchParams.get("salary_min") ? Number(searchParams.get("salary_min")) : undefined
    const page = searchParams.get("page") ? Number(searchParams.get("page")) : 1

    let jobs: NormalizedJob[]
    let isCached = false

    try {
      const adzunaResponse = await fetchAdzunaJobs({ role, location, salary_min, page })
      jobs = adzunaResponse.results.map(normalizeAdzunaJob)

      if (jobs.length > 0) {
        const upsertData = jobs.map((job) => ({
          external_id: job.external_id,
          title: job.title,
          company: job.company,
          location: job.location,
          is_remote: job.is_remote,
          description: job.description,
          requirements: job.requirements,
          salary_min: job.salary_min,
          salary_max: job.salary_max,
          job_board: job.job_board,
          apply_url: job.apply_url,
          posted_at: job.posted_at,
          fetched_at: job.fetched_at,
          is_active: true,
        }))

        await supabase
          .from("job_listings")
          .upsert(upsertData, { onConflict: "external_id", ignoreDuplicates: false })
      }
    } catch (adzunaError) {
      console.error("Adzuna fetch failed, falling back to cache:", adzunaError)
      isCached = true

      const query = supabase
        .from("job_listings")
        .select("*")
        .eq("is_active", true)
        .order("posted_at", { ascending: false })
        .range((page - 1) * 20, page * 20 - 1)

      if (role) query.ilike("title", `%${role}%`)
      if (location) query.ilike("location", `%${location}%`)
      if (salary_min) query.gte("salary_min", salary_min)

      const { data: cachedJobs, error: dbError } = await query

      if (dbError || !cachedJobs) {
        return NextResponse.json({ error: "Failed to fetch jobs" }, { status: 502 })
      }

      jobs = cachedJobs.map((row) => ({
        id: row.id,
        external_id: row.external_id,
        title: row.title,
        company: row.company,
        location: row.location,
        is_remote: row.is_remote,
        description: row.description,
        requirements: row.requirements,
        salary_min: row.salary_min,
        salary_max: row.salary_max,
        job_board: row.job_board,
        apply_url: row.apply_url,
        posted_at: row.posted_at,
        fetched_at: row.fetched_at,
      }))
    }

    return NextResponse.json({ jobs, isCached, page })
  } catch (error) {
    console.error("Jobs fetch error:", error)
    return NextResponse.json({ error: "Failed to fetch jobs" }, { status: 500 })
  }
}
