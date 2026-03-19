"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { Search, SlidersHorizontal, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { useJobStore } from "@/store/jobStore"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Card, CardContent } from "@/components/ui/card"
import { Sheet, SheetContent } from "@/components/ui/sheet"
import { JobCard } from "@/components/jobs/JobCard"
import { JobFilters } from "@/components/jobs/JobFilters"
import { JobDetailDrawer } from "@/components/jobs/JobDetailDrawer"
import type { NormalizedJob } from "@/types/job.types"

function JobCardSkeleton() {
  return (
    <Card className="bg-surface border-border">
      <CardContent className="p-5 space-y-3">
        <div className="flex justify-between">
          <div className="space-y-2 flex-1">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
          <Skeleton className="h-7 w-12 rounded-full" />
        </div>
        <div className="flex gap-4">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-3 w-20" />
        </div>
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-4/5" />
        <div className="flex gap-2">
          <Skeleton className="h-8 flex-1 rounded-md" />
          <Skeleton className="h-8 w-8 rounded-md" />
        </div>
      </CardContent>
    </Card>
  )
}

export default function JobsPage() {
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [selectedJob, setSelectedJob] = useState<NormalizedJob | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [searchInput, setSearchInput] = useState("")
  const observerRef = useRef<IntersectionObserver | null>(null)
  const sentinelRef = useRef<HTMLDivElement>(null)

  const { jobs, isLoading, filters, page, hasMore, setFilters, addJobs, setLoading, setPage, setHasMore } =
    useJobStore()

  const fetchJobs = useCallback(
    async (pageNum: number) => {
      setLoading(true)
      try {
        const params = new URLSearchParams()
        if (filters.query) params.set("role", filters.query)
        if (filters.location) params.set("location", filters.location)
        if (filters.salary_min) params.set("salary_min", String(filters.salary_min))
        if (filters.is_remote) params.set("remote", "true")
        params.set("page", String(pageNum))

        const res = await fetch(`/api/jobs/fetch?${params}`)
        if (!res.ok) throw new Error("Failed to fetch jobs")

        const data = await res.json()
        const newJobs: NormalizedJob[] = data.jobs ?? []

        addJobs(newJobs)
        setHasMore(newJobs.length > 0)
      } catch {
        toast.error("Failed to load jobs. Please try again.")
      } finally {
        setLoading(false)
      }
    },
    [filters, setLoading, addJobs, setHasMore]
  )

  useEffect(() => {
    fetchJobs(1)
  }, [filters]) // eslint-disable-line react-hooks/exhaustive-deps

  // Infinite scroll
  useEffect(() => {
    if (isLoading || !hasMore) return

    observerRef.current = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          const nextPage = page + 1
          setPage(nextPage)
          fetchJobs(nextPage)
        }
      },
      { threshold: 0.1 }
    )

    if (sentinelRef.current) {
      observerRef.current.observe(sentinelRef.current)
    }

    return () => observerRef.current?.disconnect()
  }, [isLoading, hasMore, page, setPage, fetchJobs])

  function handleSearch() {
    setFilters({ query: searchInput })
  }

  function handleJobClick(job: NormalizedJob) {
    setSelectedJob(job)
    setDrawerOpen(true)
  }

  function handleQuickApply(job: NormalizedJob) {
    toast.success(`Applying to ${job.title} at ${job.company}...`)
    // Optimistically show feedback; actual apply call in drawer or via API
  }

  return (
    <div className="flex h-full gap-6 max-w-7xl mx-auto">
      {/* Desktop Filters Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0">
        <div className="sticky top-0 rounded-xl bg-surface border border-border p-5">
          <JobFilters />
        </div>
      </aside>

      {/* Mobile Filters Sheet */}
      <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
        <SheetContent side="left" className="bg-surface border-border w-72 p-6">
          <JobFilters onClose={() => setFiltersOpen(false)} />
        </SheetContent>
      </Sheet>

      {/* Main Content */}
      <div className="flex-1 min-w-0 space-y-4">
        {/* Search Bar */}
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              placeholder="Search jobs, companies, or keywords..."
              className="pl-9 h-10"
            />
          </div>
          <Button onClick={handleSearch} className="h-10 px-5">
            Search
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-10 w-10 lg:hidden"
            onClick={() => setFiltersOpen(true)}
          >
            <SlidersHorizontal className="h-4 w-4" />
          </Button>
        </div>

        {/* Results Header */}
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            {isLoading && jobs.length === 0
              ? "Searching..."
              : `${jobs.length} job${jobs.length !== 1 ? "s" : ""} found`}
          </p>
        </div>

        {/* Job Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {jobs.map((job) => (
            <JobCard
              key={job.external_id}
              job={job}
              onClick={handleJobClick}
              onQuickApply={handleQuickApply}
            />
          ))}

          {/* Loading Skeletons */}
          {isLoading &&
            Array.from({ length: 6 }).map((_, i) => <JobCardSkeleton key={i} />)}
        </div>

        {/* Empty State */}
        {!isLoading && jobs.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Search className="h-12 w-12 text-muted-foreground/40 mb-4" />
            <p className="text-lg font-semibold text-foreground mb-2">No jobs found</p>
            <p className="text-sm text-muted-foreground max-w-sm">
              Try adjusting your filters or search keywords to find more opportunities.
            </p>
          </div>
        )}

        {/* Infinite scroll sentinel */}
        {hasMore && !isLoading && <div ref={sentinelRef} className="h-10" />}

        {/* Load more indicator */}
        {isLoading && jobs.length > 0 && (
          <div className="flex justify-center py-6">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        )}

        {!hasMore && jobs.length > 0 && (
          <p className="text-center text-sm text-muted-foreground py-6">
            You&apos;ve reached the end of the results.
          </p>
        )}
      </div>

      {/* Job Detail Drawer */}
      <JobDetailDrawer
        job={selectedJob}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      />
    </div>
  )
}
