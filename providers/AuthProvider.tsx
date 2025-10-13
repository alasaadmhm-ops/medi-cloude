'use client'

import { type ReactNode, createContext, useRef, useContext, useEffect } from 'react'
import { useStore } from 'zustand'
import { type AuthStore, type AuthStoreApi, createAuthStore, defaultAuthState, initAuthState } from '@/lib/stores/auth.store'
import { AuthState } from '@/types/auth'
import { useRouter } from 'next/navigation'
import { authEvents } from '@/lib/api'
import { toast } from 'sonner'

const AuthStoreContext = createContext<AuthStoreApi | undefined>(undefined)

export interface AuthProviderProps {
  children: ReactNode
  initialState: AuthState
}

export const AuthProvider = ({ children, initialState }: AuthProviderProps) => {
  const router = useRouter()
  const storeRef = useRef<AuthStoreApi | null>(null)
  if (storeRef.current === null) {
    storeRef.current = createAuthStore(initialState)
  }

  useEffect(() => {
    const unsubscribe = authEvents.on('unauthorized', async () => {
      await storeRef.current?.getState().logout(false)
      router.push('/auth/login')
      toast.error('Session expired. Please login again.')
      unsubscribe()
    })

    return () => {}
  }, [router, storeRef.current])

  return (
    <AuthStoreContext.Provider value={storeRef.current}>
      {children}
    </AuthStoreContext.Provider>
  )
}

export const useAuthStore = <T,>(selector: (store: AuthStore) => T): T => {
  const authStoreContext = useContext(AuthStoreContext)
  if (!authStoreContext) {
    throw new Error('useAuthStore must be used within AuthProvider')
  }
  return useStore(authStoreContext, selector)
}
