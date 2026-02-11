'use client'

/**
 * T027: TaskList Component
 * Container component for rendering task cards with loading and empty states
 *
 * Features:
 * - Renders array of TaskCard components
 * - Shows EmptyState when no tasks
 * - Shows TaskSkeleton when loading
 * - Grid layout on desktop, stack on mobile
 * - Smooth animations
 */

import { RefreshCcw } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { TaskCard } from './TaskCard'
import { TaskSkeleton } from './TaskSkeleton'
import { EmptyState } from './EmptyState'
import type { TaskListProps, FilterValue } from '@/types'

interface ExtendedTaskListProps extends TaskListProps {
  /** Optional error message */
  error?: string | null
  /** Current filter value for empty state variant */
  filterValue?: FilterValue
  /** Callback when user wants to create a task from empty state */
  onCreateTask?: () => void
  /** Callback when user wants to clear filters from empty state */
  onClearFilters?: () => void
  /** Callback when user wants to retry loading tasks */
  onRetry?: () => void
  /** Additional CSS classes */
  className?: string
}

export function TaskList({
  tasks,
  isLoading = false,
  error,
  filterValue = 'all',
  onToggleComplete,
  onEdit,
  onDelete,
  onCreateTask,
  onClearFilters,
  onRetry,
  className,
}: ExtendedTaskListProps) {
  // Show loading skeleton
  if (isLoading) {
    return (
      <div className={cn('w-full', className)}>
        <TaskSkeleton count={5} />
      </div>
    )
  }

  // Show error state
  if (error) {
    return (
      <div className={cn('w-full', className)}>
        <div className="rounded-xl border border-destructive/50 bg-destructive/10 p-6 text-center">
          <p className="text-destructive font-medium">
            Failed to load tasks
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            {error}
          </p>
          <Button
            onClick={onRetry}
            variant="outline"
            className="mt-4 gap-2"
            aria-label="Retry loading tasks"
          >
            <RefreshCcw className="h-4 w-4" />
            Retry
          </Button>
        </div>
      </div>
    )
  }

  // Show empty state
  if (!tasks || tasks.length === 0) {
    // Determine empty state variant based on filter
    const getEmptyStateVariant = (): 'default' | 'filtered' | 'completed' => {
      if (filterValue === 'pending') return 'completed'
      if (filterValue === 'completed') return 'filtered'
      return 'default'
    }

    return (
      <div className={cn('w-full', className)}>
        <EmptyState
          variant={getEmptyStateVariant()}
          onAction={filterValue === 'all' ? onCreateTask : onClearFilters}
        />
      </div>
    )
  }

  // Render task list
  return (
    <div className={cn('w-full', className)}>
      {/* Grid layout: 1 column on mobile, 2 on tablet, 3 on desktop */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {tasks.map((task, index) => (
          <div
            key={task.id}
            className="animate-fade-in"
            style={{
              animationDelay: `${index * 50}ms`,
              animationFillMode: 'backwards',
            }}
          >
            <TaskCard
              task={task}
              onToggleComplete={onToggleComplete}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          </div>
        ))}
      </div>

      {/* Task count summary */}
      <div className="mt-6 text-center">
        <p className="text-sm text-muted-foreground">
          Showing {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}
          {filterValue !== 'all' && ` (${filterValue})`}
        </p>
      </div>
    </div>
  )
}

export default TaskList
