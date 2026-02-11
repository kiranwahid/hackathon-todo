/**
 * Premium Frontend UI - TypeScript Types
 * T006: Core type definitions for the Todo application
 */

// ============================================
// Task Types
// ============================================

export type TaskStatus = 'pending' | 'completed'
export type Priority = 'low' | 'medium' | 'high'

export interface Task {
  id: string
  userId: string
  title: string
  description?: string
  status: TaskStatus
  priority: Priority
  dueDate?: string
  categoryId?: number
  sortOrder: number
  createdAt: string
  updatedAt: string
  completedAt?: string
}

// ============================================
// Category Types
// ============================================

export interface Category {
  id: number
  userId: string
  name: string
  color: string
  createdAt: string
}

export interface CategoryListResponse {
  categories: Category[]
  total: number
}

// ============================================
// User Types
// ============================================

export interface User {
  id: string
  email: string
  name: string
  avatar?: string
  createdAt: string
}

// ============================================
// Theme Types
// ============================================

export type Theme = 'light' | 'dark' | 'system'

// ============================================
// Filter & Sort Types
// ============================================

export type FilterValue = 'all' | 'pending' | 'completed'
export type PriorityFilter = 'all' | Priority

export type SortField = 'createdAt' | 'title' | 'updatedAt' | 'dueDate' | 'priority' | 'sortOrder'

export type SortDirection = 'asc' | 'desc'

export interface SortState {
  field: SortField
  direction: SortDirection
}

// ============================================
// API Response Types
// ============================================

export interface AuthResponse {
  user: User
  token: string
  expiresAt: string
}

export interface TaskListResponse {
  tasks: Task[]
  total: number
  pending: number
  completed: number
}

export interface ApiError {
  message: string
  code?: string
  details?: Record<string, string[]>
}

// ============================================
// Input Types (for forms/mutations)
// ============================================

export interface CreateTaskInput {
  title: string
  description?: string
  priority?: Priority
  dueDate?: string
  categoryId?: number
}

export interface UpdateTaskInput {
  title?: string
  description?: string
  status?: TaskStatus
  priority?: Priority
  dueDate?: string
  categoryId?: number
  sortOrder?: number
}

export interface CreateCategoryInput {
  name: string
  color?: string
}

export interface UpdateCategoryInput {
  name?: string
  color?: string
}

export interface SignInInput {
  email: string
  password: string
}

export interface SignUpInput extends SignInInput {
  name: string
}

// ============================================
// UI State Types
// ============================================

export interface FilterState {
  value: FilterValue
}

export interface PaginationState {
  page: number
  limit: number
  total: number
}

export interface LoadingState {
  isLoading: boolean
  error?: string | null
}

// ============================================
// Component Props Types
// ============================================

export interface TaskCardProps {
  task: Task
  onToggleComplete?: (id: string) => void
  onEdit?: (task: Task) => void
  onDelete?: (id: string) => void
}

export interface TaskListProps {
  tasks: Task[]
  isLoading?: boolean
  onToggleComplete?: (id: string) => void
  onEdit?: (task: Task) => void
  onDelete?: (id: string) => void
}

export interface TaskFormProps {
  initialData?: Task
  onSubmit: (data: CreateTaskInput | UpdateTaskInput) => void
  onCancel?: () => void
  isLoading?: boolean
}

// ============================================
// Utility Types
// ============================================

export type WithRequired<T, K extends keyof T> = T & { [P in K]-?: T[P] }

export type Prettify<T> = {
  [K in keyof T]: T[K]
} & {}
