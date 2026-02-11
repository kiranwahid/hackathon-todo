'use client'

/**
 * T026: EmptyState Component
 * Elegant empty state display for when there are no tasks
 *
 * Features:
 * - Friendly illustration using Lucide icons
 * - Configurable message and icon
 * - Call-to-action support
 * - Dark mode support
 */

import { ClipboardList, Plus, Inbox, CheckCircle2, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

interface EmptyStateProps {
  /** Primary message to display */
  title?: string
  /** Secondary description text */
  description?: string
  /** Custom icon component */
  icon?: LucideIcon
  /** Show add task CTA button */
  showAction?: boolean
  /** Custom action button text */
  actionText?: string
  /** Action button click handler */
  onAction?: () => void
  /** Additional CSS classes */
  className?: string
  /** Variant changes the visual style */
  variant?: 'default' | 'filtered' | 'completed'
}

const variantConfig = {
  default: {
    icon: ClipboardList,
    title: 'No tasks yet',
    description: 'Create your first task to get started with organizing your day.',
  },
  filtered: {
    icon: Inbox,
    title: 'No matching tasks',
    description: 'Try adjusting your filters to see more tasks.',
  },
  completed: {
    icon: CheckCircle2,
    title: 'All caught up!',
    description: 'You have completed all your tasks. Great job!',
  },
}

export function EmptyState({
  title,
  description,
  icon,
  showAction = true,
  actionText = 'Create Task',
  onAction,
  className,
  variant = 'default',
}: EmptyStateProps) {
  const config = variantConfig[variant]
  const IconComponent = icon || config.icon
  const displayTitle = title || config.title
  const displayDescription = description || config.description

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center py-16 px-4 text-center',
        className
      )}
    >
      {/* Icon container with subtle background */}
      <div className="relative mb-6">
        {/* Background glow effect */}
        <div className="absolute inset-0 bg-primary/10 rounded-full blur-xl scale-150 opacity-50" />

        {/* Icon wrapper */}
        <div
          className={cn(
            'relative flex items-center justify-center',
            'w-20 h-20 rounded-2xl',
            'bg-gradient-to-br from-muted/50 to-muted',
            'border border-border/50',
            'shadow-sm'
          )}
        >
          <IconComponent
            className="w-10 h-10 text-muted-foreground/70"
            strokeWidth={1.5}
          />
        </div>
      </div>

      {/* Title */}
      <h3 className="text-xl font-semibold text-foreground mb-2">
        {displayTitle}
      </h3>

      {/* Description */}
      <p className="text-muted-foreground max-w-sm mb-6 leading-relaxed">
        {displayDescription}
      </p>

      {/* Call to action button */}
      {showAction && variant === 'default' && (
        <Button
          onClick={onAction}
          className={cn(
            'gap-2 rounded-xl px-6 py-5',
            'bg-primary hover:bg-primary/90',
            'shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30',
            'transition-all duration-200'
          )}
        >
          <Plus className="w-4 h-4" />
          {actionText}
        </Button>
      )}

      {/* Subtle hint for filtered state */}
      {variant === 'filtered' && (
        <Button
          variant="ghost"
          onClick={onAction}
          className="text-muted-foreground hover:text-foreground"
        >
          Clear filters
        </Button>
      )}
    </div>
  )
}

export default EmptyState
