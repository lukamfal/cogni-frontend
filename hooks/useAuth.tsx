'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { api, Role, User } from '@/lib/api'

/** Where each kind of account lands after signing in. */
export const homeFor = (user: Pick<User, 'role'>) => (user.role === 'caregiver' ? '/acompanhar' : '/dashboard')
import { useRouter } from 'next/navigation'

interface AuthContextType {
  user: User | null
  loading: boolean
  /** With `as`, refuses (without signing in) an account of the other kind. */
  login: (email: string, password: string, as?: Role) => Promise<void>
  register: (name: string, email: string, password: string, role: Role) => Promise<void>
  logout: () => void
  /** Replace the signed-in user, e.g. after the plan changes. */
  updateUser: (u: User) => void
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  // The saved login lives in localStorage, which only exists in the browser,
  // so it is read after mount to keep hydration in sync.
  useEffect(() => {
    const token = localStorage.getItem('cogni_token')
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (!token) { setLoading(false); return }
    api.auth.me()
      .then(setUser)
      .catch(() => localStorage.removeItem('cogni_token'))
      .finally(() => setLoading(false))
  }, [])

  const login = async (email: string, password: string, as?: Role) => {
    const res = await api.auth.login(email, password)
    if (as && res.user.role !== as) {
      throw new Error(res.user.role === 'caregiver'
        ? 'Esta conta é de acompanhante. Toque em “Acompanhante” acima e entre de novo.'
        : 'Esta conta é de paciente. Toque em “Paciente” acima e entre de novo.')
    }
    localStorage.setItem('cogni_token', res.access_token)
    setUser(res.user)
    router.push(homeFor(res.user))
  }

  const register = async (name: string, email: string, password: string, role: Role) => {
    const res = await api.auth.register({ name, email, password, role })
    localStorage.setItem('cogni_token', res.access_token)
    setUser(res.user)
    router.push(homeFor(res.user))
  }

  const logout = () => {
    localStorage.removeItem('cogni_token')
    setUser(null)
    router.push('/')
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser: setUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
