'use client'

/**
 * T054: Theme Toggle Component
 * Toggles between light/dark themes with smooth animation
 */

import { useTheme } from 'next-themes'
import { useEffect, useState } from 'react'
import { Sun, Moon, Monitor } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'

interface ThemeToggleProps {
  variant?: 'icon' | 'dropdown'
  className?: string
}

export function ThemeToggle({ variant = 'icon', className }: ThemeToggleProps) {
  const { theme, setTheme, resolvedTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  // Prevent hydration mismatch
  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return (
      <Button
        variant="ghost"
        size="icon"
        className={cn('h-9 w-9', className)}
        aria-label="Toggle theme"
        disabled
      >
        <div className="h-5 w-5 animate-pulse rounded bg-muted" />
      </Button>
    )
  }

  // Simple icon toggle between light/dark
  if (variant === 'icon') {
    const isDark = resolvedTheme === 'dark'
    return (
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setTheme(isDark ? 'light' : 'dark')}
        className={cn(
          'h-9 w-9 transition-colors hover:bg-accent',
          className
        )}
        aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      >
        <Sun
          className={cn(
            'h-5 w-5 transition-all',
            isDark ? 'rotate-0 scale-100' : 'rotate-90 scale-0'
          )}
        />
        <Moon
          className={cn(
            'absolute h-5 w-5 transition-all',
            isDark ? '-rotate-90 scale-0' : 'rotate-0 scale-100'
          )}
        />
        <span className="sr-only">Toggle theme</span>
      </Button>
    )
  }

  // Dropdown with all theme options
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className={cn('h-9 w-9', className)}
          aria-label="Select theme"
        >
          <Sun
            className={cn(
              'h-5 w-5 transition-all',
              resolvedTheme === 'dark' ? 'rotate-0 scale-0' : 'rotate-0 scale-100'
            )}
          />
          <Moon
            className={cn(
              'absolute h-5 w-5 transition-all',
              resolvedTheme === 'dark' ? 'rotate-0 scale-100' : 'rotate-90 scale-0'
            )}
          />
          <span className="sr-only">Toggle theme</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem
          onClick={() => setTheme('light')}
          className={cn(
            'cursor-pointer',
            theme === 'light' && 'bg-accent'
          )}
        >
          <Sun className="mr-2 h-4 w-4" />
          Light
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => setTheme('dark')}
          className={cn(
            'cursor-pointer',
            theme === 'dark' && 'bg-accent'
          )}
        >
          <Moon className="mr-2 h-4 w-4" />
          Dark
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => setTheme('system')}
          className={cn(
            'cursor-pointer',
            theme === 'system' && 'bg-accent'
          )}
        >
          <Monitor className="mr-2 h-4 w-4" />
          System
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
