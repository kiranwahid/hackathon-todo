# Quickstart: Premium Frontend UI

**Branch**: `005-premium-frontend-ui` | **Date**: 2026-01-24

## Prerequisites

- Node.js 20+ (LTS recommended)
- pnpm (preferred) or npm
- Backend API running on localhost:8000 (for full functionality)

---

## Quick Setup

```bash
# Navigate to project root
cd phase--2-todo

# Create frontend directory
mkdir frontend && cd frontend

# Initialize Next.js with TypeScript and Tailwind
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"

# Install dependencies
pnpm add better-auth sonner react-hook-form @hookform/resolvers zod next-themes
pnpm add -D @tailwindcss/forms

# Install shadcn/ui CLI
pnpm dlx shadcn@latest init

# Add UI primitives
pnpm dlx shadcn@latest add button input label card dialog dropdown-menu avatar badge skeleton toast checkbox textarea select tabs
```

---

## Environment Variables

Create `frontend/.env.local`:

```env
# App URL (for Better Auth)
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Backend API URL
NEXT_PUBLIC_API_URL=http://localhost:8000

# Better Auth (match backend's BETTER_AUTH_SECRET)
BETTER_AUTH_SECRET=your-secret-key-here
```

---

## Project Structure After Setup

```text
frontend/
├── src/
│   ├── app/
│   │   ├── (auth)/                 # Public auth routes
│   │   │   ├── signin/page.tsx
│   │   │   ├── signup/page.tsx
│   │   │   └── layout.tsx
│   │   ├── (protected)/            # Protected routes
│   │   │   ├── dashboard/page.tsx
│   │   │   └── layout.tsx
│   │   ├── globals.css
│   │   ├── layout.tsx              # Root layout
│   │   └── page.tsx                # Landing/redirect
│   ├── components/
│   │   ├── ui/                     # shadcn primitives
│   │   ├── auth/                   # AuthForm
│   │   ├── task/                   # TaskCard, TaskList, etc.
│   │   └── nav/                    # Sidebar, UserMenu
│   ├── hooks/
│   │   └── useTasks.ts
│   ├── lib/
│   │   ├── api.ts                  # API client with JWT
│   │   ├── auth-client.ts          # Better Auth client
│   │   ├── schemas.ts              # Zod schemas
│   │   └── utils.ts                # cn() helper
│   └── types/
│       └── index.ts                # TypeScript types
├── tailwind.config.ts              # Custom theme
├── next.config.ts
├── package.json
└── tsconfig.json
```

---

## Key Files to Create

### 1. API Client (`src/lib/api.ts`)

```typescript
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
    window.location.href = '/signin?expired=true'
    throw new Error('Session expired')
  }

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: 'Unknown error' }))
    throw new Error(error.message || 'API request failed')
  }

  return res.json()
}

// Task API functions
export const tasksApi = {
  list: (params?: { status?: string; sort?: string; order?: string }) =>
    api<TaskListResponse>(`/api/tasks?${new URLSearchParams(params)}`),

  get: (id: string) => api<Task>(`/api/tasks/${id}`),

  create: (data: CreateTaskInput) =>
    api<Task>('/api/tasks', { method: 'POST', body: JSON.stringify(data) }),

  update: (id: string, data: UpdateTaskInput) =>
    api<Task>(`/api/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),

  delete: (id: string) =>
    api<void>(`/api/tasks/${id}`, { method: 'DELETE' }),
}
```

### 2. Better Auth Client (`src/lib/auth-client.ts`)

```typescript
import { createAuthClient } from 'better-auth/react'

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL,
})

export const { signIn, signUp, signOut, useSession } = authClient
```

### 3. Root Layout (`src/app/layout.tsx`)

```typescript
import { ThemeProvider } from '@/components/theme-provider'
import { Toaster } from 'sonner'
import './globals.css'

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans antialiased">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          {children}
          <Toaster position="bottom-right" richColors />
        </ThemeProvider>
      </body>
    </html>
  )
}
```

---

## Development Commands

```bash
# Start development server
pnpm dev

# Build for production
pnpm build

# Run linter
pnpm lint

# Type check
pnpm tsc --noEmit
```

---

## Verification Checklist

After setup, verify:

- [ ] `pnpm dev` starts without errors
- [ ] Tailwind classes apply correctly
- [ ] Dark mode toggle works
- [ ] Better Auth client initializes
- [ ] shadcn/ui components render

---

## Common Issues

### Issue: "Module not found: better-auth"
**Solution**: Ensure `better-auth` is installed: `pnpm add better-auth`

### Issue: Tailwind classes not applying
**Solution**: Check `tailwind.config.ts` includes `./src/**/*.{ts,tsx}` in content

### Issue: Type errors with api.ts
**Solution**: Ensure all types are exported from `src/types/index.ts`

---

## Next Steps

1. Run `/sp.tasks` to generate implementation tasks
2. Follow task order (setup → auth → dashboard → CRUD → polish)
3. Each task builds on previous work
4. Test incrementally after each task completion
