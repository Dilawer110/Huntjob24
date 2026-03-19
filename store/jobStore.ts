import { create } from "zustand"
import type { NormalizedJob, JobFilters } from "@/types/job.types"

interface JobState {
  jobs: NormalizedJob[]
  isLoading: boolean
  filters: JobFilters
  page: number
  hasMore: boolean
}

interface JobActions {
  setJobs: (jobs: NormalizedJob[]) => void
  addJobs: (jobs: NormalizedJob[]) => void
  setFilters: (filters: Partial<JobFilters>) => void
  resetFilters: () => void
  setLoading: (isLoading: boolean) => void
  setPage: (page: number) => void
  setHasMore: (hasMore: boolean) => void
  reset: () => void
}

const defaultFilters: JobFilters = {
  query: "",
  location: "",
  job_board: "all",
  date_posted: "all",
}

const initialState: JobState = {
  jobs: [],
  isLoading: false,
  filters: defaultFilters,
  page: 1,
  hasMore: true,
}

export const useJobStore = create<JobState & JobActions>((set) => ({
  ...initialState,

  setJobs: (jobs) => set({ jobs }),

  addJobs: (jobs) =>
    set((state) => ({
      jobs: [
        ...state.jobs,
        ...jobs.filter(
          (j) => !state.jobs.some((e) => e.external_id === j.external_id)
        ),
      ],
    })),

  setFilters: (filters) =>
    set((state) => ({
      filters: { ...state.filters, ...filters },
      page: 1,
      jobs: [],
      hasMore: true,
    })),

  resetFilters: () =>
    set({ filters: defaultFilters, page: 1, jobs: [], hasMore: true }),

  setLoading: (isLoading) => set({ isLoading }),

  setPage: (page) => set({ page }),

  setHasMore: (hasMore) => set({ hasMore }),

  reset: () => set(initialState),
}))
