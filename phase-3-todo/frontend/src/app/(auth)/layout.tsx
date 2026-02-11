/**
 * T017: Auth Route Group Layout
 * Centered container with gradient background and glassmorphism card effect
 */

import { CheckSquare } from 'lucide-react'

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 p-4">
      <div className="w-full max-w-md">
        {/* Logo/Branding Area */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl mb-4 shadow-lg">
            <CheckSquare className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white drop-shadow-lg tracking-tight">
            TaskFlow
          </h1>
          <p className="text-white/80 mt-2 text-sm font-medium">
            Premium Task Management
          </p>
        </div>

        {/* Glassmorphism Card Container */}
        <div className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl rounded-2xl shadow-2xl p-8 border border-white/20 dark:border-gray-800">
          {children}
        </div>

        {/* Footer */}
        <p className="text-center text-white/60 text-xs mt-6">
          Secure, fast, and beautifully designed
        </p>
      </div>
    </div>
  )
}
