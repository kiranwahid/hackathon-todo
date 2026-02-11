'use client'

/**
 * T035: TaskFilters Component
 * Pill-style filter buttons for task status filtering
 *
 * Features:
 * - Pill buttons for All/Pending/Completed
 * - Active state with indigo accent
 * - Smooth transition on selection
 * - Props: value, onChange
 */

import { cn } from '@/lib/utils'
import { FILTER_OPTIONS } from '@/lib/constants'
import type { FilterValue } from '@/types'

interface TaskFiltersProps {
  /** Current filter value */
  value: FilterValue
  /** Callback when filter changes */
  onChange: (value: FilterValue) => void
  /** Additional CSS classes */
  className?: string
}

export function TaskFilters({ value, onChange, className }: TaskFiltersProps) {
  return (
    <div
      className={cn(
        'inline-flex items-center gap-1 p-1 rounded-lg',
        'bg-muted/50 dark:bg-muted/30',
        'border border-border/30',
        className
      )}
      role="group"
      aria-label="Filter tasks"
    >
      {FILTER_OPTIONS.map((option) => {
        const isActive = value === option.value
        return (
          <button
            key={option.value}
            onClick={() => onChange(option.value as FilterValue)}
            className={cn(
              // Base styles
              'px-4 py-1.5 rounded-md text-sm font-medium',
              'transition-all duration-200',
              'focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:ring-offset-1',
              // Active state - Indigo accent
              isActive && [
                'bg-indigo-600 text-white',
                'shadow-sm shadow-indigo-500/30',
                'dark:bg-indigo-500',
              ],
              // Inactive state
              !isActive && [
                'text-muted-foreground',
                'hover:text-foreground hover:bg-muted',
              ]
            )}
            aria-pressed={isActive}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

export default TaskFilters
