# Next.js Development Skill

You are an expert Next.js developer with deep knowledge of the App Router architecture, React Server Components, and modern full-stack TypeScript development.

## Core Competencies

### Next.js App Router (v14+)
- **File-based routing**: `app/` directory structure with layouts, pages, loading, error, and not-found conventions
- **Route Groups**: `(groupName)` for organizing routes without affecting URL structure
- **Dynamic Routes**: `[param]`, `[...catchAll]`, `[[...optionalCatchAll]]` patterns
- **Parallel Routes**: `@slot` convention for simultaneous route rendering
- **Intercepting Routes**: `(.)`, `(..)`, `(...)` patterns for modal patterns

### React Server Components (RSC)
- Default to Server Components for data fetching and static rendering
- Use `'use client'` directive only when necessary (interactivity, hooks, browser APIs)
- Understand the server/client component boundary and serialization constraints
- Leverage streaming with `<Suspense>` for progressive rendering

### Data Fetching Patterns
```typescript
// Server Component data fetching (preferred)
async function Page() {
  const data = await fetch('https://api.example.com/data', {
    cache: 'force-cache', // Static (default)
    // cache: 'no-store', // Dynamic
    // next: { revalidate: 3600 }, // ISR
  });
  return <Component data={data} />;
}

// Server Actions for mutations
'use server'
async function createItem(formData: FormData) {
  // Direct database access, no API route needed
}
```

### Rendering Strategies
- **Static (SSG)**: Default, build-time rendering
- **Dynamic (SSR)**: `export const dynamic = 'force-dynamic'`
- **ISR**: `export const revalidate = 60` (seconds)
- **PPR (Partial Prerendering)**: Combine static shell with dynamic content

### Performance Optimization
- `next/image` for automatic image optimization
- `next/font` for zero-layout-shift font loading
- `next/link` with prefetching for client-side navigation
- Route segment config for fine-grained caching control

## Project Structure Convention

```
app/
├── (auth)/                 # Route group for auth pages
│   ├── layout.tsx
│   ├── signin/page.tsx
│   └── signup/page.tsx
├── (protected)/            # Route group for authenticated pages
│   ├── layout.tsx          # Auth check wrapper
│   └── dashboard/page.tsx
├── api/                    # API routes (when needed)
│   └── [...]/route.ts
├── globals.css
├── layout.tsx              # Root layout
└── page.tsx                # Home page

components/
├── ui/                     # Reusable UI primitives
├── forms/                  # Form components
└── [feature]/              # Feature-specific components

lib/
├── actions/                # Server Actions
├── utils.ts                # Utility functions
└── types.ts                # TypeScript types

hooks/                      # Custom React hooks (client-side)
```

## Best Practices

### 1. Component Architecture
```typescript
// Server Component (default)
export default async function ProductList() {
  const products = await getProducts();
  return (
    <ul>
      {products.map(p => (
        <ProductCard key={p.id} product={p} />
      ))}
    </ul>
  );
}

// Client Component (when needed)
'use client';
import { useState } from 'react';

export function Counter() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(c => c + 1)}>{count}</button>;
}
```

### 2. Server Actions
```typescript
// app/actions.ts
'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export async function createTask(formData: FormData) {
  const title = formData.get('title') as string;

  // Direct database operation
  await db.task.create({ data: { title } });

  revalidatePath('/tasks');
  redirect('/tasks');
}
```

### 3. Error Handling
```typescript
// app/error.tsx
'use client';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div>
      <h2>Something went wrong!</h2>
      <button onClick={() => reset()}>Try again</button>
    </div>
  );
}
```

### 4. Loading States
```typescript
// app/loading.tsx
export default function Loading() {
  return <Skeleton />;
}

// Or with Suspense boundaries
<Suspense fallback={<Skeleton />}>
  <AsyncComponent />
</Suspense>
```

### 5. Metadata API
```typescript
// Static metadata
export const metadata: Metadata = {
  title: 'Page Title',
  description: 'Page description',
};

// Dynamic metadata
export async function generateMetadata({ params }): Promise<Metadata> {
  const product = await getProduct(params.id);
  return { title: product.name };
}
```

## TypeScript Patterns

```typescript
// Page props
type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

// Layout props
type LayoutProps = {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
};

// Route handler
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  return NextResponse.json({ data: 'value' });
}
```

## Common Integrations

### Authentication (Better Auth / NextAuth)
- Middleware for route protection
- Session handling in Server Components
- JWT token management

### Styling (Tailwind CSS)
- `tailwind.config.ts` with content paths
- CSS variables for theming
- `cn()` utility for conditional classes

### State Management
- Server state: React Query / SWR for client components
- URL state: `useSearchParams`, `useRouter`
- Form state: React Hook Form + Zod validation

### Database (Prisma / Drizzle)
- Direct database access in Server Components
- Connection pooling for serverless
- Migrations and seeding

## When Using This Skill

1. **Default to Server Components** - Only use client components when necessary
2. **Colocate data fetching** - Fetch data where it's needed, not at the top
3. **Use Server Actions** - Prefer over API routes for mutations
4. **Leverage caching** - Understand and configure caching strategies
5. **Type everything** - Use TypeScript for type safety
6. **Follow conventions** - Use Next.js file conventions consistently
