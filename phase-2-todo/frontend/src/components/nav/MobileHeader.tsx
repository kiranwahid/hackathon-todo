'use client'

/**
 * T052: Mobile Header Component
 * Shows on mobile devices with logo and user menu
 */

import { ListTodo } from 'lucide-react'
import { ThemeToggle } from './ThemeToggle'
import { UserMenu } from './UserMenu'

export function MobileHeader() {
  return (
    <header className="lg:hidden sticky top-0 z-40 flex items-center justify-between px-4 py-3 bg-card/95 backdrop-blur-lg border-b border-border safe-area-pt">
      {/* Logo */}
      <div className="flex items-center gap-2">
        <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 shadow-md">
          <ListTodo className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-base font-bold text-foreground">TaskFlow</h1>
        </div>
      </div>

      {/* Right side actions */}
      <div className="flex items-center gap-2">
        <ThemeToggle variant="icon" />
        <UserMenu variant="header" />
      </div>
    </header>
  )
}
