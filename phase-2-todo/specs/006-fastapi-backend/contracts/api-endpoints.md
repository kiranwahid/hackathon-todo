# API Contracts: FastAPI Backend for Todo Web App

**Branch**: `006-fastapi-backend` | **Date**: 2026-01-26
**Phase**: 1 - Design | **Spec**: [spec.md](../spec.md)

## Overview

This document defines the REST API contracts for the FastAPI backend. Endpoints are designed to match the existing frontend API client (`frontend/src/lib/api.ts`).

**Base URL**: `http://localhost:8000` (development)
**Authentication**: Bearer JWT token from Better Auth
**Content-Type**: `application/json`

---

## Health Check

### GET /health

System health check endpoint. No authentication required.

**Response (200)**:
```json
{
  "status": "ok",
  "timestamp": "2026-01-26T12:00:00Z"
}
```

**Maps to**: SC-009 (Server starts successfully)

---

## Task Endpoints

All task endpoints require authentication via Bearer JWT token in the Authorization header.

### GET /api/tasks

List all tasks for the authenticated user.

**Headers**:
```
Authorization: Bearer <jwt_token>
```

**Query Parameters**:
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `status` | string | all | Filter: `all`, `pending`, `completed` |
| `sort` | string | createdAt | Sort field: `createdAt`, `title`, `updatedAt` |
| `order` | string | desc | Sort direction: `asc`, `desc` |

**Response (200)**:
```json
{
  "tasks": [
    {
      "id": 1,
      "user_id": "user-uuid-123",
      "title": "Complete project",
      "description": "Finish the todo app backend",
      "status": "pending",
      "created_at": "2026-01-26T10:00:00Z",
      "updated_at": "2026-01-26T10:00:00Z",
      "completed_at": null
    }
  ],
  "total": 5,
  "pending": 3,
  "completed": 2
}
```

**Errors**:
- `401 Unauthorized`: Missing or invalid JWT
- `500 Internal Server Error`: Database error

**Maps to**: US1, FR-005, FR-006, FR-007

**Implementation Notes**:
- User ID extracted from JWT `sub` claim
- All queries automatically filtered by `user_id`
- Counts computed from query results

---

### POST /api/tasks

Create a new task for the authenticated user.

**Headers**:
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

**Request Body**:
```json
{
  "title": "New task",
  "description": "Optional description"
}
```

| Field | Type | Required | Constraints |
|-------|------|----------|-------------|
| `title` | string | Yes | 1-200 characters |
| `description` | string | No | Max 2000 characters |

**Response (201 Created)**:
```json
{
  "id": 42,
  "user_id": "user-uuid-123",
  "title": "New task",
  "description": "Optional description",
  "status": "pending",
  "created_at": "2026-01-26T12:00:00Z",
  "updated_at": "2026-01-26T12:00:00Z",
  "completed_at": null
}
```

**Errors**:
- `400 Bad Request`: Validation error (empty title, title too long)
- `401 Unauthorized`: Missing or invalid JWT
- `500 Internal Server Error`: Database error

**Maps to**: US2, FR-008

---

### GET /api/tasks/{id}

Get a single task by ID.

**Headers**:
```
Authorization: Bearer <jwt_token>
```

**Path Parameters**:
| Parameter | Type | Description |
|-----------|------|-------------|
| `id` | integer | Task ID |

**Response (200)**:
```json
{
  "id": 42,
  "user_id": "user-uuid-123",
  "title": "Task title",
  "description": "Description",
  "status": "pending",
  "created_at": "2026-01-26T10:00:00Z",
  "updated_at": "2026-01-26T10:00:00Z",
  "completed_at": null
}
```

**Errors**:
- `401 Unauthorized`: Missing or invalid JWT
- `404 Not Found`: Task doesn't exist OR belongs to different user

**Maps to**: US3, FR-014

**Security Note**: Returns 404 (not 403) when task belongs to another user to prevent user enumeration.

---

### PATCH /api/tasks/{id}

Update an existing task.

**Headers**:
```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

**Path Parameters**:
| Parameter | Type | Description |
|-----------|------|-------------|
| `id` | integer | Task ID |

**Request Body** (all fields optional):
```json
{
  "title": "Updated title",
  "description": "Updated description",
  "status": "completed"
}
```

| Field | Type | Constraints |
|-------|------|-------------|
| `title` | string | 1-200 characters |
| `description` | string | Max 2000 characters |
| `status` | string | `pending` or `completed` |

**Response (200)**:
```json
{
  "id": 42,
  "user_id": "user-uuid-123",
  "title": "Updated title",
  "description": "Updated description",
  "status": "completed",
  "created_at": "2026-01-26T10:00:00Z",
  "updated_at": "2026-01-26T14:00:00Z",
  "completed_at": "2026-01-26T14:00:00Z"
}
```

**Errors**:
- `400 Bad Request`: Validation error
- `401 Unauthorized`: Missing or invalid JWT
- `404 Not Found`: Task doesn't exist or belongs to different user

**Maps to**: US4, FR-009, FR-011

**Business Logic**:
- When `status` changes to `completed`: Set `completed_at = now()`
- When `status` changes to `pending`: Set `completed_at = null`
- Always update `updated_at = now()`

---

### DELETE /api/tasks/{id}

Delete a task.

**Headers**:
```
Authorization: Bearer <jwt_token>
```

**Path Parameters**:
| Parameter | Type | Description |
|-----------|------|-------------|
| `id` | integer | Task ID |

**Response (200)**:
```json
{
  "message": "Task deleted successfully"
}
```

**Errors**:
- `401 Unauthorized`: Missing or invalid JWT
- `404 Not Found`: Task doesn't exist or belongs to different user

**Maps to**: US5, FR-010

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

### Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `VALIDATION_ERROR` | 400 | Request body validation failed |
| `UNAUTHORIZED` | 401 | Missing or invalid JWT token |
| `NOT_FOUND` | 404 | Resource not found or access denied |
| `INTERNAL_ERROR` | 500 | Server error (details hidden) |
| `SERVICE_UNAVAILABLE` | 503 | JWKS endpoint unreachable |

---

## Authentication Flow

### JWT Verification

```
┌─────────┐     ┌─────────────┐     ┌──────────────┐
│ Request │────▶│   Backend   │────▶│ Better Auth  │
│ + JWT   │     │ (FastAPI)   │     │ JWKS Endpoint│
└─────────┘     └──────┬──────┘     └──────────────┘
                       │
                       ▼
              ┌────────────────┐
              │ 1. Extract JWT │
              │ 2. Fetch JWKS  │
              │ 3. Verify sig  │
              │ 4. Extract sub │
              └────────────────┘
```

**JWKS URL**: `{NEXT_PUBLIC_APP_URL}/api/auth/jwks`

**JWT Claims Used**:
| Claim | Usage |
|-------|-------|
| `sub` | User ID for data scoping |
| `exp` | Token expiration validation |
| `iat` | Token issued-at validation |

**Caching Strategy**:
- JWKS cached globally
- Refresh on signature verification failure (key rotation)
- Cache TTL: Until verification failure

---

## CORS Configuration

```
Access-Control-Allow-Origin: http://localhost:3000
Access-Control-Allow-Credentials: true
Access-Control-Allow-Methods: GET, POST, PATCH, DELETE, OPTIONS
Access-Control-Allow-Headers: Authorization, Content-Type
```

---

## OpenAPI Documentation

Swagger UI available at `/docs` with:
- All endpoints documented
- Bearer authentication scheme configured
- Example requests and responses
- Validation schemas visible

---

## Spec Traceability

| Endpoint | User Stories | Functional Requirements |
|----------|--------------|------------------------|
| GET /health | - | SC-009 |
| GET /api/tasks | US1 | FR-005, FR-006, FR-007 |
| POST /api/tasks | US2 | FR-008, FR-013 |
| GET /api/tasks/:id | US3 | FR-014 |
| PATCH /api/tasks/:id | US4, US6 | FR-009, FR-011, FR-013 |
| DELETE /api/tasks/:id | US5 | FR-010 |

---

## Rate Limiting

Not implemented in Phase II MVP. Recommended for production:
- All endpoints: 100 requests/minute per user
- Health check: Unlimited
