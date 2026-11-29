import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import { DEMO_USERS } from '../lib/demoData'

const SESSION_KEY = 'berita-sekolah-demo-session'
const USERS_KEY = 'berita-sekolah-demo-auth-users'

const AuthContext = createContext(null)

function demoUsers() {
  try {
    const saved = JSON.parse(localStorage.getItem(USERS_KEY) || 'null')
    if (Array.isArray(saved) && saved.length) return saved
  } catch {
    // abaikan data rusak
  }
  localStorage.setItem(USERS_KEY, JSON.stringify(DEMO_USERS))
  return DEMO_USERS
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    async function restore() {
      if (!isSupabaseConfigured) {
        try {
          const saved = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null')
          if (active) setUser(saved)
        } catch {
          if (active) setUser(null)
        }
        if (active) setLoading(false)
        return
      }

      const { data } = await supabase.auth.getSession()
      const sessionUser = data?.session?.user
      if (sessionUser && active) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('id,full_name,role,avatar_url')
          .eq('id', sessionUser.id)
          .maybeSingle()
        setUser({
          id: sessionUser.id,
          email: sessionUser.email,
          ...(profile || { full_name: sessionUser.email, role: 'writer' }),
        })
      }
      if (active) setLoading(false)
    }

    restore()

    let subscription
    if (isSupabaseConfigured) {
      subscription = supabase.auth.onAuthStateChange(async (_event, session) => {
        if (!active) return
        if (!session?.user) {
          setUser(null)
          return
        }
        const { data: profile } = await supabase
          .from('profiles')
          .select('id,full_name,role,avatar_url')
          .eq('id', session.user.id)
          .maybeSingle()
        setUser({
          id: session.user.id,
          email: session.user.email,
          ...(profile || { full_name: session.user.email, role: 'writer' }),
        })
      })
    }

    return () => {
      active = false
      subscription?.data?.subscription?.unsubscribe()
    }
  }, [])

  const value = useMemo(
    () => ({
      user,
      role: user?.role || null,
      isAdmin: user?.role === 'admin',
      loading,
      isDemo: !isSupabaseConfigured,
      async signIn(email, password) {
        if (isSupabaseConfigured) {
          const { data, error } = await supabase.auth.signInWithPassword({ email, password })
          if (error) throw error
          return data.user
        }
        const account = demoUsers().find(
          (u) => u.email.toLowerCase() === String(email).trim().toLowerCase(),
        )
        if (!account) throw new Error('Akun tidak ditemukan pada data contoh.')
        if (String(password).length < 6) throw new Error('Kata sandi minimal 6 karakter.')
        const session = { ...account }
        localStorage.setItem(SESSION_KEY, JSON.stringify(session))
        setUser(session)
        return session
      },
      async signOut() {
        if (isSupabaseConfigured) {
          const { error } = await supabase.auth.signOut()
          if (error) throw error
        } else {
          localStorage.removeItem(SESSION_KEY)
        }
        setUser(null)
      },
    }),
    [loading, user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth harus dipakai di dalam AuthProvider.')
  return context
}
