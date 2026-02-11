# Implementation Plan: Premium Frontend UI for Todo Web App

**Branch**: `005-premium-frontend-ui` | **Date**: 2026-01-24 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/005-premium-frontend-ui/spec.md`

## Summary

Implement a premium, production-ready Next.js 16+ frontend for a Todo web application featuring beautiful UI design inspired by Todoist, Things 3, Notion, and Linear. The frontend will include authentication flows (signup/signin), a task dashboard with CRUD operations, filtering/sorting, dark mode support, and micro-interactions—all styled with Tailwind CSS to achieve Lighthouse scores of 90+ for performance and accessibility.

## Technical Context

**Language/Version**: TypeScript 5.x, Node.js 20+
**Framework**: Next.js 16+ with App Router
**Primary Dependencies**: React 19, Tailwind CSS 4, Better Auth, Sonner, React Hook Form, Zod, next-themes, shadcn/ui primitives
**Storage**: N/A (frontend only; backend provides REST API)
**Testing**: Manual verification, Lighthouse audits
**Target Platform**: Web (Chrome, Firefox, Safari, Edge - last 2 versions)
**Project Type**: Web application (frontend monorepo component)
**Performance Goals**: 60fps animations, <2s dashboard load, <100ms interaction feedback, Lighthouse 90+
**Constraints**: Tailwind CSS only (no other CSS frameworks), Server Components default, JWT auth via Better Auth
**Scale/Scope**: Single-user frontend, ~15 components, ~10 pages/routes

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Notes |
|-----------|--------|-------|
| I. Spec-Driven Development | ✅ PASS | Implementation driven by spec.md with 25 FRs, 9 user stories |
| II. No Manual Coding | ✅ PASS | All implementation via Claude Code prompts referencing specs |
| III. Multi-User Isolation | ✅ PASS | JWT attached to all API requests via /lib/api.ts |
| IV. Strict Technology Adherence | ✅ PASS | Next.js 16+, TypeScript, Tailwind CSS, Better Auth as specified |
| V. Monorepo Structure Compliance | ✅ PASS | frontend/ with src/app, src/components, src/lib structure |
| VI. Phase Scope Boundaries | ✅ PASS | Task CRUD + Auth only, no AI/chatbot features |

**All gates passed. No violations requiring justification.**

## Project Structure

### Documentation (this feature)

```text
specs/005-premium-frontend-ui/
├── spec.md              # Feature specification (input)
├── plan.md              # This file
├── research.md          # Phase 0: Technical research
├── data-model.md        # Phase 1: TypeScript types
├── quickstart.md        # Phase 1: Setup guide
├── contracts/           # Phase 1: API contracts
│   └── api-endpoints.md
├── checklists/
│   └── requirements.md  # Quality checklist
└── tasks.md             # Phase 2: Implementation tasks (via /sp.tasks)
```

### Source Code (repository root)

```text
frontend/
├── src/
│   ├── app/
│   │   ├── (auth)/                 # Public auth routes (route group)
│   │   │   ├── signin/page.tsx     # Sign in page
│   │   │   ├── signup/page.tsx     # Sign up page
│   │   │   └── layout.tsx          # Auth layout (centered, gradient bg)
│   │   ├── (protected)/            # Protected routes (route group)
│   │   │   ├── dashboard/page.tsx  # Main dashboard
│   │   │   └── layout.tsx          # Protected layout (sidebar, auth check)
│   │   ├── globals.css             # Tailwind directives, custom CSS vars
│   │   ├── layout.tsx              # Root layout (providers, fonts)
│   │   └── page.tsx                # Landing redirect
│   ├── components/
│   │   ├── ui/                     # shadcn/ui primitives
│   │   │   ├── button.tsx
│   │   │   ├── input.tsx
│   │   │   ├── card.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── dropdown-menu.tsx
│   │   │   ├── avatar.tsx
│   │   │   ├── badge.tsx
│   │   │   ├── skeleton.tsx
│   │   │   ├── checkbox.tsx
│   │   │   ├── textarea.tsx
│   │   │   └── select.tsx
│   │   ├── auth/
│   │   │   └── AuthForm.tsx        # Reusable auth form (signin/signup)
│   │   ├── task/
│   │   │   ├── TaskCard.tsx        # Individual task card
│   │   │   ├── TaskList.tsx        # Task list container
│   │   │   ├── TaskForm.tsx        # Create/edit task form
│   │   │   ├── TaskFilters.tsx     # Filter pills component
│   │   │   ├── TaskSort.tsx        # Sort dropdown
│   │   │   ├── TaskSkeleton.tsx    # Loading skeleton
│   │   │   ├── EmptyState.tsx      # Empty task list state
│   │   │   ├── CreateTaskModal.tsx # Modal wrapper for create
│   │   │   ├── EditTaskModal.tsx   # Modal wrapper for edit
│   │   │   ├── DeleteDialog.tsx    # Confirmation dialog
│   │   │   └── FAB.tsx             # Floating action button
│   │   ├── nav/
│   │   │   ├── Sidebar.tsx         # Desktop sidebar navigation
│   │   │   ├── BottomNav.tsx       # Mobile bottom navigation
│   │   │   ├── UserMenu.tsx        # Avatar dropdown menu
│   │   │   └── ThemeToggle.tsx     # Dark/light mode toggle
│   │   └── providers/
│   │       └── Providers.tsx       # Combined providers wrapper
│   ├── hooks/
│   │   ├── useTasks.ts             # Task CRUD operations hook
│   │   ├── useUser.ts              # Current user hook
│   │   └── useMediaQuery.ts        # Responsive breakpoint hook
│   ├── lib/
│   │   ├── api.ts                  # API client with JWT attachment
│   │   ├── auth-client.ts          # Better Auth client setup
│   │   ├── schemas.ts              # Zod validation schemas
│   │   ├── utils.ts                # cn() helper, date formatting
│   │   └── constants.ts            # Filter/sort options
│   └── types/
│       └── index.ts                # All TypeScript interfaces
├── public/
│   └── images/                     # Empty state illustrations
├── tailwind.config.ts              # Custom theme (colors, fonts, animations)
├── next.config.ts                  # Next.js configuration
├── components.json                 # shadcn/ui configuration
├── package.json
├── tsconfig.json
└── .env.local                      # Environment variables
```

**Structure Decision**: Web application structure with frontend/ directory containing Next.js App Router application. Route groups `(auth)` and `(protected)` organize public vs authenticated routes. Component organization follows feature-based grouping (ui/, auth/, task/, nav/).

## Implementation Phases

### Phase 1: Project Foundation (Tasks 1-6)

**Goal**: Bootable Next.js app with configured tooling

| Task | Description | Key Files | Acceptance |
|------|-------------|-----------|------------|
| 1.1 | Initialize Next.js 16+ with TypeScript, Tailwind, App Router | `frontend/package.json`, `tsconfig.json` | `pnpm dev` runs without errors |
| 1.2 | Configure Tailwind custom theme (colors, fonts, animations) | `tailwind.config.ts`, `globals.css` | Premium color palette applied |
| 1.3 | Set up shadcn/ui with primitives | `components/ui/*`, `components.json` | Button, Input, Card render |
| 1.4 | Create TypeScript types | `types/index.ts` | All entities typed |
| 1.5 | Set up Better Auth client | `lib/auth-client.ts` | Client initializes |
| 1.6 | Create API client with JWT | `lib/api.ts` | Requests attach auth header |

### Phase 2: Authentication UI (Tasks 7-12)

**Goal**: Beautiful auth flow with route protection

| Task | Description | Key Files | Acceptance |
|------|-------------|-----------|------------|
| 2.1 | Create auth layout with gradient background | `app/(auth)/layout.tsx` | Centered, beautiful bg |
| 2.2 | Build AuthForm component (reusable) | `components/auth/AuthForm.tsx` | Validates, shows errors |
| 2.3 | Implement Sign Up page | `app/(auth)/signup/page.tsx` | Form works, creates user |
| 2.4 | Implement Sign In page | `app/(auth)/signin/page.tsx` | Form works, signs in |
| 2.5 | Create protected layout with auth check | `app/(protected)/layout.tsx` | Redirects if not auth |
| 2.6 | Add landing page redirect logic | `app/page.tsx` | Auth → dashboard, else → signin |

### Phase 3: Dashboard & Task Display (Tasks 13-18)

**Goal**: Premium dashboard with task list

| Task | Description | Key Files | Acceptance |
|------|-------------|-----------|------------|
| 3.1 | Create dashboard page structure | `app/(protected)/dashboard/page.tsx` | Greeting, layout renders |
| 3.2 | Build TaskCard component | `components/task/TaskCard.tsx` | Shadows, hover lift, status dot |
| 3.3 | Build TaskList with TaskSkeleton | `components/task/TaskList.tsx`, `TaskSkeleton.tsx` | Loading state works |
| 3.4 | Create EmptyState component | `components/task/EmptyState.tsx` | Shows when no tasks |
| 3.5 | Build useTasks hook | `hooks/useTasks.ts` | Fetches, caches tasks |
| 3.6 | Wire dashboard with real data | `app/(protected)/dashboard/page.tsx` | Tasks display from API |

### Phase 4: Task CRUD Operations (Tasks 19-24)

**Goal**: Full create, edit, complete, delete functionality

| Task | Description | Key Files | Acceptance |
|------|-------------|-----------|------------|
| 4.1 | Build TaskForm component | `components/task/TaskForm.tsx` | Validates title, desc |
| 4.2 | Create FAB with pulse animation | `components/task/FAB.tsx` | Circular, accented, pulses |
| 4.3 | Build CreateTaskModal | `components/task/CreateTaskModal.tsx` | Backdrop blur, creates task |
| 4.4 | Build EditTaskModal | `components/task/EditTaskModal.tsx` | Pre-filled, updates task |
| 4.5 | Add completion toggle with animation | `components/task/TaskCard.tsx` | Strike-through, fade |
| 4.6 | Build DeleteDialog | `components/task/DeleteDialog.tsx` | Confirms, deletes, toasts |

### Phase 5: Filtering, Sorting & Navigation (Tasks 25-30)

**Goal**: Filter, sort, sidebar, user menu

| Task | Description | Key Files | Acceptance |
|------|-------------|-----------|------------|
| 5.1 | Build TaskFilters pills | `components/task/TaskFilters.tsx` | All/Pending/Completed work |
| 5.2 | Build TaskSort dropdown | `components/task/TaskSort.tsx` | Date/Title sort works |
| 5.3 | Build Sidebar (desktop) | `components/nav/Sidebar.tsx` | Logo, nav items, active state |
| 5.4 | Build BottomNav (mobile) | `components/nav/BottomNav.tsx` | Icons, labels, responsive |
| 5.5 | Build UserMenu dropdown | `components/nav/UserMenu.tsx` | Avatar, profile, logout |
| 5.6 | Integrate navigation in layouts | `app/(protected)/layout.tsx` | Sidebar desktop, bottom mobile |

### Phase 6: Polish & Quality (Tasks 31-36)

**Goal**: Dark mode, accessibility, performance

| Task | Description | Key Files | Acceptance |
|------|-------------|-----------|------------|
| 6.1 | Build ThemeToggle component | `components/nav/ThemeToggle.tsx` | Smooth toggle works |
| 6.2 | Configure next-themes provider | `components/providers/Providers.tsx` | System pref, persistence |
| 6.3 | Apply dark mode to all components | All components | Dark: variants applied |
| 6.4 | Add ARIA labels and focus styles | All interactive components | Screen reader friendly |
| 6.5 | Add error boundary | `app/error.tsx`, `app/global-error.tsx` | Friendly error UI |
| 6.6 | Final audit and fixes | All files | Lighthouse 90+, no console errors |

## Complexity Tracking

> No violations detected. All implementation aligns with constitution principles.

| Item | Status | Notes |
|------|--------|-------|
| Technology stack | ✅ Compliant | Next.js, Tailwind, Better Auth as specified |
| User isolation | ✅ Compliant | JWT attached via /lib/api.ts |
| Scope boundaries | ✅ Compliant | Task CRUD + Auth only |
| Monorepo structure | ✅ Compliant | frontend/ with standard structure |

## Dependencies Between Phases

```
Phase 1 (Foundation)
    ↓
Phase 2 (Auth UI) ──────────────────┐
    ↓                               │
Phase 3 (Dashboard) ←───────────────┘
    ↓
Phase 4 (CRUD) ←── depends on TaskCard, useTasks
    ↓
Phase 5 (Filter/Nav) ←── depends on TaskList
    ↓
Phase 6 (Polish) ←── all components exist
```

## Verification Strategy

### Per-Task Verification
- Each task has explicit acceptance criteria
- Visual inspection for UI tasks
- Console check for errors

### Integration Verification
1. **Auth flow**: Signup → Signin → Dashboard redirect
2. **CRUD flow**: Create → Read → Update → Complete → Delete
3. **Filter/Sort**: Apply filters, verify list updates
4. **Responsive**: Test at 320px, 768px, 1440px widths
5. **Dark mode**: Toggle, verify all components

### Final Verification
- [ ] Lighthouse Performance: ≥90
- [ ] Lighthouse Accessibility: ≥90
- [ ] Zero console errors
- [ ] All user stories functional
- [ ] Dark/light modes polished

## Risk Mitigation

| Risk | Mitigation |
|------|------------|
| Better Auth integration complexity | Use official React client, follow docs |
| 60fps animation target | Use CSS transforms only, avoid layout thrashing |
| Dark mode inconsistency | Define explicit dark: variants, avoid auto-invert |
| API not available | Use mock data in useTasks hook for development |

## Generated Artifacts

| File | Purpose |
|------|---------|
| `research.md` | Technical decisions and best practices |
| `data-model.md` | TypeScript types and Zod schemas |
| `contracts/api-endpoints.md` | Backend API contracts |
| `quickstart.md` | Setup and development guide |

## Next Steps

1. Run `/sp.tasks` to generate detailed implementation tasks
2. Execute tasks in order (Phase 1 → Phase 6)
3. Verify each task before proceeding
4. Run final Lighthouse audit
