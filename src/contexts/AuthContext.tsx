import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import { getItem, setItem, KEYS } from '../lib/localStorage'
import type { UserProfile } from '../types'

interface AuthContextValue {
  session: Session | null
  profile: UserProfile | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string, name: string) => Promise<void>
  signOut: () => Promise<void>
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

async function fetchProfile(userId: string): Promise<UserProfile | null> {
  if (!supabase) return null
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()

  if (error || !data) return null

  return {
    id: data.id as string,
    email: data.email as string,
    displayName: data.display_name as string,
    avatarUrl: data.avatar_url as string | undefined,
    createdAt: data.created_at as string,
    onboardingComplete: data.onboarding_complete as boolean,
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  const loadProfile = useCallback(async (userId: string, userEmail: string) => {
    // Try localStorage cache first for fast render
    const cached = getItem<UserProfile | null>(KEYS.PROFILE, null)
    if (cached && cached.id === userId) {
      setProfile(cached)
    }

    // Always fetch fresh from Supabase and merge
    const remote = await fetchProfile(userId)
    if (remote) {
      const merged: UserProfile = { ...remote, email: userEmail }
      setProfile(merged)
      setItem(KEYS.PROFILE, merged)
    }
  }, [])

  useEffect(() => {
    if (!supabase) {
      const cached = getItem<UserProfile | null>(KEYS.PROFILE, null)
      if (cached) setProfile(cached)
      setLoading(false)
      return
    }

    supabase.auth.getSession().then(({ data: { session: s } }) => {
      setSession(s)
      if (s?.user) {
        loadProfile(s.user.id, s.user.email ?? '').finally(() => setLoading(false))
      } else {
        setLoading(false)
      }
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s)
      if (s?.user) {
        loadProfile(s.user.id, s.user.email ?? '')
      } else {
        setProfile(null)
      }
    })

    return () => subscription.unsubscribe()
  }, [loadProfile])

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) {
      const existing = getItem<UserProfile | null>(KEYS.PROFILE, null)
      const next: UserProfile =
        existing ??
        ({
          id: 'local-user',
          email,
          displayName: email.split('@')[0] ?? 'Athlete',
          createdAt: new Date().toISOString(),
          onboardingComplete: false,
        } satisfies UserProfile)

      setProfile(next)
      setItem(KEYS.PROFILE, next)
      setSession({ user: { id: next.id, email: next.email } } as unknown as Session)
      return
    }

    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
  }, [])

  const signUp = useCallback(async (email: string, password: string, name: string) => {
    if (!supabase) {
      const next: UserProfile = {
        id: 'local-user',
        email,
        displayName: name || (email.split('@')[0] ?? 'Athlete'),
        createdAt: new Date().toISOString(),
        onboardingComplete: false,
      }
      setProfile(next)
      setItem(KEYS.PROFILE, next)
      setSession({ user: { id: next.id, email: next.email } } as unknown as Session)
      return
    }

    const { data, error } = await supabase.auth.signUp({ email, password })
    if (error) throw error

    const user = data.user
    if (!user) throw new Error('Sign up succeeded but no user returned.')

    const { error: insertError } = await supabase.from('profiles').insert({
      id: user.id,
      email,
      display_name: name,
      onboarding_complete: false,
    })
    if (insertError) throw insertError
  }, [])

  const signOut = useCallback(async () => {
    if (supabase) {
      const { error } = await supabase.auth.signOut()
      if (error) throw error
    }
    // Keep localStorage workout data — only clear auth profile cache
    setProfile(null)
    setSession(null)
  }, [])

  const updateProfile = useCallback(
    async (updates: Partial<UserProfile>) => {
      if (!profile) return

      if (!supabase) {
        const updated = { ...profile, ...updates }
        setProfile(updated)
        setItem(KEYS.PROFILE, updated)
        return
      }

      const dbUpdates: Record<string, unknown> = {}
      if (updates.displayName !== undefined) dbUpdates.display_name = updates.displayName
      if (updates.avatarUrl !== undefined) dbUpdates.avatar_url = updates.avatarUrl
      if (updates.onboardingComplete !== undefined)
        dbUpdates.onboarding_complete = updates.onboardingComplete

      const { error } = await supabase
        .from('profiles')
        .update(dbUpdates)
        .eq('id', profile.id)

      if (error) throw error

      const updated = { ...profile, ...updates }
      setProfile(updated)
      setItem(KEYS.PROFILE, updated)
    },
    [profile],
  )

  return (
    <AuthContext.Provider
      value={{
        session,
        profile,
        loading,
        signIn,
        signUp,
        signOut,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

export { AuthContext }
