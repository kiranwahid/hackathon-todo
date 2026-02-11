'use client'

/**
 * T030: TaskForm Component
 * Reusable form for creating and editing tasks
 *
 * Features:
 * - Title input (required), description textarea (optional)
 * - Uses react-hook-form with taskSchema from lib/schemas.ts
 * - Loading state on submit
 * - Props: onSubmit callback, initialData for edit mode, isLoading
 */

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { taskSchema } from '@/lib/schemas'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import type { Task, CreateTaskInput } from '@/types'
import type { z } from 'zod'

type TaskFormValues = z.infer<typeof taskSchema>

interface TaskFormProps {
  /** Initial data for edit mode */
  initialData?: Task | null
  /** Callback when form is submitted */
  onSubmit: (data: CreateTaskInput) => void | Promise<void>
  /** Callback when cancel is clicked */
  onCancel?: () => void
  /** Whether the form is in loading state */
  isLoading?: boolean
  /** Additional CSS classes */
  className?: string
}

export function TaskForm({
  initialData,
  onSubmit,
  onCancel,
  isLoading = false,
  className,
}: TaskFormProps) {
  const isEditMode = !!initialData

  const form = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: initialData?.title || '',
      description: initialData?.description || '',
    },
  })

  const handleSubmit = async (values: TaskFormValues) => {
    await onSubmit({
      title: values.title,
      description: values.description || undefined,
    })
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(handleSubmit)}
        className={cn('space-y-4', className)}
      >
        {/* Title Field */}
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-foreground font-medium">
                Title <span className="text-destructive">*</span>
              </FormLabel>
              <FormControl>
                <Input
                  placeholder="What needs to be done?"
                  disabled={isLoading}
                  className={cn(
                    'rounded-lg border-border/50 bg-background',
                    'focus:border-primary focus:ring-primary/20',
                    'placeholder:text-muted-foreground/60'
                  )}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Description Field */}
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-foreground font-medium">
                Description{' '}
                <span className="text-muted-foreground text-xs font-normal">
                  (optional)
                </span>
              </FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Add more details about this task..."
                  disabled={isLoading}
                  rows={4}
                  className={cn(
                    'rounded-lg border-border/50 bg-background resize-none',
                    'focus:border-primary focus:ring-primary/20',
                    'placeholder:text-muted-foreground/60'
                  )}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Form Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          {onCancel && (
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isLoading}
              className="rounded-lg"
            >
              Cancel
            </Button>
          )}
          <Button
            type="submit"
            disabled={isLoading || !form.formState.isDirty}
            className={cn(
              'rounded-lg px-6',
              'bg-primary hover:bg-primary/90',
              'shadow-md shadow-primary/20 hover:shadow-lg hover:shadow-primary/30',
              'transition-all duration-200'
            )}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {isEditMode ? 'Saving...' : 'Creating...'}
              </>
            ) : (
              <>{isEditMode ? 'Save Changes' : 'Create Task'}</>
            )}
          </Button>
        </div>
      </form>
    </Form>
  )
}

export default TaskForm
