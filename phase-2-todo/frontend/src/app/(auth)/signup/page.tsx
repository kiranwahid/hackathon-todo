/**
 * T019: Sign Up Page
 * Uses AuthForm with mode="signup"
 * Welcome message and link to signin
 */

import { Metadata } from 'next'
import { AuthForm } from '@/components/auth/AuthForm'

export const metadata: Metadata = {
  title: 'Sign Up | TaskFlow',
  description: 'Create your TaskFlow account to start managing tasks beautifully',
}

export default function SignUpPage() {
  return (
    <div>
      {/* Welcome Header */}
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 tracking-tight">
          Create your account
        </h2>
        <p className="text-gray-500 mt-2 text-sm">
          Start your journey to better task management
        </p>
      </div>

      {/* Auth Form */}
      <AuthForm mode="signup" />
    </div>
  )
}
