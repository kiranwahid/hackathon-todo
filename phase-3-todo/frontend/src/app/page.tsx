'use client'

/**
 * T022: Landing Page
 * Checks auth status and redirects accordingly:
 * - Authenticated: redirect to /dashboard
 * - Not authenticated: redirect to /signin
 */

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, CheckSquare } from 'lucide-react'
import { useSession } from '@/lib/auth-client'

export default function LandingPage() {
  const router = useRouter()
  const { data: session, isPending } = useSession()

  useEffect(() => {
    console.log('Home page - session:', session, 'isPending:', isPending)
    if (!isPending) {
      if (session?.user) {
        console.log('Redirecting to dashboard')
        router.replace('/dashboard')
      } else {
        console.log('Redirecting to signup')
        router.replace('/signup')
      }
    }
  }, [session, isPending, router])

  // Show loading spinner while checking auth
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500">
      <div className="text-center">
        {/* Logo */}
        <div className="inline-flex items-center justify-center w-20 h-20 bg-white/20 backdrop-blur-sm rounded-2xl mb-6 shadow-lg">
          <CheckSquare className="w-10 h-10 text-white" />
        </div>

        {/* Brand Name */}
        <h1 className="text-4xl font-bold text-white drop-shadow-lg mb-2">
          TaskFlow
        </h1>
        <p className="text-white/80 mb-8">
          Premium Task Management
        </p>

        {/* Loading Indicator */}
        <div className="flex items-center justify-center gap-3">
          <Loader2 className="w-6 h-6 text-white animate-spin" />
          <span className="text-white/90 font-medium">
            Loading...
          </span>
        </div>
      </div>
    </div>
  )
}
