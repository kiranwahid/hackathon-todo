/**
 * Premium Frontend UI - Application Constants
 * T009: Shared constants for the Todo application
 */

// ============================================
// Filter Options
// ============================================

export const FILTER_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'completed', label: 'Completed' },
] as const

export type FilterOption = (typeof FILTER_OPTIONS)[number]

// ============================================
// Sort Options
// ============================================

export const SORT_OPTIONS = [
  { value: 'createdAt', label: 'Date Created' },
  { value: 'title', label: 'Title' },
  { value: 'updatedAt', label: 'Last Updated' },
] as const

export type SortOption = (typeof SORT_OPTIONS)[number]

// ============================================
// API Configuration
// ============================================

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

export const API_ENDPOINTS = {
  // Auth
  SIGN_IN: '/auth/signin',
  SIGN_UP: '/auth/signup',
  SIGN_OUT: '/auth/signout',
  REFRESH_TOKEN: '/auth/refresh',
  FORGOT_PASSWORD: '/auth/forgot-password',
  RESET_PASSWORD: '/auth/reset-password',

  // User
  ME: '/users/me',
  UPDATE_PROFILE: '/users/me',
  CHANGE_PASSWORD: '/users/me/password',

  // Tasks
  TASKS: '/tasks',
  TASK: (id: string) => `/tasks/${id}`,
  TASK_STATUS: (id: string) => `/tasks/${id}/status`,
} as const

// ============================================
// UI Constants
// ============================================

export const TOAST_DURATION = 4000 // milliseconds

export const DEBOUNCE_DELAY = 300 // milliseconds

export const ANIMATION_DURATION = 300 // milliseconds

export const SKELETON_COUNT = 5 // number of skeleton items to show

// ============================================
// Pagination
// ============================================

export const DEFAULT_PAGE_SIZE = 10

export const PAGE_SIZE_OPTIONS = [10, 20, 50] as const

// ============================================
// Theme
// ============================================

export const THEME_OPTIONS = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' },
] as const

// ============================================
// Validation Constants
// ============================================

export const VALIDATION = {
  TASK_TITLE_MAX: 200,
  TASK_DESCRIPTION_MAX: 2000,
  PASSWORD_MIN: 8,
  NAME_MAX: 100,
} as const

// ============================================
// Local Storage Keys
// ============================================

export const STORAGE_KEYS = {
  THEME: 'todo-theme',
  TOKEN: 'todo-token',
  USER: 'todo-user',
  FILTER: 'todo-filter',
  SORT: 'todo-sort',
} as const

// ============================================
// Status Colors
// ============================================

export const STATUS_COLORS = {
  pending: {
    bg: 'bg-yellow-100 dark:bg-yellow-900/30',
    text: 'text-yellow-800 dark:text-yellow-200',
    dot: 'bg-yellow-500',
  },
  completed: {
    bg: 'bg-green-100 dark:bg-green-900/30',
    text: 'text-green-800 dark:text-green-200',
    dot: 'bg-green-500',
  },
} as const

// ============================================
// Route Paths
// ============================================

export const ROUTES = {
  HOME: '/',
  SIGN_IN: '/signin',
  SIGN_UP: '/signup',
  DASHBOARD: '/dashboard',
  PROFILE: '/profile',
  SETTINGS: '/settings',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
} as const

// ============================================
// Error Messages
// ============================================

export const ERROR_MESSAGES = {
  GENERIC: 'Something went wrong. Please try again.',
  NETWORK: 'Network error. Please check your connection.',
  UNAUTHORIZED: 'Your session has expired. Please sign in again.',
  NOT_FOUND: 'The requested resource was not found.',
  VALIDATION: 'Please check your input and try again.',
} as const
