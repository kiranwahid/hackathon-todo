# Research: FastAPI Backend for Todo Web App

**Branch**: `006-fastapi-backend` | **Date**: 2026-01-26
**Phase**: 0 - Research | **Spec**: [spec.md](./spec.md)

## Overview

This document captures research findings to resolve technical decisions for the FastAPI backend implementation. All NEEDS CLARIFICATION items from Technical Context have been investigated.

---

## Critical Finding: API Endpoint Structure

### Discovery

The frontend API client (`frontend/src/lib/api.ts`) uses simplified endpoints:
- `GET /api/tasks` (not `/api/{user_id}/tasks`)
- `POST /api/tasks`
- `GET /api/tasks/:id`
- `PATCH /api/tasks/:id`
- `DELETE /api/tasks/:id`

The user prompt specified `/api/{user_id}/tasks` paths, but **the frontend does NOT use this pattern**.

### Decision

**Align with frontend expectations**: Use `/api/tasks` endpoints (no user_id in path).

**Rationale**:
- Frontend code is already implemented and working
- User identity is extracted from JWT token, not URL path
- Simpler, more RESTful design
- Avoids double-checking (path user_id vs token user_id)

**Alternatives Rejected**:
- User-scoped paths (`/api/{user_id}/tasks`): Would require frontend changes, adds redundancy since JWT already contains user identity

---

## JWT Verification Approach

### Options Evaluated

1. **JWKS with python-jose** (standard library approach)
   - Pros: Direct integration, well-documented
   - Cons: python-jose lacks EdDSA support out of box

2. **PyJWT with cryptography**
   - Pros: EdDSA/Ed25519 support via PyNaCl/cryptography
   - Cons: Requires manual JWKS parsing

3. **authlib** (comprehensive auth library)
   - Pros: Full JWKS client support, EdDSA support
   - Cons: Heavier dependency

### Decision

**Use PyJWT + httpx for JWKS fetching**

**Rationale**:
- Better Auth uses EdDSA (Ed25519) by default
- PyJWT 2.0+ with cryptography supports EdDSA via `Ed25519PublicKey`
- Simple JWKS caching with manual refresh on kid mismatch
- Lightweight, well-maintained

**Implementation Notes**:
- Fetch JWKS from `{NEXT_PUBLIC_APP_URL}/api/auth/jwks`
- Cache JWKS globally, refetch on signature verification failure
- Extract `sub` claim as user_id

---

## Database Connection

### Options Evaluated

1. **SQLModel async with asyncpg**
   - Pros: Type-safe, FastAPI integration, async native
   - Cons: Requires careful session handling

2. **SQLAlchemy 2.0 async**
   - Pros: Mature, well-documented
   - Cons: More verbose than SQLModel

3. **Tortoise ORM**
   - Pros: Django-like, async native
   - Cons: Different ecosystem

### Decision

**SQLModel with asyncpg driver**

**Rationale**:
- SQLModel is built on SQLAlchemy 2.0 + Pydantic
- Native FastAPI integration via dependency injection
- Type-safe models that double as Pydantic schemas
- Async support via `sqlalchemy[asyncio]` + asyncpg

**Connection String Format**:
```
postgresql+asyncpg://user:pass@host/db
```

---

## Project Structure

### Decision

```text
backend/
├── app/
│   ├── __init__.py
│   ├── main.py              # FastAPI application entry
│   ├── config.py            # Settings via pydantic-settings
│   ├── database.py          # Async engine, session factory
│   ├── models/
│   │   ├── __init__.py
│   │   └── task.py          # SQLModel Task entity
│   ├── schemas/
│   │   ├── __init__.py
│   │   └── task.py          # Request/Response Pydantic models
│   ├── routes/
│   │   ├── __init__.py
│   │   ├── health.py        # Health check endpoint
│   │   └── tasks.py         # Task CRUD endpoints
│   └── dependencies/
│       ├── __init__.py
│       ├── auth.py          # JWT verification, get_current_user
│       └── database.py      # get_db dependency
├── tests/
│   ├── __init__.py
│   ├── conftest.py          # Fixtures
│   └── test_tasks.py        # Endpoint tests
├── requirements.txt
├── pyproject.toml           # Optional: for poetry/pip tools
└── CLAUDE.md                # Backend-specific guidelines
```

**Rationale**:
- Follows constitution's monorepo structure (`backend/`)
- Clear separation: models, schemas, routes, dependencies
- `app/` package allows relative imports
- Tests co-located with backend code

---

## Dependencies

### Final Requirements

```txt
fastapi>=0.109.0
uvicorn[standard]>=0.27.0
sqlmodel>=0.0.14
sqlalchemy[asyncio]>=2.0.25
asyncpg>=0.29.0
pyjwt[crypto]>=2.8.0
cryptography>=41.0.0
httpx>=0.26.0
python-dotenv>=1.0.0
pydantic-settings>=2.1.0
```

**Version Rationale**:
- FastAPI 0.109+: Latest stable with improved OpenAPI
- SQLModel 0.0.14+: Async session support
- PyJWT 2.8+: EdDSA algorithm support
- asyncpg: Fastest PostgreSQL async driver

---

## Error Handling Strategy

### Decision

Centralized exception handlers in `main.py`:

1. **JWTDecodeError** → 401 Unauthorized
2. **ValidationError** → 400 Bad Request (Pydantic)
3. **HTTPException** → Pass through FastAPI handler
4. **SQLAlchemyError** → 500 Internal Server Error (sanitized)
5. **Generic Exception** → 500 Internal Server Error (no details)

**Response Format**:
```json
{
  "message": "Human-readable error",
  "code": "ERROR_CODE",
  "details": {}
}
```

---

## CORS Configuration

### Decision

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", settings.FRONTEND_URL],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

**Rationale**:
- Frontend runs on localhost:3000 in development
- Credentials needed for JWT in Authorization header
- Permissive methods/headers for simplicity in hackathon

---

## Task Model Schema

### Decision (aligned with frontend)

```python
class Task(SQLModel, table=True):
    id: int | None = Field(default=None, primary_key=True)
    user_id: str = Field(index=True)  # From JWT 'sub' claim
    title: str = Field(max_length=200)
    description: str | None = Field(default=None, max_length=2000)
    status: str = Field(default="pending")  # 'pending' | 'completed'
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    completed_at: datetime | None = Field(default=None)
```

**Changes from Original Spec**:
- `status` field instead of `completed` boolean (matches frontend)
- `completed_at` timestamp for tracking completion time
- `description` max 2000 chars (frontend allows this)

**Rationale**: Aligns with frontend `TaskStatus = 'pending' | 'completed'` type and `completedAt` field.

---

## Research Summary

| Item | Decision | Rationale |
|------|----------|-----------|
| API Paths | `/api/tasks` (no user_id) | Matches frontend implementation |
| JWT Library | PyJWT + cryptography | EdDSA support, lightweight |
| ORM | SQLModel async | Type-safe, FastAPI native |
| DB Driver | asyncpg | Fastest async PostgreSQL driver |
| Task Status | String enum ('pending'/'completed') | Matches frontend type |

---

## Next Steps

1. Create `data-model.md` with SQLModel entity definitions
2. Create `contracts/api-endpoints.md` with OpenAPI-style contract
3. Create `quickstart.md` for setup instructions
4. Proceed to `/sp.tasks` for implementation tasks
