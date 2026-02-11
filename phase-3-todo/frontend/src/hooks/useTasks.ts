'use client'

/**
 * T028: useTasks Hook
 * Custom hook for managing tasks state and API interactions
 *
 * Features:
 * - Fetch tasks from API (with mock data fallback)
 * - State: tasks, isLoading, error
 * - Methods: fetchTasks, createTask, updateTask, deleteTask, toggleComplete
 * - Uses React state (useState, useEffect)
 * - Includes mock data fallback for development
 */

import { useState, useEffect, useCallback } from 'react'
import { tasksApi } from '@/lib/api'
import type {
  Task,
  TaskStatus,
  CreateTaskInput,
  UpdateTaskInput,
  FilterValue,
  SortField,
  SortDirection,
} from '@/types'

// Mock data for development/fallback
const mockTasks: Task[] = [
  {
    id: '1',
    userId: 'user-1',
    title: 'Complete project documentation',
    description: 'Write comprehensive documentation for the new feature including API endpoints, usage examples, and troubleshooting guide.',
    status: 'pending',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
    updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: '2',
    userId: 'user-1',
    title: 'Review pull requests',
    description: 'Go through pending PRs from the team and provide constructive feedback.',
    status: 'pending',
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: '3',
    userId: 'user-1',
    title: 'Set up CI/CD pipeline',
    description: 'Configure automated testing and deployment for the frontend application.',
    status: 'completed',
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    completedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: '4',
    userId: 'user-1',
    title: 'Design system audit',
    description: 'Review current component library and identify inconsistencies with the design system.',
    status: 'pending',
    createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(), // 30 minutes ago
    updatedAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
  },
  {
    id: '5',
    userId: 'user-1',
    title: 'Team standup notes',
    description: 'Summarize key points from today\'s standup meeting.',
    status: 'completed',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 days ago
    updatedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    completedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
  },
]

interface UseTasksOptions {
  /** Initial filter value */
  initialFilter?: FilterValue
  /** Initial sort field */
  initialSortField?: SortField
  /** Initial sort direction */
  initialSortDirection?: SortDirection
  /** Whether to use mock data (for development) */
  useMockData?: boolean
}

interface UseTasksReturn {
  // State
  tasks: Task[]
  filteredTasks: Task[]
  isLoading: boolean
  error: string | null

  // Stats
  total: number
  pending: number
  completed: number

  // Filter/Sort state
  filter: FilterValue
  sortField: SortField
  sortDirection: SortDirection

  // Actions
  fetchTasks: () => Promise<void>
  retryFetch: () => Promise<void>
  createTask: (data: CreateTaskInput) => Promise<Task | null>
  updateTask: (id: string, data: UpdateTaskInput) => Promise<Task | null>
  deleteTask: (id: string) => Promise<boolean>
  toggleComplete: (id: string) => Promise<Task | null>

  // Filter/Sort actions
  setFilter: (filter: FilterValue) => void
  setSortField: (field: SortField) => void
  setSortDirection: (direction: SortDirection) => void
  toggleSortDirection: () => void
}

export function useTasks(options: UseTasksOptions = {}): UseTasksReturn {
  const {
    initialFilter = 'all',
    initialSortField = 'createdAt',
    initialSortDirection = 'desc',
    useMockData = false, // Changed: Use real API by default, not mock data
  } = options

  // Core state
  const [tasks, setTasks] = useState<Task[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Filter and sort state
  const [filter, setFilter] = useState<FilterValue>(initialFilter)
  const [sortField, setSortField] = useState<SortField>(initialSortField)
  const [sortDirection, setSortDirection] = useState<SortDirection>(initialSortDirection)

  // Calculate stats
  const total = tasks.length
  const pending = tasks.filter((t) => t.status === 'pending').length
  const completed = tasks.filter((t) => t.status === 'completed').length

  // Filter and sort tasks
  const filteredTasks = tasks
    .filter((task) => {
      if (filter === 'all') return true
      return task.status === filter
    })
    .sort((a, b) => {
      const aValue = a[sortField]
      const bValue = b[sortField]

      if (sortField === 'title') {
        const comparison = aValue.localeCompare(bValue)
        return sortDirection === 'asc' ? comparison : -comparison
      }

      // Date fields
      const aDate = new Date(aValue).getTime()
      const bDate = new Date(bValue).getTime()
      return sortDirection === 'asc' ? aDate - bDate : bDate - aDate
    })

  // Fetch tasks from API or use mock data
  const fetchTasks = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      if (useMockData) {
        // Simulate network delay for mock data
        await new Promise((resolve) => setTimeout(resolve, 800))
        setTasks(mockTasks)
      } else {
        const response = await tasksApi.list()
        setTasks(response.tasks || response || [])
      }
    } catch (err) {
      console.error('Failed to fetch tasks:', err)
      // Fallback to mock data on error
      setTasks(mockTasks)
      setError(err instanceof Error ? err.message : 'Failed to fetch tasks')
    } finally {
      setIsLoading(false)
    }
  }, [useMockData])

  // Retry fetch with retry capability
  const retryFetch = useCallback(async () => {
    return fetchTasks()
  }, [fetchTasks])

  // Create a new task
  const createTask = useCallback(async (data: CreateTaskInput): Promise<Task | null> => {
    setError(null)

    try {
      if (useMockData) {
        // Create mock task
        const newTask: Task = {
          id: `task-${Date.now()}`,
          userId: 'user-1',
          title: data.title,
          description: data.description,
          status: 'pending',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }
        setTasks((prev) => [newTask, ...prev])
        return newTask
      }

      const newTask = await tasksApi.create(data)
      setTasks((prev) => [newTask, ...prev])
      return newTask
    } catch (err) {
      console.error('Failed to create task:', err)
      setError(err instanceof Error ? err.message : 'Failed to create task')
      return null
    }
  }, [useMockData])

  // Update an existing task
  const updateTask = useCallback(async (
    id: string,
    data: UpdateTaskInput
  ): Promise<Task | null> => {
    setError(null)

    try {
      if (useMockData) {
        // Update mock task
        setTasks((prev) =>
          prev.map((task) =>
            task.id === id
              ? {
                  ...task,
                  ...data,
                  updatedAt: new Date().toISOString(),
                  ...(data.status === 'completed' && !task.completedAt
                    ? { completedAt: new Date().toISOString() }
                    : {}),
                }
              : task
          )
        )
        const updatedTask = tasks.find((t) => t.id === id)
        return updatedTask ? { ...updatedTask, ...data } : null
      }

      const updatedTask = await tasksApi.update(id, data)
      setTasks((prev) =>
        prev.map((task) => (task.id === id ? updatedTask : task))
      )
      return updatedTask
    } catch (err) {
      console.error('Failed to update task:', err)
      setError(err instanceof Error ? err.message : 'Failed to update task')
      return null
    }
  }, [useMockData, tasks])

  // Delete a task
  const deleteTask = useCallback(async (id: string): Promise<boolean> => {
    setError(null)

    try {
      if (useMockData) {
        // Delete mock task
        setTasks((prev) => prev.filter((task) => task.id !== id))
        return true
      }

      await tasksApi.delete(id)
      setTasks((prev) => prev.filter((task) => task.id !== id))
      return true
    } catch (err) {
      console.error('Failed to delete task:', err)
      setError(err instanceof Error ? err.message : 'Failed to delete task')
      return false
    }
  }, [useMockData])

  // Toggle task completion status
  const toggleComplete = useCallback(async (id: string): Promise<Task | null> => {
    const task = tasks.find((t) => t.id === id)
    if (!task) return null

    const newStatus: TaskStatus = task.status === 'completed' ? 'pending' : 'completed'
    return updateTask(id, { status: newStatus })
  }, [tasks, updateTask])

  // Toggle sort direction
  const toggleSortDirection = useCallback(() => {
    setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'))
  }, [])

  // Initial fetch
  useEffect(() => {
    fetchTasks()
  }, [fetchTasks])

  // Re-fetch when chatbot modifies tasks
  useEffect(() => {
    const handleTasksUpdated = () => {
      fetchTasks()
    }
    window.addEventListener('tasks-updated', handleTasksUpdated)
    return () => {
      window.removeEventListener('tasks-updated', handleTasksUpdated)
    }
  }, [fetchTasks])

  return {
    // State
    tasks,
    filteredTasks,
    isLoading,
    error,

    // Stats
    total,
    pending,
    completed,

    // Filter/Sort state
    filter,
    sortField,
    sortDirection,

    // Actions
    fetchTasks,
    retryFetch,
    createTask,
    updateTask,
    deleteTask,
    toggleComplete,

    // Filter/Sort actions
    setFilter,
    setSortField,
    setSortDirection,
    toggleSortDirection,
  }
}

export default useTasks
