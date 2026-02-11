'use client'

/**
 * T020: Sign In Page
 * Uses AuthForm with mode="signin"
 * Handles ?expired=true query param for session expiration message
 */

import { useSearchParams } from 'next/navigation'
import { Suspense } from 'react'
import { AlertCircle } from 'lucide-react'
import { AuthForm } from '@/components/auth/AuthForm'

function SignInContent() {
  const searchParams = useSearchParams()
  const expired = searchParams.get('expired') === 'true'

  return (
    <div>
      {/* Session Expired Warning */}
      {expired && (
        <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-amber-800">
              Session Expired
            </p>
            <p className="text-sm text-amber-700 mt-0.5">
              Your session has expired. Please sign in again to continue.
            </p>
          </div>
        </div>
      )}

      {/* Welcome Header */}
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 tracking-tight">
          Welcome back
        </h2>
        <p className="text-gray-500 mt-2 text-sm">
          Sign in to continue to your dashboard
        </p>
      </div>

      {/* Auth Form */}
      <AuthForm mode="signin" />
    </div>
  )
}

export default function SignInPage() {
  return (
    <Suspense fallback={
      <div className="text-center py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-3/4 mx-auto mb-4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2 mx-auto"></div>
        </div>
      </div>
    }>
      <SignInContent />
    </Suspense>
  )
}
