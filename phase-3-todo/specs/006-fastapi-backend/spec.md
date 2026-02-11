# Feature Specification: FastAPI Backend for Todo Web App

**Feature Branch**: `006-fastapi-backend`
**Created**: 2026-01-26
**Status**: Draft
**Input**: User description: "Complete Backend Implementation for Todo Web App (Phase II) – FastAPI + Neon DB + JWT Auth Integration"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Authenticated Task Listing (Priority: P1)

A frontend application sends a request to retrieve all tasks for a user. The backend verifies the JWT token from Better Auth, extracts the user identity, and returns only tasks belonging to that authenticated user. The response includes task details with proper filtering and sorting options.

**Why this priority**: This is the foundation of the entire API - without being able to securely list tasks, no other operations are meaningful. It establishes the authentication pattern used by all other endpoints.

**Independent Test**: Can be fully tested by sending a GET request with a valid JWT token to `/api/{user_id}/tasks` and verifying that only the authenticated user's tasks are returned in the response.

**Acceptance Scenarios**:

1. **Given** a valid JWT token for user "abc123", **When** the frontend requests GET `/api/abc123/tasks`, **Then** the backend returns a JSON array containing only tasks where `user_id = "abc123"`
2. **Given** a valid JWT token for user "abc123", **When** the frontend requests GET `/api/xyz789/tasks` (different user), **Then** the backend returns 403 Forbidden
3. **Given** no JWT token or an invalid token, **When** any request is made, **Then** the backend returns 401 Unauthorized
4. **Given** a valid JWT and query parameter `status=completed`, **When** fetching tasks, **Then** only completed tasks are returned
5. **Given** a valid JWT and query parameter `sort=title`, **When** fetching tasks, **Then** tasks are returned sorted alphabetically by title

---

### User Story 2 - Task Creation (Priority: P1)

A user creates a new task through the frontend. The backend validates the JWT, ensures the task is associated with the authenticated user, validates input data, persists to the database, and returns the created task.

**Why this priority**: Task creation is a core CRUD operation essential for the MVP. Users cannot use the application meaningfully without being able to create tasks.

**Independent Test**: Can be tested by sending a POST request with valid JWT and task data, then verifying the task appears in subsequent GET requests and the database.

**Acceptance Scenarios**:

1. **Given** a valid JWT for user "abc123", **When** POST `/api/abc123/tasks` with `{"title": "Buy groceries", "description": "Milk and eggs"}`, **Then** a new task is created with `user_id = "abc123"` and returned with status 201
2. **Given** a valid JWT for user "abc123", **When** POST `/api/abc123/tasks` with `{"title": ""}` (empty title), **Then** return 400 Bad Request with validation error
3. **Given** a valid JWT for user "abc123", **When** POST `/api/abc123/tasks` with title exceeding 200 characters, **Then** return 400 Bad Request
4. **Given** a valid JWT for user "abc123", **When** POST `/api/xyz789/tasks` (different user in path), **Then** return 403 Forbidden

---

### User Story 3 - Task Retrieval by ID (Priority: P1)

A user views details of a specific task. The backend verifies ownership and returns the complete task data.

**Why this priority**: Single task retrieval is essential for edit workflows and detailed views in the frontend.

**Independent Test**: Can be tested by creating a task, then requesting it by ID and verifying all fields are returned correctly.

**Acceptance Scenarios**:

1. **Given** a valid JWT for user "abc123" who owns task ID 42, **When** GET `/api/abc123/tasks/42`, **Then** return the complete task object with status 200
2. **Given** a valid JWT for user "abc123", **When** GET `/api/abc123/tasks/999` (non-existent), **Then** return 404 Not Found
3. **Given** a valid JWT for user "abc123", **When** GET `/api/abc123/tasks/50` where task 50 belongs to user "xyz789", **Then** return 404 Not Found (not revealing existence)

---

### User Story 4 - Task Update (Priority: P2)

A user modifies an existing task's title or description. The backend validates ownership, updates the record, and returns the updated task.

**Why this priority**: Editing tasks is important but secondary to creation and listing. Users can work with the app using just create/list.

**Independent Test**: Can be tested by creating a task, updating it via PUT, and verifying changes are persisted.

**Acceptance Scenarios**:

1. **Given** a valid JWT for user "abc123" who owns task ID 42, **When** PUT `/api/abc123/tasks/42` with `{"title": "Updated title"}`, **Then** update the task and return it with status 200
2. **Given** a valid JWT for user "abc123", **When** PUT with invalid data, **Then** return 400 Bad Request
3. **Given** a valid JWT for user "abc123", **When** PUT to task owned by another user, **Then** return 404 Not Found

---

### User Story 5 - Task Deletion (Priority: P2)

A user permanently deletes a task. The backend verifies ownership and removes the task from the database.

**Why this priority**: Deletion is needed for task management but is a destructive operation that's used less frequently than other operations.

**Independent Test**: Can be tested by creating a task, deleting it, and verifying it no longer appears in list queries.

**Acceptance Scenarios**:

1. **Given** a valid JWT for user "abc123" who owns task ID 42, **When** DELETE `/api/abc123/tasks/42`, **Then** remove the task and return 204 No Content
2. **Given** a valid JWT for user "abc123", **When** DELETE non-existent task, **Then** return 404 Not Found
3. **Given** a valid JWT for user "abc123", **When** DELETE task owned by another user, **Then** return 404 Not Found

---

### User Story 6 - Task Completion Toggle (Priority: P2)

A user marks a task as complete or incomplete. The backend toggles the completion status and updates the timestamp.

**Why this priority**: Completion toggling is a common user action but the frontend could theoretically use the update endpoint. This dedicated endpoint improves UX.

**Independent Test**: Can be tested by creating a pending task, toggling completion, verifying it's complete, toggling again, verifying it's pending.

**Acceptance Scenarios**:

1. **Given** a valid JWT for user "abc123" with task ID 42 (completed=false), **When** PATCH `/api/abc123/tasks/42/complete`, **Then** set completed=true and return updated task
2. **Given** a valid JWT for user "abc123" with task ID 42 (completed=true), **When** PATCH `/api/abc123/tasks/42/complete`, **Then** set completed=false and return updated task
3. **Given** a valid JWT for user "abc123", **When** PATCH completion on task owned by another user, **Then** return 404 Not Found

---

### User Story 7 - Database Persistence (Priority: P1)

All task operations persist to the Neon PostgreSQL database. Data survives server restarts and is consistent across requests.

**Why this priority**: Without database persistence, the entire application is useless. This is a foundational requirement.

**Independent Test**: Can be tested by creating tasks, restarting the server, and verifying tasks are still retrievable.

**Acceptance Scenarios**:

1. **Given** a task created via POST, **When** the server is restarted, **Then** the task is still retrievable via GET
2. **Given** multiple concurrent requests, **When** creating/updating tasks, **Then** all changes are persisted correctly without data loss

---

### User Story 8 - CORS Support (Priority: P1)

The frontend application running on a different origin can successfully communicate with the backend. CORS headers allow the Next.js frontend to make authenticated requests.

**Why this priority**: Without CORS, the frontend cannot communicate with the backend. This is essential for the full-stack application.

**Independent Test**: Can be tested by making requests from the frontend origin and verifying CORS headers are present in responses.

**Acceptance Scenarios**:

1. **Given** a request from `http://localhost:3000` (frontend origin), **When** any endpoint is called, **Then** response includes `Access-Control-Allow-Origin: http://localhost:3000`
2. **Given** a preflight OPTIONS request, **When** sent to any endpoint, **Then** return appropriate CORS headers allowing the subsequent request

---

### Edge Cases

- What happens when the JWT is expired? → Return 401 Unauthorized with clear error message
- What happens when the JWKS endpoint is unreachable? → Return 503 Service Unavailable after timeout
- What happens when the database connection fails? → Return 500 Internal Server Error with generic message (no sensitive details)
- What happens when a user creates a task with only whitespace title? → Return 400 Bad Request (title must contain non-whitespace characters)
- How does the system handle very long descriptions? → Truncate or reject at 1000 characters with clear error
- What happens during concurrent updates to the same task? → Last write wins with `updated_at` timestamp tracking

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST verify JWT tokens issued by Better Auth using the JWKS endpoint
- **FR-002**: System MUST extract user identity from JWT payload (`id` or `sub` field)
- **FR-003**: System MUST reject requests with missing or invalid JWT tokens with 401 Unauthorized
- **FR-004**: System MUST reject requests where the path `user_id` does not match the authenticated user with 403 Forbidden
- **FR-005**: System MUST only return tasks belonging to the authenticated user
- **FR-006**: System MUST support listing tasks with optional `status` filter (all, pending, completed)
- **FR-007**: System MUST support listing tasks with optional `sort` parameter (created, title, due_date)
- **FR-008**: System MUST allow creating tasks with title (required, max 200 chars) and description (optional, max 1000 chars)
- **FR-009**: System MUST allow updating task title and description
- **FR-010**: System MUST allow deleting tasks owned by the authenticated user
- **FR-011**: System MUST provide a toggle endpoint to flip task completion status
- **FR-012**: System MUST persist all data to Neon PostgreSQL database
- **FR-013**: System MUST automatically manage `created_at` and `updated_at` timestamps
- **FR-014**: System MUST return 404 Not Found for non-existent tasks (not revealing if task exists for another user)
- **FR-015**: System MUST enable CORS for the frontend origin with credentials support
- **FR-016**: System MUST validate all input data and return 400 Bad Request for invalid data
- **FR-017**: System MUST return proper JSON responses with appropriate HTTP status codes
- **FR-018**: System MUST provide Swagger documentation at `/docs` endpoint

### Key Entities

- **Task**: Represents a todo item owned by a user. Contains title, optional description, completion status, and timestamps. Identified by auto-incrementing integer ID. Associated with exactly one user via `user_id`.
- **User**: Represents an authenticated user (managed by Better Auth in frontend). Identified by string ID from JWT. Not stored in backend database - only referenced by `user_id` in tasks.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: All 6 API endpoints respond correctly to valid requests within 500ms under normal load
- **SC-002**: Authentication failures (invalid/missing JWT) consistently return 401 within 200ms
- **SC-003**: Authorization failures (wrong user) consistently return 403 within 200ms
- **SC-004**: 100% of CRUD operations persist correctly to the database with zero data loss
- **SC-005**: Concurrent requests from multiple users are handled without data corruption
- **SC-006**: Frontend application can successfully complete full CRUD workflow using the API
- **SC-007**: API documentation (Swagger) accurately reflects all endpoints with authentication requirements
- **SC-008**: All validation errors return helpful, actionable error messages
- **SC-009**: Server starts successfully with `uvicorn main:app --reload --port 8000`
- **SC-010**: No sensitive information (database credentials, internal errors) is exposed in API responses

## Assumptions

- Better Auth is already configured and running on the frontend (http://localhost:3000)
- Better Auth exposes JWKS at `/api/auth/jwks` for public key retrieval
- JWT tokens use EdDSA/Ed25519 algorithm (Better Auth default)
- The frontend will attach JWT tokens in the Authorization header as Bearer tokens
- Neon PostgreSQL database is provisioned and connection string is available
- Users table is managed by Better Auth; backend only stores tasks with user_id reference
- The frontend is the only client consuming this API (no mobile app or third-party integrations)

## Out of Scope

- User registration/login (handled by Better Auth in frontend)
- Password reset or account management
- Email notifications
- Task due dates or priority fields (not in current schema)
- Task categories or tags
- Subtasks or task hierarchies
- Real-time updates (WebSockets)
- Rate limiting
- API versioning
- Pagination (nice-to-have but not required)
- Task sharing between users
- File attachments
- Audit logging beyond timestamps

## Dependencies

- **Better Auth (Frontend)**: Provides JWT tokens and JWKS endpoint for verification
- **Neon PostgreSQL**: Cloud database for data persistence
- **Next.js Frontend**: Primary consumer of this API
