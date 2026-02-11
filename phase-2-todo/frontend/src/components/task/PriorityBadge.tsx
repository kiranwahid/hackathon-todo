'use client'

/**
 * Priority Badge Component
 * Displays task priority with color-coded badge
 */

import { cn } from '@/lib/utils'
import { Flag, AlertTriangle, ArrowDown } from 'lucide-react'
import type { Priority } from '@/types'

interface PriorityBadgeProps {
  priority: Priority
  size?: 'sm' | 'md' | 'lg'
  showLabel?: boolean
  className?: string
}

const priorityConfig = {
  high: {
    label: 'High',
    icon: AlertTriangle,
    bgColor: 'bg-red-100 dark:bg-red-900/30',
    textColor: 'text-red-700 dark:text-red-300',
    borderColor: 'border-red-200 dark:border-red-800',
    dotColor: 'bg-red-500',
  },
  medium: {
    label: 'Medium',
    icon: Flag,
    bgColor: 'bg-amber-100 dark:bg-amber-900/30',
    textColor: 'text-amber-700 dark:text-amber-300',
    borderColor: 'border-amber-200 dark:border-amber-800',
    dotColor: 'bg-amber-500',
  },
  low: {
    label: 'Low',
    icon: ArrowDown,
    bgColor: 'bg-green-100 dark:bg-green-900/30',
    textColor: 'text-green-700 dark:text-green-300',
    borderColor: 'border-green-200 dark:border-green-800',
    dotColor: 'bg-green-500',
  },
}

const sizeConfig = {
  sm: {
    badge: 'px-1.5 py-0.5 text-xs gap-1',
    icon: 'h-3 w-3',
    dot: 'h-1.5 w-1.5',
  },
  md: {
    badge: 'px-2 py-1 text-xs gap-1.5',
    icon: 'h-3.5 w-3.5',
    dot: 'h-2 w-2',
  },
  lg: {
    badge: 'px-2.5 py-1.5 text-sm gap-2',
    icon: 'h-4 w-4',
    dot: 'h-2.5 w-2.5',
  },
}

export function PriorityBadge({
  priority,
  size = 'md',
  showLabel = true,
  className,
}: PriorityBadgeProps) {
  const config = priorityConfig[priority]
  const sizeClasses = sizeConfig[size]
  const Icon = config.icon

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full font-medium border',
        config.bgColor,
        config.textColor,
        config.borderColor,
        sizeClasses.badge,
        className
      )}
      title={`${config.label} priority`}
    >
      <span className={cn('rounded-full', config.dotColor, sizeClasses.dot)} />
      {showLabel && <span>{config.label}</span>}
    </span>
  )
}

// Simple dot indicator for compact display
export function PriorityDot({
  priority,
  className,
}: {
  priority: Priority
  className?: string
}) {
  const config = priorityConfig[priority]

  return (
    <span
      className={cn('inline-block h-2 w-2 rounded-full', config.dotColor, className)}
      title={`${config.label} priority`}
    />
  )
}
