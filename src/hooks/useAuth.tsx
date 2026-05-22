import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'
import type { Profile } from '../types/database'
import { loginWithPin } from '../services/auth'

interface AuthState {
  profile: Profile | null
  isAuthenticated: boolean
  isAdmin: boolean
  login: (pin: string) => Promise<boolean>
  logout: () => void
}

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null)

  const login = useCallback(async (pin: string): Promise<boolean> => {
    const user = await loginWithPin(pin)
    if (!user) return false
    setProfile(user)
    return true
  }, [])

  const logout = useCallback(() => {
    setProfile(null)
  }, [])

  return (
    <AuthContext.Provider
      value={{
        profile,
        isAuthenticated: profile !== null,
        isAdmin: profile?.role === 'admin',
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
