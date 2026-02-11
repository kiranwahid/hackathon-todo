'use client'

/**
 * T045: DeleteTaskDialog Component
 * Confirmation dialog for deleting tasks
 *
 * Features:
 * - Uses AlertDialog from shadcn/ui
 * - Confirmation message
 * - Cancel and Delete buttons
 * - Backdrop blur
 * - Loading state support
 */

import { Trash2, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import type { Task } from '@/types'

interface DeleteTaskDialogProps {
  /** Whether the dialog is open */
  open: boolean
  /** Callback when open state changes */
  onOpenChange: (open: boolean) => void
  /** The task to delete */
  task: Task | null
  /** Callback when delete is confirmed */
  onConfirm?: (taskId: string) => void | Promise<void>
  /** Whether the delete action is in progress */
  isLoading?: boolean
}

export function DeleteTaskDialog({
  open,
  onOpenChange,
  task,
  onConfirm,
  isLoading = false,
}: DeleteTaskDialogProps) {
  const handleConfirm = async () => {
    if (task && onConfirm) {
      await onConfirm(task.id)
    }
    // Close dialog on success (if not loading)
    if (!isLoading) {
      onOpenChange(false)
    }
  }

  // Don't render if no task is provided
  if (!task) return null

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent
        className={cn(
          'sm:max-w-[450px] rounded-xl',
          // Backdrop blur effect
          'backdrop-blur-sm',
          // Border and shadow
          'border-border/50',
          'shadow-xl shadow-black/10 dark:shadow-black/30',
          // Background with slight transparency
          'bg-background/95 dark:bg-background/95'
        )}
      >
        <AlertDialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-destructive/10">
              <Trash2 className="h-5 w-5 text-destructive" />
            </div>
            <AlertDialogTitle className="text-xl font-semibold text-foreground">
              Delete Task
            </AlertDialogTitle>
          </div>
          <AlertDialogDescription className="text-muted-foreground">
            Are you sure you want to delete{' '}
            <span className="font-medium text-foreground">&quot;{task.title}&quot;</span>?
            <br />
            <span className="text-sm">This action cannot be undone.</span>
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter className="mt-4">
          <AlertDialogCancel
            disabled={isLoading}
            className={cn(
              'rounded-lg',
              'border-border/50',
              'hover:bg-muted'
            )}
          >
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={handleConfirm}
            disabled={isLoading}
            className={cn(
              'rounded-lg',
              'bg-destructive hover:bg-destructive/90',
              'text-destructive-foreground',
              'shadow-md shadow-destructive/20',
              'transition-all duration-200'
            )}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 className="mr-2 h-4 w-4" />
                Delete Task
              </>
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

export default DeleteTaskDialog
