'use client'

/**
 * T025: TaskSkeleton Component
 * Loading skeleton with shimmer animation matching TaskCard shape
 *
 * Features:
 * - Shimmer animation effect
 * - Same shape/dimensions as TaskCard
 * - Configurable count (default: 5)
 * - Dark mode support
 */

import { cn } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'
import { SKELETON_COUNT } from '@/lib/constants'

interface TaskSkeletonProps {
  count?: number
  className?: string
}

function TaskSkeletonItem({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'relative rounded-xl border border-border/50 bg-card p-4',
        'shadow-sm',
        className
      )}
    >
      {/* Status indicator dot skeleton */}
      <Skeleton className="absolute top-4 right-4 h-2 w-2 rounded-full" />

      <div className="flex items-start gap-3 pr-8">
        {/* Checkbox skeleton */}
        <Skeleton className="h-5 w-5 rounded-md shrink-0 mt-0.5" />

        {/* Content skeleton */}
        <div className="flex-1 min-w-0 space-y-3">
          {/* Title skeleton */}
          <Skeleton className="h-5 w-3/4" />

          {/* Description skeleton - two lines */}
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>

          {/* Timestamp skeleton */}
          <div className="flex items-center gap-1.5">
            <Skeleton className="h-3 w-3 rounded-full" />
            <Skeleton className="h-3 w-16" />
          </div>
        </div>
      </div>
    </div>
  )
}

export function TaskSkeleton({ count = SKELETON_COUNT, className }: TaskSkeletonProps) {
  return (
    <div className={cn('space-y-3', className)}>
      {Array.from({ length: count }).map((_, index) => (
        <TaskSkeletonItem key={index} />
      ))}
    </div>
  )
}

// Also export individual item for flexibility
export { TaskSkeletonItem }

export default TaskSkeleton
