'use client'

/**
 * T062: Global Error Boundary
 * Catches errors in the root layout
 * Must include html and body tags as it replaces the root layout
 */

import { useEffect } from 'react'
import { AlertTriangle, RefreshCcw } from 'lucide-react'

interface GlobalErrorProps {
  error: Error & { digest?: string }
  reset: () => void
}

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error('Global application error:', error)
  }, [error])

  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center p-4 font-sans antialiased">
        <div className="w-full max-w-md bg-white dark:bg-gray-900 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
          {/* Header */}
          <div className="p-6 text-center border-b border-gray-200 dark:border-gray-800">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
              <AlertTriangle className="h-8 w-8 text-red-600 dark:text-red-400" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              Critical Error
            </h1>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              The application encountered a critical error and cannot continue.
            </p>
          </div>

          {/* Content */}
          <div className="p-6 space-y-4">
            {/* Error details (only in development) */}
            {process.env.NODE_ENV === 'development' && error.message && (
              <div className="p-4 bg-gray-100 dark:bg-gray-800 rounded-lg">
                <p className="text-sm font-mono text-gray-700 dark:text-gray-300 break-all">
                  {error.message}
                </p>
                {error.digest && (
                  <p className="text-xs font-mono text-gray-500 mt-2">
                    Error ID: {error.digest}
                  </p>
                )}
              </div>
            )}

            {/* Retry button */}
            <button
              onClick={reset}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
            >
              <RefreshCcw className="h-5 w-5" />
              Reload Application
            </button>

            {/* Help text */}
            <p className="text-center text-sm text-gray-500 dark:text-gray-400">
              If this problem persists, please contact support.
            </p>
          </div>
        </div>
      </body>
    </html>
  )
}
