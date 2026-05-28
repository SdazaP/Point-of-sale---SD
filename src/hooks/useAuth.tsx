import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react'
import { supabase } from '../lib/supabase'
import type { Profile } from '../types/database'
import { signIn, signOut, getProfile } from '../services/auth'

interface AuthState {
  profile: Profile | null
  isAuthenticated: boolean
  isAdmin: boolean
  isVerifying: boolean
  login: (username: string, password: string) => Promise<string | null>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [isVerifying, setIsVerifying] = useState(true)

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        getProfile(session.user.id)
          .then(setProfile)
          .catch(() => setProfile(null))
          .finally(() => setIsVerifying(false))
      } else {
        setProfile(null)
        setIsVerifying(false)
      }
    })

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        getProfile(session.user.id)
          .then(setProfile)
          .catch(() => setProfile(null))
          .finally(() => setIsVerifying(false))
      } else {
        setIsVerifying(false)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  const login = useCallback(async (username: string, password: string): Promise<string | null> => {
    setIsVerifying(true)
    const result = await signIn(username, password)
    if (result.error || !result.data?.user) {
      setIsVerifying(false)
      return result.error ?? 'Error desconocido'
    }
    const p = await getProfile(result.data.user.id)
    setProfile(p)
    setIsVerifying(false)
    return null
  }, [])

  const logout = useCallback(async () => {
    await signOut()
    setProfile(null)
  }, [])

  return (
    <AuthContext.Provider
      value={{
        profile,
        isAuthenticated: profile !== null,
        isAdmin: profile?.role === 'admin',
        isVerifying,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
