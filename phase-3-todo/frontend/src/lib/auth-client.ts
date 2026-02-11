/**
 * T010: Better Auth Client Configuration
 *
 * Supports two modes:
 * 1. Real auth: Uses Better Auth API endpoints (requires backend)
 * 2. Mock auth: Uses localStorage for development/testing without backend
 *
 * Set NEXT_PUBLIC_USE_MOCK_AUTH=true in .env.local to enable mock mode
 */

import { useState, useEffect, useCallback } from 'react'
import { createAuthClient } from "better-auth/react"
import { jwtClient } from "better-auth/client/plugins"

// Check if we should use mock auth (for development without backend)
const useMockAuth = process.env.NEXT_PUBLIC_USE_MOCK_AUTH === 'true'

// Real auth client using Better Auth with JWT plugin
export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  plugins: [jwtClient()],
})

// Mock user data for development
const MOCK_USER = {
  id: 'mock-user-1',
  email: 'demo@example.com',
  name: 'Demo User',
  image: null,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
}

const MOCK_SESSION = {
  user: MOCK_USER,
  session: {
    id: 'mock-session-1',
    userId: MOCK_USER.id,
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
  },
}

// Storage key for mock auth state
const MOCK_AUTH_KEY = 'mock-auth-session'

// Helper to get/set mock auth state
const getMockSession = () => {
  if (typeof window === 'undefined') return null
  const stored = localStorage.getItem(MOCK_AUTH_KEY)
  if (stored) {
    try {
      return JSON.parse(stored)
    } catch {
      return null
    }
  }
  return null
}

const setMockSession = (session: typeof MOCK_SESSION | null) => {
  if (typeof window === 'undefined') return
  if (session) {
    localStorage.setItem(MOCK_AUTH_KEY, JSON.stringify(session))
  } else {
    localStorage.removeItem(MOCK_AUTH_KEY)
  }
}

// Mock sign in function
const mockSignIn = {
  email: async ({ email, password }: { email: string; password: string }) => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500))

    // Simple validation
    if (!email || !password) {
      return { error: { message: 'Email and password are required' } }
    }

    if (password.length < 8) {
      return { error: { message: 'Password must be at least 8 characters' } }
    }

    // Create session with email
    const session = {
      ...MOCK_SESSION,
      user: { ...MOCK_USER, email, name: email.split('@')[0] },
    }
    setMockSession(session)

    return { data: session, error: null }
  },
}

// Mock sign up function
const mockSignUp = {
  email: async ({ email, password, name }: { email: string; password: string; name: string }) => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500))

    // Simple validation
    if (!email || !password || !name) {
      return { error: { message: 'All fields are required' } }
    }

    if (password.length < 8) {
      return { error: { message: 'Password must be at least 8 characters' } }
    }

    // Create session
    const session = {
      ...MOCK_SESSION,
      user: { ...MOCK_USER, email, name },
    }
    setMockSession(session)

    return { data: session, error: null }
  },
}

// Mock sign out function
const mockSignOut = async () => {
  await new Promise(resolve => setTimeout(resolve, 200))
  setMockSession(null)
  return { error: null }
}

// Mock useSession hook - uses React state to be reactive
function useMockSession() {
  const [session, setSessionState] = useState<typeof MOCK_SESSION | null>(() => {
    // Initialize with stored session if available (client-side only)
    if (typeof window !== 'undefined') {
      return getMockSession()
    }
    return null
  })
  const [isPending, setIsPending] = useState(() => {
    // Not pending if we're on client and already have session check
    return typeof window === 'undefined'
  })

  useEffect(() => {
    // On mount, check for existing session
    const stored = getMockSession()
    setSessionState(stored)
    setIsPending(false)

    // Listen for storage changes (for multi-tab sync)
    const handleStorage = (e: StorageEvent) => {
      if (e.key === MOCK_AUTH_KEY) {
        setSessionState(e.newValue ? JSON.parse(e.newValue) : null)
      }
    }
    window.addEventListener('storage', handleStorage)

    // Check for changes from same tab (localStorage doesn't trigger storage event in same tab)
    const interval = setInterval(() => {
      const current = getMockSession()
      setSessionState((prev) => {
        const prevStr = JSON.stringify(prev)
        const currentStr = JSON.stringify(current)
        return prevStr === currentStr ? prev : current
      })
    }, 300)

    return () => {
      window.removeEventListener('storage', handleStorage)
      clearInterval(interval)
    }
  }, [])

  return {
    data: session,
    isPending,
    error: null,
  }
}

// Mock getSession function for API calls
const mockGetSession = async () => {
  const session = getMockSession()
  return { data: session, error: null }
}

// Export either mock or real auth based on environment
export const signIn = useMockAuth ? mockSignIn : authClient.signIn
export const signUp = useMockAuth ? mockSignUp : authClient.signUp
export const signOut = useMockAuth ? mockSignOut : authClient.signOut
export const useSession = useMockAuth ? useMockSession : authClient.useSession
export const getSession = useMockAuth ? mockGetSession : authClient.getSession

// Export a helper to check if mock auth is enabled
export const isMockAuthEnabled = useMockAuth
