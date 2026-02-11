'use client'

/**
 * T021 + T052: Protected Layout with Navigation
 * - Authentication check with redirect
 * - Sidebar on desktop (hidden on mobile)
 * - MobileHeader + BottomNav on mobile
 * - Responsive main content area
 */

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { useSession } from '@/lib/auth-client'
import { Sidebar, MobileHeader, BottomNav } from '@/components/nav'
import { ChatWidget } from '@/components/chat/ChatWidget'

interface ProtectedLayoutProps {
  children: React.ReactNode
}

export default function ProtectedLayout({ children }: ProtectedLayoutProps) {
  const router = useRouter()
  const { data: session, isPending } = useSession()
  const [createModalTrigger, setCreateModalTrigger] = useState(0)

  useEffect(() => {
    // Redirect to signup if not authenticated and not loading
    if (!isPending && !session?.user) {
      console.log('No session, redirecting to signup')
      router.replace('/signup')
    }
  }, [session, isPending, router])

  // Handler for BottomNav create button - triggers modal in dashboard
  const handleCreateTask = () => {
    // Increment trigger to signal dashboard to open create modal
    setCreateModalTrigger((prev) => prev + 1)
    // Dispatch custom event for cross-component communication
    window.dispatchEvent(new CustomEvent('open-create-task-modal'))
  }

  // Show loading state while checking authentication
  if (isPending) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="w-10 h-10 text-indigo-600 animate-spin mx-auto" />
          <p className="mt-4 text-muted-foreground font-medium">
            Loading your workspace...
          </p>
        </div>
      </div>
    )
  }

  // Show redirecting state
  if (!session?.user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="w-10 h-10 text-indigo-600 animate-spin mx-auto" />
          <p className="mt-4 text-muted-foreground font-medium">
            Redirecting to sign in...
          </p>
        </div>
      </div>
    )
  }

  // Render authenticated layout
  return (
    <div className="min-h-screen bg-background flex">
      {/* Desktop Sidebar - hidden on mobile */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-h-screen lg:min-h-0">
        {/* Mobile Header - visible only on mobile */}
        <MobileHeader />

        {/* Main Content - with padding for bottom nav on mobile */}
        <main
          className="flex-1 overflow-auto pb-20 lg:pb-0"
          role="main"
          aria-label="Main content"
        >
          {children}
        </main>

        {/* Mobile Bottom Navigation - visible only on mobile */}
        <BottomNav onCreateTask={handleCreateTask} />
      </div>

      {/* AI Chat Widget - floating button and panel */}
      <ChatWidget />
    </div>
  )
}
