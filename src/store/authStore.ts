import { create } from 'zustand'
import type { Session, User } from '@supabase/supabase-js'
import type { Profile } from '@/types'
import { supabase } from '@/lib/supabase'

interface AuthState {
  user: User | null
  profile: Profile | null
  session: Session | null
  isLoading: boolean
  initialized: boolean

  initialize: () => Promise<void>
  setProfile: (profile: Profile | null) => void
  signOut: () => Promise<void>
}

async function fetchProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()
  if (error) return null
  return data as Profile
}

let listenerRegistered = false

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  profile: null,
  session: null,
  isLoading: true,
  initialized: false,

  initialize: async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession()

    if (session) {
      const profile = await fetchProfile(session.user.id)
      set({ user: session.user, session, profile, isLoading: false, initialized: true })
    } else {
      set({ user: null, session: null, profile: null, isLoading: false, initialized: true })
    }

    if (!listenerRegistered) {
      listenerRegistered = true
      supabase.auth.onAuthStateChange(async (_event, session) => {
        if (session) {
          const profile = await fetchProfile(session.user.id)
          set({ user: session.user, session, profile })
        } else {
          set({ user: null, session: null, profile: null })
        }
      })
    }
  },

  setProfile: (profile) => set({ profile }),

  signOut: async () => {
    await supabase.auth.signOut()
    set({ user: null, profile: null, session: null })
  },
}))
