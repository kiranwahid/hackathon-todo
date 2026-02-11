'use client'

/**
 * T040: EditTaskModal Component
 * Modal dialog for editing existing tasks
 *
 * Features:
 * - Similar to CreateTaskModal
 * - Pre-fills TaskForm with existing task data
 * - Title: "Edit Task"
 * - Props: open, onOpenChange, task, onSuccess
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
import type { Task, UpdateTaskInput } from '@/types'

interface EditTaskModalProps {
  /** Whether the modal is open */
  open: boolean
  /** Callback when open state changes */
  onOpenChange: (open: boolean) => void
  /** The task to edit */
  task: Task | null
  /** Callback when task is successfully updated */
  onSuccess?: (taskId: string, data: UpdateTaskInput) => void | Promise<void>
  /** Whether the form is in loading state */
  isLoading?: boolean
}

export function EditTaskModal({
  open,
  onOpenChange,
  task,
  onSuccess,
  isLoading = false,
}: EditTaskModalProps) {
  const handleSubmit = async (data: UpdateTaskInput) => {
    if (task && onSuccess) {
      await onSuccess(task.id, data)
    }
    // Close modal on success (if not loading)
    if (!isLoading) {
      onOpenChange(false)
    }
  }

  const handleCancel = () => {
    onOpenChange(false)
  }

  // Don't render if no task is provided
  if (!task) return null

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
            Edit Task
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Update the task details below.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4">
          <TaskForm
            initialData={task}
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            isLoading={isLoading}
          />
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default EditTaskModal
