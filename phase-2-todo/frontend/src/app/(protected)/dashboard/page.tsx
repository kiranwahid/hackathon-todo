'use client'

/**
 * T029 + T033 + T042 + T047 + T064-T067: Dashboard Page
 * Main authenticated user dashboard with full task management
 *
 * Features:
 * - Time-appropriate greeting using getGreeting()
 * - Task summary stats (total, pending, completed)
 * - TaskList component integration
 * - CreateTaskModal integration (T033)
 * - EditTaskModal integration (T042)
 * - DeleteTaskDialog integration (T047)
 * - NewTaskFab integration (T033)
 * - TaskFilters and TaskSort components
 * - Responsive layout
 * - Premium aesthetic
 * - Accessibility: ARIA labels, focus rings, semantic HTML (T064-T067)
 * - Keyboard navigation support
 * - Event listener for BottomNav create task trigger
 */

import { useState, useEffect, useCallback } from 'react'
import { CheckCircle2, Circle, ListTodo, Plus, Filter } from 'lucide-react'
import { cn } from '@/lib/utils'
import { getGreeting } from '@/lib/utils'
import { useUser } from '@/hooks/useUser'
import { useTasks } from '@/hooks/useTasks'
import { TaskList } from '@/components/task/TaskList'
import { CreateTaskModal } from '@/components/task/CreateTaskModal'
import { EditTaskModal } from '@/components/task/EditTaskModal'
import { DeleteTaskDialog } from '@/components/task/DeleteTaskDialog'
import { NewTaskFab } from '@/components/task/NewTaskFab'
import { TaskFilters } from '@/components/task/TaskFilters'
import { TaskSort } from '@/components/task/TaskSort'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { FILTER_OPTIONS } from '@/lib/constants'
import type { FilterValue, Task, CreateTaskInput, UpdateTaskInput } from '@/types'

export default function DashboardPage() {
  const { user } = useUser()
  const {
    filteredTasks,
    isLoading,
    error,
    total,
    pending,
    completed,
    filter,
    sortField,
    sortDirection,
    setFilter,
    setSortField,
    setSortDirection,
    createTask,
    updateTask,
    deleteTask,
    toggleComplete,
    retryFetch,
  } = useTasks()

  // Modal states
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [deletingTask, setDeletingTask] = useState<Task | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Get user's first name for greeting
  const firstName = user?.name?.split(' ')[0] || 'there'
  const greeting = getGreeting()

  // Handler to open create modal (memoized for event listener)
  const handleOpenCreateModal = useCallback(() => {
    setIsCreateModalOpen(true)
  }, [])

  // Listen for custom event from BottomNav to open create modal
  useEffect(() => {
    const handleEvent = () => {
      handleOpenCreateModal()
    }
    window.addEventListener('open-create-task-modal', handleEvent)
    return () => {
      window.removeEventListener('open-create-task-modal', handleEvent)
    }
  }, [handleOpenCreateModal])

  // Keyboard shortcut: Ctrl/Cmd + N to create new task
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'n') {
        e.preventDefault()
        handleOpenCreateModal()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [handleOpenCreateModal])

  // Stat cards data
  const stats = [
    {
      label: 'Total Tasks',
      value: total,
      icon: ListTodo,
      color: 'text-blue-600 dark:text-blue-400',
      bgColor: 'bg-blue-100 dark:bg-blue-900/30',
      ariaLabel: `${total} total tasks`,
    },
    {
      label: 'Pending',
      value: pending,
      icon: Circle,
      color: 'text-yellow-600 dark:text-yellow-400',
      bgColor: 'bg-yellow-100 dark:bg-yellow-900/30',
      ariaLabel: `${pending} pending tasks`,
    },
    {
      label: 'Completed',
      value: completed,
      icon: CheckCircle2,
      color: 'text-green-600 dark:text-green-400',
      bgColor: 'bg-green-100 dark:bg-green-900/30',
      ariaLabel: `${completed} completed tasks`,
    },
  ]

  // Handlers
  const handleCreateTask = async (data: CreateTaskInput) => {
    setIsSubmitting(true)
    try {
      await createTask(data)
      setIsCreateModalOpen(false)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleOpenEditModal = (task: Task) => {
    setEditingTask(task)
    setIsEditModalOpen(true)
  }

  const handleEditTask = async (taskId: string, data: UpdateTaskInput) => {
    setIsSubmitting(true)
    try {
      await updateTask(taskId, data)
      setIsEditModalOpen(false)
      setEditingTask(null)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleOpenDeleteDialog = (taskId: string) => {
    const task = filteredTasks.find((t) => t.id === taskId) || null
    setDeletingTask(task)
    setIsDeleteDialogOpen(true)
  }

  const handleConfirmDelete = async (taskId: string) => {
    setIsSubmitting(true)
    try {
      await deleteTask(taskId)
      setIsDeleteDialogOpen(false)
      setDeletingTask(null)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleToggleComplete = async (taskId: string) => {
    await toggleComplete(taskId)
  }

  const handleClearFilters = () => {
    setFilter('all')
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border shadow-sm" role="banner">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            {/* Greeting */}
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
                {greeting}, {firstName}
              </h1>
              <p className="mt-1 text-muted-foreground" aria-live="polite">
                {pending > 0
                  ? `You have ${pending} pending ${pending === 1 ? 'task' : 'tasks'} to complete`
                  : 'All caught up! Great work!'}
              </p>
            </div>

            {/* Create task button (desktop) */}
            <Button
              onClick={handleOpenCreateModal}
              className={cn(
                'gap-2 rounded-xl px-6 py-5',
                'bg-indigo-600 hover:bg-indigo-700',
                'dark:bg-indigo-500 dark:hover:bg-indigo-600',
                'shadow-lg shadow-indigo-500/25 hover:shadow-xl hover:shadow-indigo-500/30',
                'transition-all duration-200',
                'hidden sm:flex',
                'focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2'
              )}
              aria-label="Create new task"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>New Task</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8" aria-label="Task management">
        {/* Stats Grid */}
        <section aria-label="Task statistics" className="mb-8">
          <h2 className="sr-only">Task Statistics</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {stats.map((stat) => {
              const Icon = stat.icon
              return (
                <Card
                  key={stat.label}
                  className="border-border/50 shadow-sm hover:shadow-md transition-shadow focus-within:ring-2 focus-within:ring-ring"
                  tabIndex={0}
                  role="region"
                  aria-label={stat.ariaLabel}
                >
                  <CardContent className="p-5">
                    <div className="flex items-center gap-4">
                      <div className={cn('p-3 rounded-xl', stat.bgColor)} aria-hidden="true">
                        <Icon className={cn('w-6 h-6', stat.color)} />
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-foreground">
                          {stat.value}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {stat.label}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </section>

        {/* Filter and Sort Controls */}
        <section aria-label="Task filters and sorting" className="mb-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <h2 className="text-xl font-semibold text-foreground flex items-center gap-2">
              <ListTodo className="w-5 h-5 text-muted-foreground" aria-hidden="true" />
              Your Tasks
            </h2>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full sm:w-auto">
              {/* Filter pills (pill-style filters for larger screens) */}
              <div className="hidden md:block">
                <TaskFilters value={filter} onChange={setFilter} />
              </div>

              {/* Filter dropdown (for smaller screens) */}
              <div className="flex items-center gap-2 flex-1 sm:flex-initial md:hidden">
                <Filter className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                <Select
                  value={filter}
                  onValueChange={(value) => setFilter(value as FilterValue)}
                >
                  <SelectTrigger
                    className="w-full sm:w-35 rounded-lg focus:ring-2 focus:ring-ring"
                    aria-label="Filter tasks by status"
                  >
                    <SelectValue placeholder="Filter" />
                  </SelectTrigger>
                  <SelectContent>
                    {FILTER_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Sort controls */}
              <TaskSort
                sortField={sortField}
                sortDirection={sortDirection}
                onFieldChange={setSortField}
                onDirectionChange={setSortDirection}
              />
            </div>
          </div>
        </section>

        {/* Task List */}
        <section aria-label="Task list">
          <TaskList
            tasks={filteredTasks}
            isLoading={isLoading}
            error={error}
            filterValue={filter}
            onToggleComplete={handleToggleComplete}
            onEdit={handleOpenEditModal}
            onDelete={handleOpenDeleteDialog}
            onCreateTask={handleOpenCreateModal}
            onClearFilters={handleClearFilters}
            onRetry={retryFetch}
          />
        </section>
      </main>

      {/* FAB for mobile (visible only on smaller screens, hidden when BottomNav is present) */}
      <div className="hidden" aria-hidden="true">
        <NewTaskFab onClick={handleOpenCreateModal} />
      </div>

      {/* Create Task Modal */}
      <CreateTaskModal
        open={isCreateModalOpen}
        onOpenChange={setIsCreateModalOpen}
        onSuccess={handleCreateTask}
        isLoading={isSubmitting}
      />

      {/* Edit Task Modal */}
      <EditTaskModal
        open={isEditModalOpen}
        onOpenChange={(open) => {
          setIsEditModalOpen(open)
          if (!open) setEditingTask(null)
        }}
        task={editingTask}
        onSuccess={handleEditTask}
        isLoading={isSubmitting}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteTaskDialog
        open={isDeleteDialogOpen}
        onOpenChange={(open) => {
          setIsDeleteDialogOpen(open)
          if (!open) setDeletingTask(null)
        }}
        task={deletingTask}
        onConfirm={handleConfirmDelete}
        isLoading={isSubmitting}
      />
    </div>
  )
}
