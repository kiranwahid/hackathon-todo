# Research: Premium Frontend UI for Todo Web App

**Branch**: `005-premium-frontend-ui` | **Date**: 2026-01-24 | **Phase**: 0

## Research Summary

This document captures technical decisions and best practices research for implementing the premium frontend UI.

---

## R1: Next.js 16+ App Router Best Practices

**Decision**: Use Next.js 16+ with App Router, Server Components by default, Client Components only for interactive elements

**Rationale**:
- App Router provides improved performance with streaming and partial rendering
- Server Components reduce client-side JavaScript bundle
- Better SEO and initial page load performance
- Native support for layouts, loading states, and error boundaries

**Alternatives Considered**:
- Pages Router: Rejected - legacy approach, less performant
- React SPA with Vite: Rejected - no SSR, weaker SEO, against constitution

**Best Practices Applied**:
- Use `'use client'` directive only when needed (event handlers, hooks, browser APIs)
- Leverage parallel routes and intercepting routes for modals
- Use loading.tsx and error.tsx for automatic state handling
- Implement route groups for layout organization `(auth)`, `(protected)`

---

## R2: Better Auth with JWT Integration

**Decision**: Use Better Auth client library with JWT plugin, store session in cookies (httpOnly)

**Rationale**:
- Better Auth provides built-in session management
- JWT allows stateless authentication verification on backend
- Cookie storage is more secure than localStorage for tokens
- Constitution mandates Better Auth with BETTER_AUTH_SECRET

**Alternatives Considered**:
- NextAuth.js: Rejected - not specified in constitution
- Custom JWT implementation: Rejected - unnecessary complexity
- localStorage for tokens: Rejected - XSS vulnerability

**Implementation Pattern**:
```typescript
// lib/auth-client.ts
import { createAuthClient } from 'better-auth/react'

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL
})
```

**API Integration Pattern**:
```typescript
// lib/api.ts
- Fetch session from Better Auth
- Attach JWT to Authorization header
- Handle token expiry with redirect to signin
```

---

## R3: Tailwind CSS Premium Design System

**Decision**: Tailwind CSS with custom theme configuration for premium aesthetics

**Rationale**:
- Constitution mandates Tailwind CSS only (no other CSS frameworks)
- Custom theme enables consistent design system
- JIT mode provides arbitrary value support for fine-tuning
- Dark mode support via `dark:` variants

**Design System Configuration**:
```javascript
// tailwind.config.ts
{
  theme: {
    extend: {
      colors: {
        // Premium palette: slate base, indigo accents
        accent: { DEFAULT: '#6366f1', ... }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif']
      },
      animation: {
        'pulse-slow': 'pulse 3s infinite',
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.3s ease-out'
      },
      backdropBlur: {
        xs: '2px'
      }
    }
  }
}
```

**Design Patterns**:
- Soft shadows: `shadow-sm hover:shadow-md transition-shadow`
- Rounded corners: `rounded-xl` for cards, `rounded-full` for FAB
- Glassmorphism: `bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm`
- Hover lift: `hover:-translate-y-0.5 transition-transform`

---

## R4: Animation & Micro-interactions

**Decision**: CSS transitions for simple effects, Tailwind animations for complex sequences

**Rationale**:
- 60fps requirement met with GPU-accelerated CSS transforms
- No external animation library needed (reduces bundle)
- Consistent with constitution's technology constraints
- CSS-only approach is more performant

**Alternatives Considered**:
- Framer Motion: Rejected - adds bundle size, not required
- GSAP: Rejected - overkill for UI micro-interactions
- React Spring: Rejected - unnecessary complexity

**Animation Patterns**:
- Task completion: `transition-all duration-300` with opacity and strike-through
- Modal entry: `animate-slide-up` custom keyframe
- FAB pulse: `animate-pulse-slow` for attention
- Hover effects: `transform transition-transform duration-200`

---

## R5: Toast/Notification System

**Decision**: Sonner toast library (lightweight, accessible, beautiful defaults)

**Rationale**:
- Minimal bundle size (~3KB)
- Accessible by default (ARIA attributes)
- Beautiful design out of box, customizable
- Promise-based API for async operations

**Alternatives Considered**:
- react-hot-toast: Similar but less accessible
- Custom implementation: More work, reinventing wheel
- Radix Toast: Good but requires more styling work

**Usage Pattern**:
```typescript
import { toast } from 'sonner'

// Success toast
toast.success('Task created!')

// Error toast
toast.error('Failed to save task')

// Promise toast for loading states
toast.promise(createTask(data), {
  loading: 'Creating task...',
  success: 'Task created!',
  error: 'Failed to create task'
})
```

---

## R6: Form Handling & Validation

**Decision**: React Hook Form with Zod for client-side validation

**Rationale**:
- Performant re-renders (uncontrolled inputs)
- TypeScript-first with Zod schemas
- Inline validation support required by spec
- Small bundle footprint

**Alternatives Considered**:
- Formik: Heavier, more boilerplate
- Native form validation: Less flexible, poor UX
- Custom hooks: Reinventing well-solved problem

**Validation Schema Pattern**:
```typescript
import { z } from 'zod'

export const taskSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().max(2000).optional()
})
```

---

## R7: Component Architecture

**Decision**: Feature-based component organization with shadcn/ui primitives

**Rationale**:
- shadcn/ui provides accessible, unstyled primitives
- Copy-paste model allows full customization
- Radix UI underneath for accessibility
- Aligns with Tailwind-only constraint

**Directory Structure**:
```text
frontend/src/
├── app/
│   ├── (auth)/           # Auth route group (public)
│   │   ├── signin/
│   │   └── signup/
│   ├── (protected)/      # Protected route group
│   │   └── dashboard/
│   ├── layout.tsx        # Root layout with providers
│   └── page.tsx          # Landing/redirect
├── components/
│   ├── ui/               # shadcn primitives (button, input, etc.)
│   ├── auth/             # AuthForm, etc.
│   ├── task/             # TaskCard, TaskList, TaskForm, etc.
│   └── nav/              # Sidebar, UserMenu, etc.
├── hooks/
│   └── useTasks.ts       # Task CRUD hook
├── lib/
│   ├── api.ts            # API client with JWT
│   ├── auth-client.ts    # Better Auth client
│   └── utils.ts          # cn() helper, etc.
└── types/
    └── index.ts          # Task, User types
```

---

## R8: Loading States & Skeletons

**Decision**: Skeleton components with Tailwind shimmer animation

**Rationale**:
- Better perceived performance than spinners
- Spec requires shimmer effect
- Can be done purely with Tailwind

**Skeleton Pattern**:
```tsx
<div className="animate-pulse space-y-3">
  <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4" />
  <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/2" />
</div>
```

---

## R9: Dark Mode Implementation

**Decision**: next-themes with Tailwind dark mode class strategy

**Rationale**:
- System preference detection built-in
- Persistent theme choice in localStorage
- No flash of unstyled content (FOUC)
- Works with Tailwind's `dark:` variants

**Implementation**:
```typescript
// app/layout.tsx
import { ThemeProvider } from 'next-themes'

<ThemeProvider attribute="class" defaultTheme="system">
  {children}
</ThemeProvider>
```

---

## R10: API Client Architecture

**Decision**: Typed fetch wrapper with Better Auth session integration

**Rationale**:
- Constitution requires JWT attachment via /lib/api.ts
- Type safety for request/response
- Centralized error handling
- Token refresh handling

**Implementation Pattern**:
```typescript
// lib/api.ts
import { authClient } from './auth-client'

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

export async function api<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const session = await authClient.getSession()

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(session?.token && { Authorization: `Bearer ${session.token}` }),
      ...options.headers,
    },
  })

  if (res.status === 401) {
    // Redirect to signin on expired token
    window.location.href = '/signin?expired=true'
    throw new Error('Session expired')
  }

  if (!res.ok) {
    throw new Error(await res.text() || 'API error')
  }

  return res.json()
}
```

---

## Dependencies Summary

| Package | Version | Purpose |
|---------|---------|---------|
| next | ^16.0.0 | Framework |
| react | ^19.0.0 | UI library |
| typescript | ^5.0.0 | Type safety |
| tailwindcss | ^4.0.0 | Styling |
| better-auth | latest | Authentication |
| sonner | ^1.0.0 | Toast notifications |
| react-hook-form | ^7.0.0 | Form handling |
| zod | ^3.0.0 | Validation |
| next-themes | ^0.4.0 | Dark mode |
| @radix-ui/react-* | latest | Accessible primitives |

---

## Resolved NEEDS CLARIFICATION

All technical context items have been resolved through research. No outstanding clarifications needed.
