'use client'

/**
 * T031: NewTaskFab Component (Floating Action Button)
 * Fixed position FAB for creating new tasks
 *
 * Features:
 * - Fixed position bottom-right
 * - Circular button with plus icon
 * - Indigo accent color
 * - Subtle pulse animation on idle
 * - onClick prop to open modal
 */

import { Plus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

interface NewTaskFabProps {
  /** Click handler to open create task modal */
  onClick: () => void
  /** Additional CSS classes */
  className?: string
}

export function NewTaskFab({ onClick, className }: NewTaskFabProps) {
  return (
    <Button
      onClick={onClick}
      size="icon"
      className={cn(
        // Fixed positioning
        'fixed bottom-6 right-6 z-50',
        // Size and shape
        'h-14 w-14 rounded-full',
        // Colors - Indigo accent
        'bg-indigo-600 hover:bg-indigo-700',
        'dark:bg-indigo-500 dark:hover:bg-indigo-600',
        // Shadow effects
        'shadow-lg shadow-indigo-500/30',
        'hover:shadow-xl hover:shadow-indigo-500/40',
        // Pulse animation on idle
        'animate-pulse hover:animate-none',
        // Transition
        'transition-all duration-300',
        // Transform on hover
        'hover:scale-110',
        // Focus styles
        'focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2',
        'dark:focus:ring-offset-gray-900',
        className
      )}
      aria-label="Create new task"
    >
      <Plus className="h-6 w-6 text-white" strokeWidth={2.5} />
    </Button>
  )
}

export default NewTaskFab
