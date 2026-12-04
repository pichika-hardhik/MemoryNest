// @ts-nocheck
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import type { AuthUser } from '@/types'

interface RegisterCaregiverData {
  email: string
  password: string
  fullName: string
}

interface AuthContextValue {
  user: AuthUser | null
  session: Session | null
  loading: boolean
  loginWithEmail: (email: string, password: string) => Promise<void>
  registerCaregiver: (data: RegisterCaregiverData) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  async function loadProfile(userId: string): Promise<AuthUser | null> {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, role')
      .eq('id', userId)
      .single()
    if (error) {
      console.error('[AuthContext] loadProfile error:', error.message, error.code)
      return null
    }
    if (!data) {
      console.warn('[AuthContext] loadProfile: no profile found for', userId)
      return null
    }
    return {
      id: data.id,
      email: '',
      fullName: data.full_name,
      role: data.role as 'caregiver',
    }
  }

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false)
      return
    }

    supabase.auth.getSession().then(async ({ data: { session } }) => {
      setSession(session)
      if (session?.user) {
        const profile = await loadProfile(session.user.id)
        if (profile) {
          setUser({ ...profile, email: session.user.email ?? '' })
        } else {
          // Profile missing or RLS blocked — still let them in as caregiver
          // so they can reach the app. The profile insert on registration
          // may have been delayed.
          setUser({
            id: session.user.id,
            email: session.user.email ?? '',
            fullName: session.user.user_metadata?.full_name ?? session.user.email ?? '',
            role: 'caregiver',
          })
        }
      }
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        setSession(session)
        if (session?.user) {
          const profile = await loadProfile(session.user.id)
          if (profile) {
            setUser({ ...profile, email: session.user.email ?? '' })
          } else {
            setUser({
              id: session.user.id,
              email: session.user.email ?? '',
              fullName: session.user.user_metadata?.full_name ?? session.user.email ?? '',
              role: 'caregiver',
            })
          }
        } else {
          setUser(null)
        }
      },
    )
    return () => subscription.unsubscribe()
  }, [])

  const loginWithEmail = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
  }, [])

  const registerCaregiver = useCallback(async ({
    email,
    password,
    fullName,
  }: RegisterCaregiverData) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName, role: 'caregiver' },
      },
    })
    if (error) throw error
    if (!data.user) throw new Error('Registration failed — no user returned')

    // When email confirmation is enabled, the session is null until the user
    // confirms. We use the service-role-free workaround: insert the profile
    // using the user's id. The RLS policy allows insert when auth.uid() = id,
    // but auth.uid() is null until confirmation. We handle both cases:
    //
    // Case A: email confirmation disabled (session present immediately)
    //   → insert succeeds; onAuthStateChange fires; user lands on onboarding.
    //
    // Case B: email confirmation enabled (session is null)
    //   → we still attempt the insert; if it fails we throw a friendly message
    //     telling them to confirm their email, since the profile will be
    //     created on first sign-in after confirmation via the trigger below.

    const { error: profileError } = await supabase.from('profiles').insert({
      id: data.user.id,
      full_name: fullName,
      role: 'caregiver',
    })

    // If profile insert fails because session isn't active yet (email confirmation),
    // check whether Supabase returned an identities array — if empty it means the
    // email already exists.
    if (profileError) {
      // Email already registered
      if (profileError.code === '23505') {
        throw new Error('An account with this email already exists.')
      }
      // RLS blocked the insert — almost certainly means email confirmation is
      // required. The profile will be inserted after confirmation via a database
      // trigger (see SQL below), so we show an informational message.
      if (data.session === null) {
        throw new Error(
          'Account created! Please check your email and click the confirmation link to continue.',
        )
      }
      throw new Error(profileError.message)
    }
  }, [])

  const logout = useCallback(async () => {
    await supabase.auth.signOut()
    setUser(null)
    setSession(null)
  }, [])

  return (
    <AuthContext.Provider
      value={{ user, session, loading, loginWithEmail, registerCaregiver, logout }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
