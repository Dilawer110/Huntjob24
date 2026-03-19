import { create } from "zustand"
import type { User } from "@supabase/supabase-js"
import type { Profile, Notification } from "@/types/database.types"

interface UserState {
  user: User | null
  profile: Profile | null
  notifications: Notification[]
  unreadCount: number
}

interface UserActions {
  setUser: (user: User | null) => void
  setProfile: (profile: Profile | null) => void
  setNotifications: (notifications: Notification[]) => void
  addNotification: (notification: Notification) => void
  markAsRead: (id: string) => void
  markAllRead: () => void
  reset: () => void
}

const initialState: UserState = {
  user: null,
  profile: null,
  notifications: [],
  unreadCount: 0,
}

export const useUserStore = create<UserState & UserActions>((set) => ({
  ...initialState,

  setUser: (user) => set({ user }),

  setProfile: (profile) => set({ profile }),

  setNotifications: (notifications) =>
    set({
      notifications,
      unreadCount: notifications.filter((n) => !n.is_read).length,
    }),

  addNotification: (notification) =>
    set((state) => {
      const notifications = [notification, ...state.notifications]
      return {
        notifications,
        unreadCount: notifications.filter((n) => !n.is_read).length,
      }
    }),

  markAsRead: (id) =>
    set((state) => {
      const notifications = state.notifications.map((n) =>
        n.id === id ? { ...n, is_read: true } : n
      )
      return {
        notifications,
        unreadCount: notifications.filter((n) => !n.is_read).length,
      }
    }),

  markAllRead: () =>
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, is_read: true })),
      unreadCount: 0,
    })),

  reset: () => set(initialState),
}))
