'use client'

/**
 * Tasks Page - Full Task Management
 * Features:
 * - Advanced filters (status, priority, category)
 * - Sort options
 * - Task list with all features
 */

import { useState } from 'react'
import { Plus, Filter, SortAsc } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { TaskList } from '@/components/task/TaskList'
import { TaskFilters } from '@/components/task/TaskFilters'
import { TaskSort } from '@/components/task/TaskSort'
import { CreateTaskModal } from '@/components/task/CreateTaskModal'
import { useTasks } from '@/hooks/useTasks'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export default function TasksPage() {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const {
    filteredTasks,
    isLoading,
    error,
    total,
    pending,
    completed,
    filter,
    setFilter,
    sortField,
    setSortField,
    sortDirection,
    toggleSortDirection,
    createTask,
    updateTask,
    deleteTask,
    toggleComplete,
  } = useTasks()

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Tasks</h1>
            <p className="text-muted-foreground mt-1">
              Manage all your tasks in one place
            </p>
          </div>
          <Button
            onClick={() => setIsCreateModalOpen(true)}
            className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-lg shadow-indigo-500/25"
          >
            <Plus className="mr-2 h-4 w-4" />
            New Task
          </Button>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 border-blue-200/50 dark:border-blue-800/50">
            <CardContent className="pt-4">
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{total}</div>
              <div className="text-sm text-blue-600/70 dark:text-blue-400/70">Total Tasks</div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/20 dark:to-orange-950/20 border-amber-200/50 dark:border-amber-800/50">
            <CardContent className="pt-4">
              <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">{pending}</div>
              <div className="text-sm text-amber-600/70 dark:text-amber-400/70">Pending</div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 border-green-200/50 dark:border-green-800/50">
            <CardContent className="pt-4">
              <div className="text-2xl font-bold text-green-600 dark:text-green-400">{completed}</div>
              <div className="text-sm text-green-600/70 dark:text-green-400/70">Completed</div>
            </CardContent>
          </Card>
        </div>

        {/* Filters & Sort */}
        <Card className="mb-6">
          <CardContent className="py-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <TaskFilters filter={filter} onFilterChange={setFilter} />
              </div>
              <div className="flex items-center gap-2">
                <SortAsc className="h-4 w-4 text-muted-foreground" />
                <TaskSort
                  sortField={sortField}
                  sortDirection={sortDirection}
                  onSortFieldChange={setSortField}
                  onSortDirectionToggle={toggleSortDirection}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Task List */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              Task List
              <Badge variant="secondary" className="font-normal">
                {filteredTasks.length} {filteredTasks.length === 1 ? 'task' : 'tasks'}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <TaskList
              tasks={filteredTasks}
              isLoading={isLoading}
              error={error}
              onToggleComplete={toggleComplete}
              onUpdate={updateTask}
              onDelete={deleteTask}
            />
          </CardContent>
        </Card>

        {/* Create Task Modal */}
        <CreateTaskModal
          open={isCreateModalOpen}
          onOpenChange={setIsCreateModalOpen}
          onCreateTask={createTask}
        />
      </div>
    </div>
  )
}
