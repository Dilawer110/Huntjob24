const ADZUNA_BASE = "https://api.adzuna.com/v1/api/jobs"

export interface AdzunaJob {
  id: string
  title: string
  company: { display_name: string }
  location: { display_name: string }
  description: string
  salary_min?: number
  salary_max?: number
  redirect_url: string
  created: string
  category?: { label: string }
}

export interface AdzunaResponse {
  results: AdzunaJob[]
  count: number
}

export async function fetchAdzunaJobs(params: {
  role?: string
  location?: string
  salary_min?: number
  salary_max?: number
  page?: number
  country?: string
}): Promise<AdzunaResponse> {
  const country = params.country || process.env.ADZUNA_COUNTRY || "gb"
  const searchParams = new URLSearchParams({
    app_id: process.env.ADZUNA_APP_ID || "",
    app_key: process.env.ADZUNA_APP_KEY || "",
    results_per_page: "20",
    "content-type": "application/json",
  })

  if (params.role) searchParams.set("what", params.role)
  if (params.location) searchParams.set("where", params.location)
  if (params.salary_min) searchParams.set("salary_min", params.salary_min.toString())
  if (params.salary_max) searchParams.set("salary_max", params.salary_max.toString())
  if (params.page) searchParams.set("page", params.page.toString())

  const url = `${ADZUNA_BASE}/${country}/search/${params.page || 1}?${searchParams.toString()}`

  const response = await fetch(url, { next: { revalidate: 3600 } })

  if (!response.ok) {
    throw new Error(`Adzuna API error: ${response.status}`)
  }

  return response.json()
}
