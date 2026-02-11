'use client'

/**
 * T032: CreateTaskModal Component
 * Modal dialog for creating new tasks
 *
 * Features:
 * - Uses Dialog from shadcn/ui
 * - Backdrop blur effect
 * - Contains TaskForm
 * - Title: "Create New Task"
 * - Props: open, onOpenChange, onSuccess callback
 */

import { cn } from '@/lib/utils'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { TaskForm } from './TaskForm'
import type { CreateTaskInput } from '@/types'

interface CreateTaskModalProps {
  /** Whether the modal is open */
  open: boolean
  /** Callback when open state changes */
  onOpenChange: (open: boolean) => void
  /** Callback when task is successfully created */
  onSuccess?: (data: CreateTaskInput) => void | Promise<void>
  /** Whether the form is in loading state */
  isLoading?: boolean
}

export function CreateTaskModal({
  open,
  onOpenChange,
  onSuccess,
  isLoading = false,
}: CreateTaskModalProps) {
  const handleSubmit = async (data: CreateTaskInput) => {
    if (onSuccess) {
      await onSuccess(data)
    }
    // Close modal on success (if not loading)
    if (!isLoading) {
      onOpenChange(false)
    }
  }

  const handleCancel = () => {
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          'sm:max-w-[500px] rounded-xl',
          // Backdrop blur effect
          'backdrop-blur-sm',
          // Border and shadow
          'border-border/50',
          'shadow-xl shadow-black/10 dark:shadow-black/30',
          // Background with slight transparency
          'bg-background/95 dark:bg-background/95'
        )}
      >
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-foreground">
            Create New Task
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Add a new task to your list. Fill in the details below.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4">
          <TaskForm
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            isLoading={isLoading}
          />
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default CreateTaskModal
