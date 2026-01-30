import { getSession, isMockAuthEnabled } from './auth-client'

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

export async function api<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const session = await getSession()

  // Build auth headers based on auth mode
  const authHeaders: Record<string, string> = {}

  if (isMockAuthEnabled && session?.data?.user?.id) {
    // Mock auth: send X-Dev-User-Id for backend dev mode bypass
    authHeaders['X-Dev-User-Id'] = session.data.user.id
  } else if (session?.data?.session?.token) {
    // Real auth: send JWT token
    authHeaders['Authorization'] = `Bearer ${session.data.session.token}`
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders,
      ...options.headers,
    },
  })

  if (res.status === 401) {
    window.location.href = '/signin?expired=true'
    throw new Error('Session expired')
  }

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: 'Unknown error' }))
    throw new Error(error.message || 'API request failed')
  }

  return res.json()
}

import type {
  Task,
  TaskListResponse,
  CreateTaskInput,
  UpdateTaskInput,
  Category,
  CategoryListResponse,
  CreateCategoryInput,
  UpdateCategoryInput
} from '@/types'

// Task API helpers
export const tasksApi = {
  list: (params?: Record<string, string>) =>
    api<TaskListResponse>(`/api/tasks${params ? '?' + new URLSearchParams(params) : ''}`),
  get: (id: string) => api<Task>(`/api/tasks/${id}`),
  create: (data: CreateTaskInput) =>
    api<Task>('/api/tasks', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: UpdateTaskInput) =>
    api<Task>(`/api/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  delete: (id: string) =>
    api<void>(`/api/tasks/${id}`, { method: 'DELETE' }),
  reorder: (tasks: { id: string; sortOrder: number }[]) =>
    Promise.all(tasks.map(t => api<Task>(`/api/tasks/${t.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ sort_order: t.sortOrder })
    }))),
}

// Category API helpers
export const categoriesApi = {
  list: () => api<CategoryListResponse>('/api/categories'),
  get: (id: number) => api<Category>(`/api/categories/${id}`),
  create: (data: CreateCategoryInput) =>
    api<Category>('/api/categories', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: number, data: UpdateCategoryInput) =>
    api<Category>(`/api/categories/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  delete: (id: number) =>
    api<void>(`/api/categories/${id}`, { method: 'DELETE' }),
}
