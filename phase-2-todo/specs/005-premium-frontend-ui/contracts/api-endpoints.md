# API Contracts: Premium Frontend UI

**Branch**: `005-premium-frontend-ui` | **Date**: 2026-01-24

## Overview

This document defines the API contracts the frontend expects from the backend. The backend (FastAPI) is a separate concern but these contracts establish the integration boundary.

**Base URL**: `http://localhost:8000` (development)
**Authentication**: Bearer JWT token in Authorization header

---

## Authentication Endpoints

### POST /api/auth/signup

Create a new user account.

**Request**:
```json
{
  "email": "user@example.com",
  "password": "securepassword123",
  "name": "John Doe"
}
```

**Response (201)**:
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe",
    "createdAt": "2026-01-24T12:00:00Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresAt": "2026-01-25T12:00:00Z"
}
```

**Errors**:
- `400`: Invalid input (validation errors in `details`)
- `409`: Email already exists

**Maps to**: US1 (User Authentication Flow), FR-001, FR-002

---

### POST /api/auth/signin

Authenticate existing user.

**Request**:
```json
{
  "email": "user@example.com",
  "password": "securepassword123"
}
```

**Response (200)**:
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe",
    "createdAt": "2026-01-24T12:00:00Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresAt": "2026-01-25T12:00:00Z"
}
```

**Errors**:
- `400`: Invalid input format
- `401`: Invalid credentials

**Maps to**: US1 (User Authentication Flow), FR-001

---

### POST /api/auth/signout

Invalidate current session (optional server-side token revocation).

**Headers**: `Authorization: Bearer <token>`

**Response (200)**:
```json
{
  "message": "Signed out successfully"
}
```

**Maps to**: US7 (Navigation & User Menu), FR-015

---

### GET /api/auth/me

Get current authenticated user.

**Headers**: `Authorization: Bearer <token>`

**Response (200)**:
```json
{
  "id": "uuid",
  "email": "user@example.com",
  "name": "John Doe",
  "createdAt": "2026-01-24T12:00:00Z"
}
```

**Errors**:
- `401`: Invalid or expired token

**Maps to**: US2 (Dashboard greeting), FR-003

---

## Task Endpoints

All task endpoints require authentication and scope data to the authenticated user.

### GET /api/tasks

List all tasks for authenticated user.

**Headers**: `Authorization: Bearer <token>`

**Query Parameters**:
- `status` (optional): Filter by status (`pending` | `completed`)
- `sort` (optional): Sort field (`createdAt` | `title` | `updatedAt`)
- `order` (optional): Sort direction (`asc` | `desc`)

**Response (200)**:
```json
{
  "tasks": [
    {
      "id": "uuid",
      "userId": "user-uuid",
      "title": "Complete project",
      "description": "Finish the todo app",
      "status": "pending",
      "createdAt": "2026-01-24T10:00:00Z",
      "updatedAt": "2026-01-24T10:00:00Z",
      "completedAt": null
    }
  ],
  "total": 5,
  "pending": 3,
  "completed": 2
}
```

**Errors**:
- `401`: Invalid or expired token

**Maps to**: US2 (Task Dashboard), FR-003, FR-004, FR-009, FR-010

---

### POST /api/tasks

Create a new task.

**Headers**: `Authorization: Bearer <token>`

**Request**:
```json
{
  "title": "New task",
  "description": "Optional description"
}
```

**Response (201)**:
```json
{
  "id": "uuid",
  "userId": "user-uuid",
  "title": "New task",
  "description": "Optional description",
  "status": "pending",
  "createdAt": "2026-01-24T12:00:00Z",
  "updatedAt": "2026-01-24T12:00:00Z",
  "completedAt": null
}
```

**Errors**:
- `400`: Invalid input (validation errors)
- `401`: Invalid or expired token

**Maps to**: US3 (Task Creation), FR-005, FR-006, FR-007

---

### GET /api/tasks/:id

Get a single task by ID.

**Headers**: `Authorization: Bearer <token>`

**Response (200)**:
```json
{
  "id": "uuid",
  "userId": "user-uuid",
  "title": "Task title",
  "description": "Description",
  "status": "pending",
  "createdAt": "2026-01-24T10:00:00Z",
  "updatedAt": "2026-01-24T10:00:00Z",
  "completedAt": null
}
```

**Errors**:
- `401`: Invalid or expired token
- `404`: Task not found (or belongs to different user)

**Maps to**: US5 (Task Edit), FR-006

---

### PATCH /api/tasks/:id

Update an existing task.

**Headers**: `Authorization: Bearer <token>`

**Request** (all fields optional):
```json
{
  "title": "Updated title",
  "description": "Updated description",
  "status": "completed"
}
```

**Response (200)**:
```json
{
  "id": "uuid",
  "userId": "user-uuid",
  "title": "Updated title",
  "description": "Updated description",
  "status": "completed",
  "createdAt": "2026-01-24T10:00:00Z",
  "updatedAt": "2026-01-24T14:00:00Z",
  "completedAt": "2026-01-24T14:00:00Z"
}
```

**Errors**:
- `400`: Invalid input
- `401`: Invalid or expired token
- `404`: Task not found (or belongs to different user)

**Maps to**: US5 (Task Edit), US6 (Task Completion), FR-006, FR-011

---

### DELETE /api/tasks/:id

Delete a task.

**Headers**: `Authorization: Bearer <token>`

**Response (200)**:
```json
{
  "message": "Task deleted successfully"
}
```

**Errors**:
- `401`: Invalid or expired token
- `404`: Task not found (or belongs to different user)

**Maps to**: US6 (Task Deletion), FR-012

---

## Error Response Format

All error responses follow this structure:

```json
{
  "message": "Human-readable error message",
  "code": "ERROR_CODE",
  "details": {
    "field_name": ["Error message 1", "Error message 2"]
  }
}
```

**Common Error Codes**:
- `VALIDATION_ERROR`: Input validation failed
- `UNAUTHORIZED`: Missing or invalid authentication
- `NOT_FOUND`: Resource doesn't exist or access denied
- `CONFLICT`: Resource already exists

---

## Security Considerations

1. **JWT Validation**: Backend MUST validate JWT signature using BETTER_AUTH_SECRET
2. **User Isolation**: All task queries MUST filter by user_id from JWT claims
3. **Token Expiry**: Frontend handles 401 by redirecting to /signin
4. **CORS**: Backend MUST allow requests from frontend origin

---

## Rate Limiting (Recommended)

Not enforced in Phase II, but recommended for production:
- Auth endpoints: 10 requests/minute per IP
- Task endpoints: 100 requests/minute per user

---

## Spec Traceability

| Endpoint | User Stories | Functional Requirements |
|----------|--------------|------------------------|
| POST /api/auth/signup | US1 | FR-001, FR-002 |
| POST /api/auth/signin | US1 | FR-001 |
| POST /api/auth/signout | US7 | FR-015 |
| GET /api/auth/me | US2 | FR-003 |
| GET /api/tasks | US2, US4 | FR-003, FR-004, FR-009, FR-010 |
| POST /api/tasks | US3 | FR-005, FR-006, FR-007 |
| GET /api/tasks/:id | US5 | FR-006 |
| PATCH /api/tasks/:id | US5, US6 | FR-006, FR-011 |
| DELETE /api/tasks/:id | US6 | FR-012 |
