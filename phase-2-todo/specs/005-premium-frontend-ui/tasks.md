# Tasks: Premium Frontend UI for Todo Web App

**Input**: Design documents from `/specs/005-premium-frontend-ui/`
**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, contracts/api-endpoints.md, quickstart.md

**Tests**: Manual verification and Lighthouse audits as specified. No automated tests required.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Web app**: `frontend/src/` for all frontend code
- Paths shown below use the frontend/ structure from plan.md

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization, tooling configuration, and core utilities

- [x] T001 Initialize Next.js 16+ project with TypeScript, Tailwind CSS, App Router in `frontend/` directory
- [x] T002 Configure Tailwind custom theme with premium colors (slate, indigo), Inter font, and custom animations in `frontend/tailwind.config.ts`
- [x] T003 [P] Set up globals.css with Tailwind directives and CSS custom properties in `frontend/src/app/globals.css`
- [x] T004 [P] Initialize shadcn/ui with components.json configuration in `frontend/components.json`
- [x] T005 Install shadcn/ui primitives: button, input, card, dialog, dropdown-menu, avatar, badge, skeleton, checkbox, textarea, select, label, form in `frontend/src/components/ui/`
- [x] T006 [P] Create TypeScript types and interfaces in `frontend/src/types/index.ts`
- [x] T007 [P] Create Zod validation schemas in `frontend/src/lib/schemas.ts`
- [x] T008 [P] Create utility functions (cn helper, date formatting) in `frontend/src/lib/utils.ts`
- [x] T009 [P] Create constants for filter/sort options in `frontend/src/lib/constants.ts`

**Checkpoint**: Project compiles, `pnpm dev` runs without errors

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T010 Set up Better Auth client configuration in `frontend/src/lib/auth-client.ts`
- [x] T011 Create API client with JWT attachment and error handling in `frontend/src/lib/api.ts`
- [x] T012 [P] Create useUser hook for current user data in `frontend/src/hooks/useUser.ts`
- [x] T013 [P] Create useMediaQuery hook for responsive breakpoints in `frontend/src/hooks/useMediaQuery.ts`
- [x] T014 Set up ThemeProvider with next-themes in `frontend/src/components/providers/Providers.tsx`
- [x] T015 Create root layout with providers, fonts, and Toaster in `frontend/src/app/layout.tsx`
- [x] T016 Create environment variables template in `frontend/.env.local.example`

**Checkpoint**: Foundation ready - auth client initializes, API client can make requests, providers wrap app

---

## Phase 3: User Story 1 - User Authentication Flow (Priority: P1) 🎯 MVP

**Goal**: Beautiful, centered auth pages (signup/signin) with gradient backgrounds, inline validation, loading states, and route protection

**Independent Test**: Navigate to /signup and /signin, complete forms, verify redirects to dashboard on success

**Spec Reference**: US1, FR-001, FR-002, FR-020

### Implementation for User Story 1

- [x] T017 [US1] Create auth route group layout with gradient background and centered container in `frontend/src/app/(auth)/layout.tsx`
- [x] T018 [US1] Build reusable AuthForm component with mode prop (signin/signup), validation, loading states in `frontend/src/components/auth/AuthForm.tsx`
- [x] T019 [US1] Implement Sign Up page using AuthForm in `frontend/src/app/(auth)/signup/page.tsx`
- [x] T020 [US1] Implement Sign In page using AuthForm in `frontend/src/app/(auth)/signin/page.tsx`
- [x] T021 [US1] Create protected route group layout with auth check and redirect in `frontend/src/app/(protected)/layout.tsx`
- [x] T022 [US1] Create landing page with auth state check and redirect logic in `frontend/src/app/page.tsx`
- [x] T023 [US1] Add middleware for route protection in `frontend/src/middleware.ts`

**Checkpoint**: User Story 1 complete - Can signup, signin, get redirected to dashboard, unauthenticated users redirected to signin

---

## Phase 4: User Story 2 - Task Dashboard & List View (Priority: P1) 🎯 MVP

**Goal**: Premium dashboard with personalized greeting, task summary, elegant task cards with shadows and hover effects, loading skeletons, empty state

**Independent Test**: Login, view dashboard with tasks, verify greeting, task cards display with proper styling, empty state shows when no tasks

**Spec Reference**: US2, FR-003, FR-004, FR-013, FR-018, FR-022

### Implementation for User Story 2

- [x] T024 [P] [US2] Create TaskCard component with soft shadows, rounded corners, status dot, hover lift in `frontend/src/components/task/TaskCard.tsx`
- [x] T025 [P] [US2] Create TaskSkeleton component with shimmer animation in `frontend/src/components/task/TaskSkeleton.tsx`
- [x] T026 [P] [US2] Create EmptyState component with illustration and friendly message in `frontend/src/components/task/EmptyState.tsx`
- [x] T027 [US2] Create TaskList component that renders TaskCard array or EmptyState in `frontend/src/components/task/TaskList.tsx`
- [x] T028 [US2] Create useTasks hook with CRUD operations and loading state in `frontend/src/hooks/useTasks.ts`
- [x] T029 [US2] Implement Dashboard page with greeting, task summary, TaskList in `frontend/src/app/(protected)/dashboard/page.tsx`

**Checkpoint**: User Story 2 complete - Dashboard displays greeting, task count, task cards with proper styling, loading skeletons, empty state

---

## Phase 5: User Story 3 - Task Creation Experience (Priority: P1) 🎯 MVP

**Goal**: Floating Action Button with pulse animation, create task modal with backdrop blur, form validation, loading states, success toast

**Independent Test**: Click FAB, fill modal form, submit, verify toast and new task appears in list

**Spec Reference**: US3, FR-005, FR-006, FR-007, FR-008

### Implementation for User Story 3

- [x] T030 [P] [US3] Create TaskForm component with title/description inputs, validation, loading state in `frontend/src/components/task/TaskForm.tsx`
- [x] T031 [P] [US3] Create FAB component with circular design, accent color, pulse animation in `frontend/src/components/task/FAB.tsx`
- [x] T032 [US3] Create CreateTaskModal with backdrop blur, TaskForm, create handler in `frontend/src/components/task/CreateTaskModal.tsx`
- [x] T033 [US3] Integrate FAB and CreateTaskModal into Dashboard page in `frontend/src/app/(protected)/dashboard/page.tsx`
- [x] T034 [US3] Add create task function to useTasks hook with optimistic update in `frontend/src/hooks/useTasks.ts`

**Checkpoint**: User Story 3 complete - FAB visible, modal opens, can create tasks, toast shows, list updates

---

## Phase 6: User Story 4 - Task Filtering & Sorting (Priority: P2)

**Goal**: Filter pills (All/Pending/Completed) with active styling, sort dropdown with smooth menu, filtered empty states

**Independent Test**: Create tasks with different statuses, use filters and sort, verify list updates with smooth transitions

**Spec Reference**: US4, FR-009, FR-010

### Implementation for User Story 4

- [x] T035 [P] [US4] Create TaskFilters component with pill buttons (All/Pending/Completed) in `frontend/src/components/task/TaskFilters.tsx`
- [x] T036 [P] [US4] Create TaskSort dropdown component with date/title options in `frontend/src/components/task/TaskSort.tsx`
- [x] T037 [US4] Add filter and sort state management to Dashboard page in `frontend/src/app/(protected)/dashboard/page.tsx`
- [x] T038 [US4] Update useTasks hook with filter/sort parameters in `frontend/src/hooks/useTasks.ts`
- [x] T039 [US4] Update EmptyState to show context-aware messages for filtered views in `frontend/src/components/task/EmptyState.tsx`

**Checkpoint**: User Story 4 complete - Filters work, sort works, empty states context-aware, smooth transitions

---

## Phase 7: User Story 5 - Task Edit & Update (Priority: P2)

**Goal**: Edit modal with pre-filled form, same styling as create modal, update with visual feedback

**Independent Test**: Click edit on task, verify pre-population, modify and save, verify toast and list updates

**Spec Reference**: US5, FR-006, FR-007, FR-008

### Implementation for User Story 5

- [x] T040 [US5] Create EditTaskModal with pre-filled TaskForm and update handler in `frontend/src/components/task/EditTaskModal.tsx`
- [x] T041 [US5] Add edit action button/trigger to TaskCard component in `frontend/src/components/task/TaskCard.tsx`
- [x] T042 [US5] Add update task function to useTasks hook with optimistic update in `frontend/src/hooks/useTasks.ts`
- [x] T043 [US5] Integrate EditTaskModal into Dashboard with task selection state in `frontend/src/app/(protected)/dashboard/page.tsx`

**Checkpoint**: User Story 5 complete - Can edit tasks, modal pre-fills, updates reflect immediately

---

## Phase 8: User Story 6 - Task Completion & Deletion (Priority: P2)

**Goal**: Completion checkbox with strike-through and fade animation, delete with confirmation dialog, smooth exit animation

**Independent Test**: Toggle task completion, verify animation, delete task, verify confirmation and removal

**Spec Reference**: US6, FR-011, FR-012

### Implementation for User Story 6

- [x] T044 [US6] Add completion checkbox with strike-through animation to TaskCard in `frontend/src/components/task/TaskCard.tsx`
- [x] T045 [US6] Create DeleteDialog confirmation component with backdrop blur in `frontend/src/components/task/DeleteDialog.tsx`
- [x] T046 [US6] Add toggle completion function to useTasks hook in `frontend/src/hooks/useTasks.ts`
- [x] T047 [US6] Add delete task function to useTasks hook in `frontend/src/hooks/useTasks.ts`
- [x] T048 [US6] Integrate DeleteDialog into Dashboard with delete confirmation flow in `frontend/src/app/(protected)/dashboard/page.tsx`

**Checkpoint**: User Story 6 complete - Completion toggles with animation, delete confirms and removes

---

## Phase 9: User Story 7 - Navigation & User Menu (Priority: P2)

**Goal**: Sleek sidebar on desktop, bottom nav on mobile, user avatar dropdown with logout

**Independent Test**: View on desktop (sidebar visible), mobile (bottom nav), use user dropdown, logout

**Spec Reference**: US7, FR-014, FR-015

### Implementation for User Story 7

- [x] T049 [P] [US7] Create Sidebar component with logo, nav items, active states in `frontend/src/components/nav/Sidebar.tsx`
- [x] T050 [P] [US7] Create BottomNav component for mobile with icons and labels in `frontend/src/components/nav/BottomNav.tsx`
- [x] T051 [P] [US7] Create UserMenu dropdown with avatar, profile info, logout in `frontend/src/components/nav/UserMenu.tsx`
- [x] T052 [US7] Integrate navigation components into protected layout in `frontend/src/app/(protected)/layout.tsx`
- [x] T053 [US7] Add logout functionality using Better Auth signOut in `frontend/src/components/nav/UserMenu.tsx`

**Checkpoint**: User Story 7 complete - Navigation works on all screen sizes, user menu functional, logout works

---

## Phase 10: User Story 8 - Dark Mode Support (Priority: P2)

**Goal**: Theme toggle, smooth transitions, intentionally designed dark colors, system preference detection

**Independent Test**: Toggle theme, verify all components adapt, check system preference detection

**Spec Reference**: US8, FR-016, FR-017

### Implementation for User Story 8

- [x] T054 [US8] Create ThemeToggle component with sun/moon icons and smooth transition in `frontend/src/components/nav/ThemeToggle.tsx`
- [x] T055 [US8] Add ThemeToggle to Sidebar and UserMenu in `frontend/src/components/nav/Sidebar.tsx` and `frontend/src/components/nav/UserMenu.tsx`
- [x] T056 [US8] Verify and refine dark mode styles across all components (audit `dark:` variants)
- [x] T057 [US8] Test system preference detection and persistence

**Checkpoint**: User Story 8 complete - Theme toggles smoothly, dark mode looks intentional, persists preference

---

## Phase 11: User Story 9 - Loading & Error States (Priority: P3)

**Goal**: Loading skeletons with shimmer, friendly error messages with retry, toast notifications

**Independent Test**: Simulate slow network (verify skeletons), simulate errors (verify messages and retry)

**Spec Reference**: US9, FR-018, FR-019, FR-008

### Implementation for User Story 9

- [x] T058 [US9] Ensure all API calls show loading skeletons properly in Dashboard
- [x] T059 [US9] Create error state component with friendly message and retry button
- [x] T060 [US9] Add error handling to useTasks hook with retry capability in `frontend/src/hooks/useTasks.ts`
- [x] T061 [US9] Create error boundary for unexpected errors in `frontend/src/app/error.tsx`
- [x] T062 [US9] Create global error boundary in `frontend/src/app/global-error.tsx`
- [x] T063 [US9] Verify toast notifications appear for all success/error actions

**Checkpoint**: User Story 9 complete - Loading states visible, errors handled gracefully, toasts work

---

## Phase 12: Polish & Cross-Cutting Concerns

**Purpose**: Accessibility, performance optimization, final quality checks

- [x] T064 [P] Add ARIA labels and roles to all interactive components
- [x] T065 [P] Add focus ring styles (visible focus indicators) to all focusable elements
- [x] T066 [P] Ensure semantic HTML (proper heading hierarchy, landmarks)
- [x] T067 [P] Add keyboard navigation support (Tab, Enter, Escape handling)
- [x] T068 Audit and optimize animations for 60fps (use transform/opacity only)
- [x] T069 Add proper loading states to all buttons during async operations
- [x] T070 Verify responsive layout at 320px, 768px, 1024px, 1440px breakpoints
- [x] T071 Run Lighthouse audit and fix issues to achieve 90+ Performance
- [x] T072 Run Lighthouse audit and fix issues to achieve 90+ Accessibility
- [x] T073 Verify zero console errors in production build
- [x] T074 Final visual polish pass - ensure premium feel across all components

**Checkpoint**: All quality criteria met - Lighthouse 90+, zero errors, premium polish

---

## Dependencies & Execution Order

### Phase Dependencies

```
Phase 1 (Setup)
    ↓
Phase 2 (Foundational) ─── BLOCKS ALL USER STORIES
    ↓
┌───────────────────────────────────────────────────────────┐
│  USER STORIES CAN RUN IN PARALLEL AFTER PHASE 2          │
│                                                           │
│  Phase 3 (US1-Auth) ←────────────── REQUIRED FOR US2-9   │
│       ↓                                                   │
│  Phase 4 (US2-Dashboard) ←───────── REQUIRED FOR US3-6   │
│       ↓                                                   │
│  Phase 5 (US3-Create) ─┬─ Can proceed independently      │
│  Phase 6 (US4-Filter)  │                                 │
│  Phase 7 (US5-Edit)    │  (all build on Dashboard)       │
│  Phase 8 (US6-Delete)  │                                 │
│  Phase 9 (US7-Nav)     │                                 │
│  Phase 10 (US8-Dark)   ┘                                 │
│       ↓                                                   │
│  Phase 11 (US9-States) ←─ Depends on all components      │
└───────────────────────────────────────────────────────────┘
    ↓
Phase 12 (Polish) ─── Requires all user stories complete
```

### User Story Dependencies

| Story | Priority | Dependencies | Can Start After |
|-------|----------|--------------|-----------------|
| US1 (Auth) | P1 | Phase 2 | Phase 2 complete |
| US2 (Dashboard) | P1 | US1 | US1 complete |
| US3 (Create) | P1 | US2 | US2 complete |
| US4 (Filter) | P2 | US2 | US2 complete |
| US5 (Edit) | P2 | US2, US3 | US3 complete |
| US6 (Delete) | P2 | US2 | US2 complete |
| US7 (Nav) | P2 | US1 | US1 complete |
| US8 (Dark) | P2 | US7 | US7 complete |
| US9 (States) | P3 | US2 | US2 complete |

### Parallel Opportunities

**Within Phase 1 (Setup)**:
- T003, T004, T006, T007, T008, T009 can run in parallel

**Within Phase 2 (Foundational)**:
- T012, T013 can run in parallel

**After Phase 2 completes**:
- US1 must complete first (auth is required for all other stories)
- US2 must complete second (dashboard is foundation for task features)
- Then US3-US8 can potentially run in parallel

**Within User Stories**:
- Tasks marked [P] within a story can run in parallel
- Example US2: T024, T025, T026 can all run in parallel

---

## Parallel Example: User Story 2 (Dashboard)

```bash
# Step 1: Run parallel component tasks
T024 [P] TaskCard component
T025 [P] TaskSkeleton component
T026 [P] EmptyState component

# Step 2: Sequential tasks (depend on Step 1)
T027 TaskList (uses TaskCard, TaskSkeleton, EmptyState)
T028 useTasks hook
T029 Dashboard page (uses all above)
```

---

## Implementation Strategy

### MVP Scope (Recommended First Delivery)

Complete these phases for a functional MVP:
1. **Phase 1**: Setup
2. **Phase 2**: Foundational
3. **Phase 3**: US1 (Auth) - Can login/signup
4. **Phase 4**: US2 (Dashboard) - Can view tasks
5. **Phase 5**: US3 (Create) - Can create tasks

**MVP Checkpoint**: User can signup, login, view dashboard, create tasks. Core value delivered.

### Incremental Delivery After MVP

1. **US4 (Filter/Sort)** - Organization features
2. **US5 (Edit)** - Task modification
3. **US6 (Delete)** - Task removal
4. **US7 (Navigation)** - Better UX
5. **US8 (Dark Mode)** - User preference
6. **US9 (Loading/Error)** - Polish
7. **Phase 12** - Final quality

### Estimated Task Distribution

| Phase | Task Count | Parallel Tasks |
|-------|------------|----------------|
| Setup | 9 | 7 |
| Foundational | 7 | 2 |
| US1 (Auth) | 7 | 0 |
| US2 (Dashboard) | 6 | 3 |
| US3 (Create) | 5 | 2 |
| US4 (Filter) | 5 | 2 |
| US5 (Edit) | 4 | 0 |
| US6 (Delete) | 5 | 0 |
| US7 (Nav) | 5 | 3 |
| US8 (Dark) | 4 | 0 |
| US9 (States) | 6 | 0 |
| Polish | 11 | 4 |
| **Total** | **74** | **23** |

---

## Verification Checklist

After each phase, verify:

### Phase 1 Completion
- [ ] `pnpm dev` runs without errors
- [ ] Tailwind classes apply correctly
- [ ] shadcn/ui components render

### Phase 2 Completion
- [ ] Better Auth client initializes
- [ ] API client can make requests
- [ ] Providers wrap app correctly

### US1 Completion
- [ ] Can navigate to /signup and /signin
- [ ] Forms validate and show errors
- [ ] Successful auth redirects to dashboard
- [ ] Unauthenticated users redirected to signin

### US2 Completion
- [ ] Dashboard shows greeting with user name
- [ ] Task cards display with proper styling
- [ ] Loading skeletons show during fetch
- [ ] Empty state shows when no tasks

### US3 Completion
- [ ] FAB visible and pulses
- [ ] Modal opens with backdrop blur
- [ ] Can create task with validation
- [ ] Success toast appears
- [ ] New task shows in list

### Final Verification
- [ ] Lighthouse Performance ≥90
- [ ] Lighthouse Accessibility ≥90
- [ ] Zero console errors
- [ ] All user stories functional
- [ ] Dark/light modes polished
- [ ] Responsive across all breakpoints
