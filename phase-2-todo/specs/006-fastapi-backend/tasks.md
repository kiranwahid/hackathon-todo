# Tasks: FastAPI Backend for Todo Web App

**Input**: Design documents from `/specs/006-fastapi-backend/`
**Prerequisites**: plan.md (required), spec.md (required), data-model.md, contracts/api-endpoints.md, research.md, quickstart.md
**Branch**: `006-fastapi-backend`
**Generated**: 2026-01-26

**Tests**: Not explicitly requested in spec - tests OMITTED. Manual verification via curl/Postman as per quickstart.md.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

**Project Type**: Web application backend (monorepo)
**Base Path**: `backend/app/`

---

## Phase 1: Setup (Shared Infrastructure) ✅ COMPLETE

**Purpose**: Project initialization, dependencies, and basic FastAPI structure

- [x] T001 Create backend folder structure: `backend/app/`, `backend/app/models/`, `backend/app/schemas/`, `backend/app/routes/`, `backend/app/dependencies/`
- [x] T002 Create `backend/requirements.txt` with all dependencies (FastAPI, SQLModel, PyJWT, asyncpg, httpx, pydantic-settings, cryptography, uvicorn)
- [x] T003 [P] Create `backend/app/__init__.py` (empty package file)
- [x] T004 [P] Create `backend/app/models/__init__.py` (empty package file)
- [x] T005 [P] Create `backend/app/schemas/__init__.py` (empty package file)
- [x] T006 [P] Create `backend/app/routes/__init__.py` (empty package file)
- [x] T007 [P] Create `backend/app/dependencies/__init__.py` (empty package file)
- [x] T008 Create `backend/app/config.py` with pydantic-settings BaseSettings (DATABASE_URL, NEXT_PUBLIC_APP_URL, FRONTEND_URL)
- [x] T009 Create `backend/.env.example` with template environment variables
- [x] T010 Create `backend/.gitignore` for Python projects (__pycache__, .env, venv, etc.)

**Checkpoint**: Basic folder structure exists, requirements.txt ready for installation ✅

---

## Phase 2: Foundational (Blocking Prerequisites) ✅ COMPLETE

**Purpose**: Core infrastructure that MUST be complete before ANY user story endpoints

**Covers**: US7 (Database Persistence), US8 (CORS Support), Authentication Framework

**⚠️ CRITICAL**: No endpoint implementation can begin until this phase is complete

### 2.1 FastAPI Application Core

- [x] T011 Create `backend/app/main.py` with FastAPI app instance, title, description, version
- [x] T012 Add CORS middleware to `backend/app/main.py` allowing frontend origin (http://localhost:3000) with credentials
- [x] T013 Create `backend/app/routes/health.py` with GET /health endpoint returning `{"status": "ok", "timestamp": ...}`
- [x] T014 Register health router in `backend/app/main.py`
- [x] T015 Add `if __name__ == "__main__"` uvicorn runner to `backend/app/main.py`

### 2.2 Database Connection (US7)

- [x] T016 Create `backend/app/database.py` with async engine using `create_async_engine` from SQLAlchemy
- [x] T017 Add async session factory to `backend/app/database.py` using `async_sessionmaker`
- [x] T018 Create `backend/app/dependencies/database.py` with `get_db` async dependency
- [x] T019 Add `init_db` function to `backend/app/database.py` for table creation on startup
- [x] T020 Add startup event in `backend/app/main.py` to call `init_db`

### 2.3 Task Model & Schemas (Shared by all CRUD stories)

- [x] T021 Create `backend/app/models/task.py` with Task SQLModel entity per data-model.md
- [x] T022 Create `backend/app/schemas/task.py` with TaskCreate, TaskUpdate, TaskRead, TaskListResponse per data-model.md
- [x] T023 Export Task from `backend/app/models/__init__.py`
- [x] T024 Export schemas from `backend/app/schemas/__init__.py`

### 2.4 JWT Authentication (Required by all protected endpoints)

- [x] T025 Create `backend/app/dependencies/auth.py` with JWKS fetching function using httpx
- [x] T026 Add JWKS caching to `backend/app/dependencies/auth.py` with global cache and refresh on failure
- [x] T027 Implement JWT decode function in `backend/app/dependencies/auth.py` using PyJWT with Ed25519
- [x] T028 Create `get_current_user` dependency in `backend/app/dependencies/auth.py` returning user_id from JWT `sub` claim
- [x] T029 Add HTTPException (401) for invalid/missing JWT in `backend/app/dependencies/auth.py`

### 2.5 Tasks Router Setup

- [x] T030 Create `backend/app/routes/tasks.py` with APIRouter at `/api` prefix
- [x] T031 Register tasks router in `backend/app/main.py`

**Checkpoint**: Server starts with `uvicorn app.main:app --reload`, /health returns 200, /docs shows Swagger UI ✅

---

## Phase 3: User Story 1 - Authenticated Task Listing (Priority: P1) 🎯 MVP ✅ COMPLETE

**Goal**: Authenticated users can list their tasks with filtering and sorting

**Independent Test**: `curl -H "Authorization: Bearer <token>" http://localhost:8000/api/tasks` returns user's tasks only

**Maps to**: FR-005, FR-006, FR-007

### Implementation for User Story 1

- [x] T032 [US1] Implement GET /api/tasks endpoint in `backend/app/routes/tasks.py`
- [x] T033 [US1] Add `status` query parameter filter (all, pending, completed) to GET /api/tasks
- [x] T034 [US1] Add `sort` query parameter (createdAt, title, updatedAt) to GET /api/tasks
- [x] T035 [US1] Add `order` query parameter (asc, desc) to GET /api/tasks
- [x] T036 [US1] Add user_id filter to query ensuring user isolation in GET /api/tasks
- [x] T037 [US1] Return TaskListResponse with tasks array and counts (total, pending, completed)
- [x] T038 [US1] Add response_model=TaskListResponse to GET /api/tasks for Swagger docs

**Checkpoint**: GET /api/tasks returns filtered, sorted tasks for authenticated user only ✅

---

## Phase 4: User Story 2 - Task Creation (Priority: P1) ✅ COMPLETE

**Goal**: Authenticated users can create new tasks

**Independent Test**: `curl -X POST -H "Authorization: Bearer <token>" -H "Content-Type: application/json" -d '{"title":"Test"}' http://localhost:8000/api/tasks` creates task

**Maps to**: FR-008, FR-013, FR-016

### Implementation for User Story 2

- [x] T039 [US2] Implement POST /api/tasks endpoint in `backend/app/routes/tasks.py`
- [x] T040 [US2] Accept TaskCreate body (title required, description optional) in POST /api/tasks
- [x] T041 [US2] Set user_id from authenticated user (get_current_user dependency) in POST /api/tasks
- [x] T042 [US2] Set default values: status="pending", created_at=now(), updated_at=now(), completed_at=None
- [x] T043 [US2] Persist task to database and return created task with 201 status
- [x] T044 [US2] Add response_model=TaskRead and status_code=201 to POST /api/tasks
- [x] T045 [US2] Add validation error handling for empty title, title > 200 chars, description > 2000 chars

**Checkpoint**: POST /api/tasks creates task with validation, returns 201 with TaskRead ✅

---

## Phase 5: User Story 3 - Task Retrieval by ID (Priority: P1) ✅ COMPLETE

**Goal**: Authenticated users can retrieve a single task by ID

**Independent Test**: `curl -H "Authorization: Bearer <token>" http://localhost:8000/api/tasks/1` returns task if owned

**Maps to**: FR-005, FR-014

### Implementation for User Story 3

- [x] T046 [US3] Implement GET /api/tasks/{id} endpoint in `backend/app/routes/tasks.py`
- [x] T047 [US3] Query task by id AND user_id (user isolation) in GET /api/tasks/{id}
- [x] T048 [US3] Return 404 Not Found if task doesn't exist OR belongs to different user (security: no enumeration)
- [x] T049 [US3] Add response_model=TaskRead to GET /api/tasks/{id}

**Checkpoint**: GET /api/tasks/{id} returns task if owned, 404 otherwise ✅

---

## Phase 6: User Story 4 - Task Update (Priority: P2) ✅ COMPLETE

**Goal**: Authenticated users can update their tasks

**Independent Test**: `curl -X PATCH -H "Authorization: Bearer <token>" -H "Content-Type: application/json" -d '{"title":"Updated"}' http://localhost:8000/api/tasks/1` updates task

**Maps to**: FR-009, FR-011, FR-013

### Implementation for User Story 4

- [x] T050 [US4] Implement PATCH /api/tasks/{id} endpoint in `backend/app/routes/tasks.py`
- [x] T051 [US4] Accept TaskUpdate body (all fields optional) in PATCH /api/tasks/{id}
- [x] T052 [US4] Query task by id AND user_id, return 404 if not found/owned
- [x] T053 [US4] Update only provided fields, always set updated_at=now()
- [x] T054 [US4] Handle status change: if status → 'completed', set completed_at=now(); if → 'pending', set completed_at=None
- [x] T055 [US4] Add response_model=TaskRead to PATCH /api/tasks/{id}
- [x] T056 [US4] Add validation for title (1-200 chars), description (max 2000), status (pending|completed)

**Checkpoint**: PATCH /api/tasks/{id} updates task with status transition logic ✅

---

## Phase 7: User Story 5 - Task Deletion (Priority: P2) ✅ COMPLETE

**Goal**: Authenticated users can delete their tasks

**Independent Test**: `curl -X DELETE -H "Authorization: Bearer <token>" http://localhost:8000/api/tasks/1` deletes task

**Maps to**: FR-010, FR-014

### Implementation for User Story 5

- [x] T057 [US5] Implement DELETE /api/tasks/{id} endpoint in `backend/app/routes/tasks.py`
- [x] T058 [US5] Query task by id AND user_id, return 404 if not found/owned
- [x] T059 [US5] Delete task from database
- [x] T060 [US5] Return `{"message": "Task deleted successfully"}` with 200 status

**Checkpoint**: DELETE /api/tasks/{id} removes task if owned, 404 otherwise ✅

---

## Phase 8: User Story 6 - Task Completion Toggle (Priority: P2) ✅ COMPLETE

**Goal**: Authenticated users can toggle task completion status

**Independent Test**: `curl -X PATCH -H "Authorization: Bearer <token>" http://localhost:8000/api/tasks/1 -d '{"status":"completed"}'` toggles status

**Note**: Per research.md decision, completion toggle is handled via PATCH /api/tasks/{id} with status field (no separate /complete endpoint). This aligns with frontend implementation.

**Implementation**: Already covered by US4 (T054 handles status transitions). No additional tasks needed.

**Checkpoint**: PATCH /api/tasks/{id} with `{"status": "completed"}` or `{"status": "pending"}` toggles completion ✅

---

## Phase 9: Polish & Cross-Cutting Concerns ✅ COMPLETE

**Purpose**: Error handling, documentation, and finalization

### 9.1 Error Handling

- [x] T061 Add global exception handler for JWTDecodeError → 401 in `backend/app/main.py`
- [x] T062 Add global exception handler for SQLAlchemy errors → 500 (sanitized) in `backend/app/main.py`
- [x] T063 Add validation exception handler for Pydantic errors → 400 with structured response in `backend/app/main.py`

### 9.2 Swagger & Documentation

- [x] T064 Configure OpenAPI security scheme (Bearer JWT) in `backend/app/main.py` for lock icons
- [x] T065 Add operation descriptions to all endpoints in `backend/app/routes/tasks.py`
- [x] T066 Create `backend/CLAUDE.md` with backend-specific guidelines

### 9.3 Final Verification

- [x] T067 Verify all endpoints have response_model set
- [x] T068 Test server startup: `uvicorn app.main:app --reload --port 8000` ✅ (requires DATABASE_URL with +asyncpg prefix)
- [x] T069 Test /docs Swagger UI shows all endpoints with authentication ✅ (all 6 endpoints documented with HTTPBearer)
- [x] T070 Test with authenticated user (via DEV_MODE X-Dev-User-Id header) ✅ CRUD operations verified
- [x] T071 Verify user isolation: User A cannot see User B's tasks ✅ Tested - returns 404 for cross-user access
- [x] T072 Verify CORS: No CORS errors from frontend requests ✅ (preflight returns correct headers)

**Checkpoint**: Complete backend with Swagger docs, error handling, ready for frontend integration ✅

### Verification Results (2026-01-27)

All 72 tasks COMPLETE. Final verification summary:

| Test | Result | Notes |
|------|--------|-------|
| Server startup | ✅ PASS | Requires `postgresql+asyncpg://` in DATABASE_URL |
| Health endpoint | ✅ PASS | Returns `{"status":"ok","timestamp":"..."}` |
| Swagger UI | ✅ PASS | All 6 endpoints with HTTPBearer auth |
| CORS preflight | ✅ PASS | Allows localhost:3000 with credentials |
| Task creation | ✅ PASS | Creates with user_id from auth |
| Task listing | ✅ PASS | Filters by authenticated user |
| User isolation | ✅ PASS | User A cannot see User B's tasks (404) |
| Database persistence | ✅ PASS | Tasks persist in Neon PostgreSQL |

---

## Dependencies & Execution Order

### Phase Dependencies

```
Phase 1 (Setup)
    │
    ▼
Phase 2 (Foundational) ← BLOCKS ALL ENDPOINTS
    │
    ├─────┬─────┬─────┬─────┬─────┐
    ▼     ▼     ▼     ▼     ▼     ▼
  US1   US2   US3   US4   US5   US6   (can run in parallel after Phase 2)
  (P3)  (P4)  (P5)  (P6)  (P7)  (P8)
    │     │     │     │     │     │
    └─────┴─────┴─────┴─────┴─────┘
                    │
                    ▼
            Phase 9 (Polish)
```

### User Story Dependencies

| Story | Priority | Dependencies | Can Start After |
|-------|----------|--------------|-----------------|
| US1 (Task Listing) | P1 🎯 MVP | Foundational | Phase 2 complete |
| US2 (Task Creation) | P1 | Foundational | Phase 2 complete |
| US3 (Task Retrieval) | P1 | Foundational | Phase 2 complete |
| US4 (Task Update) | P2 | Foundational | Phase 2 complete |
| US5 (Task Deletion) | P2 | Foundational | Phase 2 complete |
| US6 (Completion Toggle) | P2 | US4 (reuses PATCH) | Phase 6 complete |

### Within Each Phase

- Tasks T003-T007 can run in parallel (all `__init__.py` files)
- Phase 2 tasks are mostly sequential (dependencies build on each other)
- User story tasks are sequential within each story
- All user stories can run in parallel after Phase 2

### Parallel Opportunities

**Phase 1 Parallel Tasks** (run together):
```
T003, T004, T005, T006, T007  # All __init__.py files
```

**After Phase 2 - All Stories in Parallel** (if multiple agents):
```
Agent 1: Phase 3 (US1) T032-T038
Agent 2: Phase 4 (US2) T039-T045
Agent 3: Phase 5 (US3) T046-T049
Agent 4: Phase 6 (US4) T050-T056
Agent 5: Phase 7 (US5) T057-T060
```

---

## Parallel Example: Phase 1 Setup

```bash
# These tasks can all run in a single prompt:
T003: Create backend/app/__init__.py
T004: Create backend/app/models/__init__.py
T005: Create backend/app/schemas/__init__.py
T006: Create backend/app/routes/__init__.py
T007: Create backend/app/dependencies/__init__.py
```

---

## Implementation Strategy

### MVP Scope (Recommended)

For quickest functional backend, complete in order:
1. **Phase 1**: Setup (T001-T010)
2. **Phase 2**: Foundational (T011-T031)
3. **Phase 3**: US1 - List Tasks (T032-T038) ← MVP delivers here
4. **Phase 4**: US2 - Create Tasks (T039-T045)

**Result**: Functional API where users can create and list tasks.

### Full Implementation Order

1. Phase 1 → Phase 2 → Phase 3 (US1) → Phase 4 (US2) → Phase 5 (US3) → Phase 6 (US4) → Phase 7 (US5) → Phase 9 (Polish)

### Testing Strategy

Per quickstart.md, verify after each phase:
```bash
# Phase 2 checkpoint
curl http://localhost:8000/health

# Phase 3 checkpoint (US1)
curl -H "Authorization: Bearer <token>" http://localhost:8000/api/tasks

# Phase 4 checkpoint (US2)
curl -X POST -H "Authorization: Bearer <token>" -H "Content-Type: application/json" \
  -d '{"title":"Test task"}' http://localhost:8000/api/tasks
```

---

## Summary

| Phase | Tasks | Purpose |
|-------|-------|---------|
| 1. Setup | T001-T010 (10) | Project structure, dependencies |
| 2. Foundational | T011-T031 (21) | FastAPI, DB, Auth, Model, Router |
| 3. US1 - List | T032-T038 (7) | GET /api/tasks with filters |
| 4. US2 - Create | T039-T045 (7) | POST /api/tasks |
| 5. US3 - Get | T046-T049 (4) | GET /api/tasks/{id} |
| 6. US4 - Update | T050-T056 (7) | PATCH /api/tasks/{id} |
| 7. US5 - Delete | T057-T060 (4) | DELETE /api/tasks/{id} |
| 8. US6 - Toggle | (covered by US4) | Status transitions |
| 9. Polish | T061-T072 (12) | Error handling, docs, verify |

**Total**: 72 tasks
**MVP (Phases 1-4)**: 45 tasks
**Parallel Opportunities**: Phase 1 (5 tasks), Post-Phase 2 (all stories)
