/**
 * T061: Not Found Page
 * Displays a 404 error with navigation options
 */

'use client'

import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Home, ArrowLeft, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function NotFound() {
  const router = useRouter()

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="max-w-md w-full text-center">
        {/* 404 Visual */}
        <div className="mb-8">
          <h1 className="text-9xl font-bold text-indigo-600 dark:text-indigo-400 opacity-20">
            404
          </h1>
          <div className="-mt-16">
            <Search className="w-16 h-16 mx-auto text-muted-foreground" aria-hidden="true" />
          </div>
        </div>

        {/* Message */}
        <div className="space-y-3 mb-8">
          <h2 className="text-2xl font-bold text-foreground">
            Page not found
          </h2>
          <p className="text-muted-foreground">
            The page you&apos;re looking for doesn&apos;t exist or has been moved.
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Button asChild variant="default" className="w-full sm:w-auto gap-2">
            <Link href="/dashboard">
              <Home className="w-4 h-4" aria-hidden="true" />
              Go to Dashboard
            </Link>
          </Button>
          <Button
            variant="outline"
            className="w-full sm:w-auto gap-2"
            onClick={() => router.back()}
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Go Back
          </Button>
        </div>
      </div>
    </div>
  )
}
