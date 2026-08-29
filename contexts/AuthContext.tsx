import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import { getStaffRole } from '../lib/api/auth'

type AuthContextType = {
  session: Session | null
  loading: boolean
  isStaff: boolean
}

const AuthContext = createContext<AuthContextType>({ session: null, loading: true, isStaff: false })

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [isStaff, setIsStaff] = useState(false)

  async function checkSession(currentSession: Session | null) {
    setSession(currentSession)
    if (currentSession) {
      const role = await getStaffRole()
      setIsStaff(role !== null)
    } else {
      setIsStaff(false)
    }
    setLoading(false)
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      checkSession(session)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        checkSession(session)
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  return (
    <AuthContext.Provider value={{ session, loading, isStaff }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)