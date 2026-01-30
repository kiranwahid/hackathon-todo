# Data Model: Premium Frontend UI

**Branch**: `005-premium-frontend-ui` | **Date**: 2026-01-24

## Overview

This document defines the frontend data model, derived from the feature specification's Key Entities section. These TypeScript types represent the client-side data structures.

---

## Core Entities

### User

Represents an authenticated individual.

```typescript
interface User {
  id: string           // UUID from backend
  email: string        // User's email address
  name: string         // Display name
  avatar?: string      // Optional avatar URL
  createdAt: string    // ISO 8601 timestamp
}
```

**Source**: Key Entities (User) from spec.md

---

### Task

Represents a todo item belonging to a user.

```typescript
type TaskStatus = 'pending' | 'completed'

interface Task {
  id: string           // UUID from backend
  userId: string       // Owner's user ID (for validation)
  title: string        // Required, max 200 chars
  description?: string // Optional, max 2000 chars
  status: TaskStatus   // 'pending' or 'completed'
  createdAt: string    // ISO 8601 timestamp
  updatedAt: string    // ISO 8601 timestamp
  completedAt?: string // ISO 8601 timestamp, set when completed
}
```

**Validation Rules**:
- `title`: Required, 1-200 characters
- `description`: Optional, 0-2000 characters
- `status`: Must be 'pending' or 'completed'

**Source**: Key Entities (Task) from spec.md

---

### Theme

Represents user's theme preference.

```typescript
type Theme = 'light' | 'dark' | 'system'

interface ThemeState {
  current: Theme       // User's selected preference
  resolved: 'light' | 'dark'  // Actual applied theme
}
```

**Persistence**: localStorage via next-themes

**Source**: Key Entities (Theme) from spec.md

---

### FilterState

Represents current task list filter selection.

```typescript
type FilterValue = 'all' | 'pending' | 'completed'

interface FilterState {
  current: FilterValue  // Currently active filter
}
```

**Default**: 'all'

**Source**: Key Entities (FilterState) from spec.md

---

### SortState

Represents current task list sort selection.

```typescript
type SortField = 'createdAt' | 'title' | 'updatedAt'
type SortDirection = 'asc' | 'desc'

interface SortState {
  field: SortField      // Field to sort by
  direction: SortDirection  // Sort direction
}
```

**Default**: `{ field: 'createdAt', direction: 'desc' }` (newest first)

**Source**: Key Entities (SortState) from spec.md

---

## API Response Types

### AuthResponse

```typescript
interface AuthResponse {
  user: User
  token: string        // JWT token
  expiresAt: string    // Token expiration ISO timestamp
}
```

### TaskListResponse

```typescript
interface TaskListResponse {
  tasks: Task[]
  total: number
  pending: number
  completed: number
}
```

### ApiError

```typescript
interface ApiError {
  message: string
  code?: string
  details?: Record<string, string[]>  // Field-level errors
}
```

---

## Form Data Types

### CreateTaskInput

```typescript
interface CreateTaskInput {
  title: string        // Required, 1-200 chars
  description?: string // Optional, max 2000 chars
}
```

### UpdateTaskInput

```typescript
interface UpdateTaskInput {
  title?: string       // Optional, 1-200 chars if provided
  description?: string // Optional, max 2000 chars
  status?: TaskStatus  // Optional status change
}
```

### SignInInput

```typescript
interface SignInInput {
  email: string        // Valid email format
  password: string     // Min 8 chars
}
```

### SignUpInput

```typescript
interface SignUpInput {
  email: string        // Valid email format
  password: string     // Min 8 chars
  name: string         // Display name, 1-100 chars
}
```

---

## State Management

### Dashboard State

```typescript
interface DashboardState {
  tasks: Task[]
  isLoading: boolean
  error: string | null
  filter: FilterValue
  sort: SortState
}
```

### Modal State

```typescript
interface ModalState {
  isOpen: boolean
  mode: 'create' | 'edit' | 'delete' | null
  taskId: string | null  // For edit/delete modes
}
```

---

## Zod Schemas

For runtime validation (used with react-hook-form):

```typescript
// lib/schemas.ts
import { z } from 'zod'

export const taskSchema = z.object({
  title: z.string()
    .min(1, 'Title is required')
    .max(200, 'Title must be 200 characters or less'),
  description: z.string()
    .max(2000, 'Description must be 2000 characters or less')
    .optional()
    .or(z.literal('')),
})

export const signInSchema = z.object({
  email: z.string()
    .email('Please enter a valid email'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters'),
})

export const signUpSchema = signInSchema.extend({
  name: z.string()
    .min(1, 'Name is required')
    .max(100, 'Name must be 100 characters or less'),
})

export type TaskFormData = z.infer<typeof taskSchema>
export type SignInFormData = z.infer<typeof signInSchema>
export type SignUpFormData = z.infer<typeof signUpSchema>
```

---

## Relationships

```
User 1 ──────── * Task
  │
  └── owns many tasks (via userId foreign key)
```

**Constraints**:
- Tasks MUST always have a valid userId
- Frontend MUST NOT display tasks from other users
- Backend enforces user isolation via JWT user_id claim

---

## Type Exports Location

All types exported from `frontend/src/types/index.ts`:

```typescript
// frontend/src/types/index.ts
export type {
  User,
  Task,
  TaskStatus,
  Theme,
  ThemeState,
  FilterValue,
  FilterState,
  SortField,
  SortDirection,
  SortState,
  AuthResponse,
  TaskListResponse,
  ApiError,
  CreateTaskInput,
  UpdateTaskInput,
  SignInInput,
  SignUpInput,
  DashboardState,
  ModalState,
}
```
