'use client'

/**
 * T050: Bottom Navigation Component
 * Mobile-only fixed navigation bar at the bottom of the screen
 */

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, ListTodo, Plus, User, Settings } from 'lucide-react'
import { cn } from '@/lib/utils'

interface NavItem {
  href: string
  label: string
  icon: React.ComponentType<{ className?: string }>
}

const navItems: NavItem[] = [
  { href: '/dashboard', label: 'Home', icon: Home },
  { href: '/dashboard', label: 'Tasks', icon: ListTodo },
]

interface BottomNavProps {
  onCreateTask?: () => void
}

export function BottomNav({ onCreateTask }: BottomNavProps) {
  const pathname = usePathname()

  return (
    <nav
      className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-lg border-t border-border safe-area-pb"
      aria-label="Mobile navigation"
    >
      <div className="flex items-center justify-around h-16 px-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href
          const Icon = item.icon
          return (
            <Link
              key={item.label}
              href={item.href}
              className={cn(
                'flex flex-col items-center justify-center flex-1 h-full gap-1 rounded-lg',
                'transition-colors duration-200',
                'hover:bg-accent/50',
                'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-inset',
                isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-muted-foreground'
              )}
              aria-current={isActive ? 'page' : undefined}
            >
              <div
                className={cn(
                  'flex items-center justify-center w-10 h-10 rounded-xl transition-all',
                  isActive && 'bg-indigo-100 dark:bg-indigo-950'
                )}
              >
                <Icon
                  className={cn(
                    'w-5 h-5 transition-transform',
                    isActive && 'scale-110'
                  )}
                />
              </div>
              <span className={cn('text-xs font-medium', isActive && 'font-semibold')}>
                {item.label}
              </span>
            </Link>
          )
        })}

        {/* Central Create Button */}
        {onCreateTask && (
          <button
            onClick={onCreateTask}
            className={cn(
              'flex flex-col items-center justify-center flex-1 h-full gap-1',
              'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-inset rounded-lg'
            )}
            aria-label="Create new task"
          >
            <div className="flex items-center justify-center w-12 h-12 -mt-4 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/30">
              <Plus className="w-6 h-6 text-white" />
            </div>
            <span className="text-xs font-medium text-muted-foreground">New</span>
          </button>
        )}
      </div>
    </nav>
  )
}
