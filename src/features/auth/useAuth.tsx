import React, { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '@/shared/lib/supabase'
import { authService } from './authService'
import type { AuthState } from './types'
import { isSessionExpired, clearSessionStart, ensureSessionStart } from './sessionLimit'

interface AuthContextType extends AuthState {
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AuthState>({
    session: null,
    user: null,
    profile: null,
    isLoading: true,
  })

  useEffect(() => {
    let mounted = true
    let safetyTimeout: ReturnType<typeof setTimeout>

    const startSafetyTimeout = () => {
      clearTimeout(safetyTimeout)
      safetyTimeout = setTimeout(() => {
        if (mounted) {
          setState(prev => ({ ...prev, isLoading: false }))
        }
      }, 8000)
    }

    const clearSafetyTimeout = () => {
      clearTimeout(safetyTimeout)
    }

    const handleAuthEvent = async (event: string, session: any) => {
      if (event === 'SIGNED_OUT' || !session) {
        clearSessionStart()
        if (mounted) {
          setState({ session: null, user: null, profile: null, isLoading: false })
        }
        return
      }

      if (['SIGNED_IN', 'TOKEN_REFRESHED', 'INITIAL_SESSION'].includes(event)) {
        if (mounted) setState(prev => ({ ...prev, isLoading: true }))
        startSafetyTimeout()

        try {
          if (isSessionExpired()) {
            await authService.signOut()
            clearSessionStart()
            window.location.href = '/login?error=session_expired'
            return
          }

          ensureSessionStart()

          const profile = await authService.getProfile(session.user.id)
          
          if (!profile) {
            await authService.signOut()
            clearSessionStart()
            window.location.href = '/login?error=profile_missing'
            return
          }

          if (profile.is_active === false) {
            await authService.signOut()
            clearSessionStart()
            window.location.href = '/login?error=deactivated'
            return
          }

          if (mounted) {
            setState({
              session,
              user: session.user,
              profile,
              isLoading: false,
            })
          }
        } catch (error) {
          console.error('Error handling auth event:', error)
          if (mounted) {
            setState(prev => ({ ...prev, isLoading: false }))
          }
        } finally {
          clearSafetyTimeout()
          if (mounted) {
            setState(prev => ({ ...prev, isLoading: false }))
          }
        }
      }
    }

    // Initial check
    supabase.auth.getSession().then(({ data: { session }, error }) => {
      if (error) {
        console.warn('Supabase session error:', error.message)
      }
      handleAuthEvent('INITIAL_SESSION', session)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return
      handleAuthEvent(event, session)
    })

    return () => {
      mounted = false
      clearSafetyTimeout()
      subscription.unsubscribe()
    }
  }, [])

  const signOut = async () => {
    await authService.signOut()
    clearSessionStart()
  }

  return (
    <AuthContext.Provider value={{ ...state, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
