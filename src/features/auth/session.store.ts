import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User } from './types.ts'

interface SessionState {
  user: User | null
  signIn: (user: User) => void
  signOut: () => void
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      user: null,
      signIn: (user) => set({ user }),
      signOut: () => set({ user: null }),
    }),
    { name: 'study-board-session' },
  ),
)
