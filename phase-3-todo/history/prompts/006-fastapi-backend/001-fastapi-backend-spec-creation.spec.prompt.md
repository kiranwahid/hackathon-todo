---
id: 001
title: FastAPI Backend Specification Creation
stage: spec
date: 2026-01-26
surface: agent
model: claude-sonnet-4-5
feature: 006-fastapi-backend
branch: 006-fastapi-backend
user: user
command: /sp.specify
labels: ["spec", "backend", "fastapi", "jwt", "neon-db", "api"]
links:
  spec: specs/006-fastapi-backend/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - specs/006-fastapi-backend/spec.md
  - specs/006-fastapi-backend/checklists/requirements.md
  - history/prompts/006-fastapi-backend/001-fastapi-backend-spec-creation.spec.prompt.md
tests:
  - Checklist validation (all items passed)
---

## Prompt

```text
sp.specify
Feature: Complete Backend Implementation for Todo Web App (Phase II) – FastAPI + Neon DB + JWT Auth Integration

Project Phase: Phase II - Full-Stack Web Application
Focus: Entire Backend (FastAPI) – Complete REST API with authentication, database integration, and full user isolation

Core Objective:
Build a secure, production-ready FastAPI backend that:
- Serves all required REST endpoints for Todo CRUD
- Integrates with Neon Serverless PostgreSQL via SQLModel
- Verifies JWT tokens issued by Better Auth (from Next.js frontend)
- Enforces strict user ownership: every operation only on tasks belonging to the authenticated user
- Returns 401 Unauthorized for missing/invalid tokens
- Is ready to run via uvicorn and integrate seamlessly with the completed Next.js frontend

Requirements:
- Use FastAPI (latest version)
- Use SQLModel as ORM for database models and queries
- Database: Neon PostgreSQL (connection string from .env: DATABASE_URL)
- Authentication: Verify JWT tokens from Better Auth
  - Tokens are asymmetric (EdDSA/Ed25519 by default) signed by Better Auth
  - Public keys fetched from JWKS endpoint
  - Extract user.id from payload to match with tasks.user_id
  - Shared secret NOT used – use remote JWKS verification
- All endpoints under /api/
- Endpoints must include user_id in path, but backend MUST ignore path user_id and use ONLY the authenticated user from JWT
- Enforce: If JWT user_id != requested user_id in path → 403 Forbidden
- Return JSON responses with proper status codes
- Use Pydantic models for request/response bodies
- Handle errors with HTTPException (400, 401, 403, 404, 500)

API Endpoints:
- GET    /api/{user_id}/tasks          → List tasks
- POST   /api/{user_id}/tasks          → Create task
- GET    /api/{user_id}/tasks/{id}     → Get single task
- PUT    /api/{user_id}/tasks/{id}     → Update task
- DELETE /api/{user_id}/tasks/{id}     → Delete task
- PATCH  /api/{user_id}/tasks/{id}/complete → Toggle completed

Database Schema (SQLModel models):
- tasks table: id, user_id, title, description, completed, created_at, updated_at

Acceptance Criteria:
- Backend starts with uvicorn main:app --reload --port 8000
- /docs (Swagger) shows all endpoints with auth lock
- All CRUD operations work only for authenticated user
- Invalid/missing JWT → 401
- Wrong user_id in path → 403
- Data persisted in Neon DB
- Only user's own tasks returned/updated/deleted
- Seamless integration with frontend
```

## Response snapshot

Created comprehensive feature specification for FastAPI backend implementation:

**Branch**: `006-fastapi-backend`

**Key Deliverables**:
1. **spec.md** - Full specification with 8 user stories, 18 functional requirements, 10 success criteria
2. **checklists/requirements.md** - Quality validation checklist (all items passed)

**User Stories Defined** (8 total):
- US1-P1: Authenticated Task Listing
- US2-P1: Task Creation
- US3-P1: Task Retrieval by ID
- US4-P2: Task Update
- US5-P2: Task Deletion
- US6-P2: Task Completion Toggle
- US7-P1: Database Persistence
- US8-P1: CORS Support

**Key Requirements**:
- JWT verification via JWKS endpoint from Better Auth
- Strict user isolation (path user_id must match JWT user_id)
- Full CRUD with proper HTTP status codes
- Neon PostgreSQL persistence
- Swagger documentation at /docs

**No clarifications needed** - user provided comprehensive requirements.

## Outcome

- ✅ Impact: Complete backend specification ready for implementation planning
- 🧪 Tests: Checklist validation passed (16/16 items)
- 📁 Files: 3 files created (spec.md, checklist, PHR)
- 🔁 Next prompts: `/sp.plan` to create implementation architecture
- 🧠 Reflection: User provided exceptionally detailed requirements, enabling complete spec without clarification questions

## Evaluation notes (flywheel)

- Failure modes observed: None - user input was comprehensive
- Graders run and results (PASS/FAIL): Checklist validation PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
