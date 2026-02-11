# Data Model: FastAPI Backend for Todo Web App

**Branch**: `006-fastapi-backend` | **Date**: 2026-01-26
**Phase**: 1 - Design | **Spec**: [spec.md](./spec.md)

## Overview

This document defines the backend data model using SQLModel. The schema is designed to align with the frontend TypeScript types while leveraging SQLModel's dual nature as both SQLAlchemy model and Pydantic schema.

---

## Database Entities

### Task

Primary entity representing a user's todo item.

```python
from datetime import datetime
from sqlmodel import Field, SQLModel
from typing import Optional


class Task(SQLModel, table=True):
    """
    Task entity - represents a user's todo item.

    Mapped to 'task' table in PostgreSQL.
    User isolation enforced via user_id foreign key to Better Auth users.
    """
    __tablename__ = "task"

    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: str = Field(index=True, min_length=1)
    title: str = Field(max_length=200, min_length=1)
    description: Optional[str] = Field(default=None, max_length=2000)
    status: str = Field(default="pending")  # 'pending' | 'completed'
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    completed_at: Optional[datetime] = Field(default=None)
```

**Field Definitions**:

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| `id` | int (auto) | PRIMARY KEY | Auto-increment, nullable before insert |
| `user_id` | str | INDEX, NOT NULL | References Better Auth user ID (from JWT `sub`) |
| `title` | str | NOT NULL, 1-200 chars | Required task title |
| `description` | str | NULLABLE, max 2000 chars | Optional task description |
| `status` | str | NOT NULL, default 'pending' | Enum: 'pending', 'completed' |
| `created_at` | datetime | NOT NULL, default NOW | Immutable creation timestamp |
| `updated_at` | datetime | NOT NULL, default NOW | Updated on every modification |
| `completed_at` | datetime | NULLABLE | Set when status → 'completed', cleared when → 'pending' |

**Indexes**:
- `ix_task_user_id` on `user_id` (query optimization for user-scoped queries)
- Primary key index on `id`

---

## Pydantic Schemas (Request/Response)

### TaskCreate (Request Body)

```python
from pydantic import BaseModel, Field
from typing import Optional


class TaskCreate(BaseModel):
    """Schema for creating a new task."""
    title: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = Field(default=None, max_length=2000)
```

**Validation Rules**:
- `title`: Required, 1-200 characters, whitespace-only rejected
- `description`: Optional, max 2000 characters

---

### TaskUpdate (Request Body)

```python
class TaskUpdate(BaseModel):
    """Schema for updating an existing task. All fields optional."""
    title: Optional[str] = Field(default=None, min_length=1, max_length=200)
    description: Optional[str] = Field(default=None, max_length=2000)
    status: Optional[str] = Field(default=None, pattern="^(pending|completed)$")
```

**Validation Rules**:
- All fields optional (partial update)
- `title`: If provided, 1-200 characters
- `status`: If provided, must be 'pending' or 'completed'

---

### TaskRead (Response Body)

```python
from datetime import datetime
from typing import Optional


class TaskRead(BaseModel):
    """Schema for task response."""
    id: int
    user_id: str
    title: str
    description: Optional[str]
    status: str
    created_at: datetime
    updated_at: datetime
    completed_at: Optional[datetime]

    class Config:
        from_attributes = True  # Enable ORM mode
```

**Notes**:
- `from_attributes = True` enables automatic conversion from SQLModel instance
- Timestamps returned as ISO 8601 strings in JSON

---

### TaskListResponse (Response Body)

```python
from typing import List


class TaskListResponse(BaseModel):
    """Schema for task list response with counts."""
    tasks: List[TaskRead]
    total: int
    pending: int
    completed: int
```

**Computed Fields**:
- `total`: Length of tasks array
- `pending`: Count where status == 'pending'
- `completed`: Count where status == 'completed'

---

## Entity Relationships

```
┌──────────────────────┐
│   Better Auth User   │  (managed by frontend)
│   ────────────────   │
│   id: string (UUID)  │
└──────────┬───────────┘
           │
           │ 1:N (user_id FK)
           │
┌──────────┴───────────┐
│        Task          │  (managed by backend)
│   ────────────────   │
│   id: int (PK)       │
│   user_id: string    │◀── References Better Auth user
│   title: string      │
│   description: str?  │
│   status: enum       │
│   created_at: dt     │
│   updated_at: dt     │
│   completed_at: dt?  │
└──────────────────────┘
```

**Notes**:
- No physical foreign key constraint to Better Auth users table
- User isolation enforced at application layer via JWT validation
- `user_id` is the `sub` claim from JWT token

---

## State Transitions

### Task Status

```
┌─────────┐                ┌───────────┐
│ pending │ ◀───toggle───▶ │ completed │
└─────────┘                └───────────┘
     │                           │
     │ created_at set            │ completed_at set
     │ completed_at = null       │ updated_at updated
     └───────────────────────────┘
```

**Transition Rules**:
1. New tasks created with `status = 'pending'`, `completed_at = null`
2. When `status → 'completed'`: Set `completed_at = now()`
3. When `status → 'pending'`: Set `completed_at = null`
4. All transitions update `updated_at = now()`

---

## Database Initialization

### SQLModel Table Creation

```python
from sqlmodel import SQLModel
from sqlalchemy.ext.asyncio import create_async_engine

async def init_db(database_url: str):
    """Initialize database and create tables."""
    engine = create_async_engine(database_url)
    async with engine.begin() as conn:
        await conn.run_sync(SQLModel.metadata.create_all)
```

**Note**: For production, use Alembic migrations. For hackathon MVP, `create_all` is acceptable.

---

## Validation Examples

### Valid TaskCreate

```json
{
  "title": "Buy groceries",
  "description": "Milk, eggs, bread"
}
```

### Invalid TaskCreate (Title Too Long)

```json
{
  "title": "A very long title that exceeds the 200 character limit..."
}
// Response: 400 Bad Request
// { "message": "title: ensure this value has at most 200 characters" }
```

### Valid TaskUpdate (Partial)

```json
{
  "status": "completed"
}
// Only updates status, leaves title/description unchanged
```

---

## Alignment with Frontend

| Backend (SQLModel) | Frontend (TypeScript) | Notes |
|--------------------|----------------------|-------|
| `id: int` | `id: string` | Frontend may stringify |
| `user_id: str` | `userId: string` | camelCase conversion |
| `title: str` | `title: string` | Direct mapping |
| `description: str?` | `description?: string` | Optional |
| `status: str` | `status: TaskStatus` | 'pending' \| 'completed' |
| `created_at: datetime` | `createdAt: string` | ISO 8601 |
| `updated_at: datetime` | `updatedAt: string` | ISO 8601 |
| `completed_at: datetime?` | `completedAt?: string` | ISO 8601, null when pending |

**JSON Serialization**: FastAPI automatically converts datetime to ISO 8601 strings.
