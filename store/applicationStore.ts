import { create } from "zustand"
import type { Application, ApplicationStatus } from "@/types/database.types"

interface ApplicationState {
  applications: Application[]
}

interface ApplicationActions {
  setApplications: (applications: Application[]) => void
  addApplication: (application: Application) => void
  updateApplicationStatus: (id: string, status: ApplicationStatus) => void
  removeApplication: (id: string) => void
  reset: () => void
}

const initialState: ApplicationState = {
  applications: [],
}

export const useApplicationStore = create<ApplicationState & ApplicationActions>(
  (set) => ({
    ...initialState,

    setApplications: (applications) => set({ applications }),

    addApplication: (application) =>
      set((state) => ({
        applications: [application, ...state.applications],
      })),

    updateApplicationStatus: (id, status) =>
      set((state) => ({
        applications: state.applications.map((a) =>
          a.id === id
            ? { ...a, status, updated_at: new Date().toISOString() }
            : a
        ),
      })),

    removeApplication: (id) =>
      set((state) => ({
        applications: state.applications.filter((a) => a.id !== id),
      })),

    reset: () => set(initialState),
  })
)
