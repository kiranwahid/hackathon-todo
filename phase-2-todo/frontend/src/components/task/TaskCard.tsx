'use client'

/**
 * Enhanced TaskCard Component
 * Features:
 * - Priority badges (High/Medium/Low)
 * - Due date display with overdue indicator
 * - Category badge with custom colors
 * - Soft shadows, hover effects, completion animations
 */

import { useState } from 'react'
import { Pencil, Trash2, MoreVertical, Clock, Check, CalendarDays, GripVertical } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatDate, truncate } from '@/lib/utils'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { PriorityBadge } from './PriorityBadge'
import { DueDateBadge } from './DueDatePicker'
import type { Task, Category } from '@/types'

interface TaskCardProps {
  task: Task
  category?: Category
  onToggleComplete?: (id: string) => void
  onEdit?: (task: Task) => void
  onDelete?: (id: string) => void
  isDragging?: boolean
  dragHandleProps?: any
}

export function TaskCard({
  task,
  category,
  onToggleComplete,
  onEdit,
  onDelete,
  isDragging = false,
  dragHandleProps,
}: TaskCardProps) {
  const [isHovered, setIsHovered] = useState(false)
  const [isToggling, setIsToggling] = useState(false)
  const isCompleted = task.status === 'completed'

  const handleToggleComplete = async () => {
    setIsToggling(true)
    onToggleComplete?.(task.id)
    setTimeout(() => setIsToggling(false), 300)
  }

  const handleEdit = () => {
    onEdit?.(task)
  }

  const handleDelete = () => {
    onDelete?.(task.id)
  }

  return (
    <div
      className={cn(
        // Base styles
        'group relative rounded-xl border bg-card p-4',
        // Smooth transitions
        'transition-all duration-300 ease-in-out',
        // Shadow and hover effects
        'shadow-sm hover:shadow-md',
        'hover:-translate-y-0.5',
        // Border styling
        'border-border/50 hover:border-border',
        // Completed state
        isCompleted && 'opacity-60 hover:opacity-90 bg-card/80',
        // Toggle animation
        isToggling && 'scale-[0.98]',
        // Dragging state
        isDragging && 'shadow-xl rotate-2 scale-105 opacity-90'
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Drag Handle - visible on hover */}
      {dragHandleProps && (
        <div
          {...dragHandleProps}
          className={cn(
            'absolute left-1 top-1/2 -translate-y-1/2 p-1 cursor-grab active:cursor-grabbing',
            'transition-opacity duration-200',
            isHovered ? 'opacity-50 hover:opacity-100' : 'opacity-0'
          )}
        >
          <GripVertical className="h-4 w-4 text-muted-foreground" />
        </div>
      )}

      {/* Priority indicator (top right) */}
      <div className="absolute top-3 right-3">
        <PriorityBadge priority={task.priority || 'medium'} size="sm" showLabel={false} />
      </div>

      {/* Main content */}
      <div className={cn('flex items-start gap-3', dragHandleProps && 'pl-4')}>
        {/* Checkbox */}
        <div className="pt-0.5">
          <Checkbox
            checked={isCompleted}
            onCheckedChange={handleToggleComplete}
            className={cn(
              'h-5 w-5 rounded-md',
              'transition-all duration-300 ease-in-out',
              isCompleted && [
                'bg-green-500 border-green-500 text-white',
                'shadow-sm shadow-green-500/30',
              ],
              !isCompleted && [
                'border-2 border-muted-foreground/30',
                'hover:border-indigo-500 hover:bg-indigo-500/10',
              ],
              isToggling && 'scale-110'
            )}
            aria-label={`Mark "${task.title}" as ${isCompleted ? 'pending' : 'completed'}`}
          />
        </div>

        {/* Task content */}
        <div className="flex-1 min-w-0 pr-8">
          {/* Title */}
          <h3
            className={cn(
              'font-semibold text-card-foreground',
              'transition-all duration-300 ease-in-out',
              isCompleted && [
                'line-through',
                'text-muted-foreground/70',
                'decoration-2 decoration-green-500/50',
              ]
            )}
          >
            {task.title}
          </h3>

          {/* Description */}
          {task.description && (
            <p
              className={cn(
                'mt-1 text-sm text-muted-foreground line-clamp-2',
                'transition-all duration-300',
                isCompleted && [
                  'line-through',
                  'text-muted-foreground/50',
                  'decoration-1',
                ]
              )}
            >
              {truncate(task.description, 120)}
            </p>
          )}

          {/* Metadata row: Category, Due Date, Created */}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {/* Category badge */}
            {category && (
              <span
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border"
                style={{
                  backgroundColor: `${category.color}15`,
                  borderColor: `${category.color}30`,
                  color: category.color,
                }}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: category.color }}
                />
                {category.name}
              </span>
            )}

            {/* Due Date badge */}
            {task.dueDate && (
              <DueDateBadge date={new Date(task.dueDate)} />
            )}

            {/* Created/Completed timestamp */}
            <div className="flex items-center gap-1 text-xs text-muted-foreground/70">
              {isCompleted ? (
                <>
                  <Check className="h-3 w-3 text-green-500" />
                  <span className="text-green-600 dark:text-green-400">Completed</span>
                </>
              ) : (
                <>
                  <Clock className="h-3 w-3" />
                  <span>{formatDate(task.createdAt)}</span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Action buttons - visible on hover */}
      <div
        className={cn(
          'absolute bottom-3 right-3 flex items-center gap-1 transition-all duration-200',
          isHovered ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-2 pointer-events-none'
        )}
      >
        {/* Desktop actions */}
        <div className="hidden sm:flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-primary hover:bg-primary/10"
            onClick={handleEdit}
            aria-label={`Edit "${task.title}"`}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
            onClick={handleDelete}
            aria-label={`Delete "${task.title}"`}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>

        {/* Mobile actions - dropdown menu */}
        <div className="sm:hidden">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground"
                aria-label="Task actions"
              >
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={handleEdit}>
                <Pencil className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={handleDelete}
                className="text-destructive focus:text-destructive"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  )
}

export default TaskCard
