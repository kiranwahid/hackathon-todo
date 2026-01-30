# Backend Development Guidelines

This document provides guidelines for developing and maintaining the FastAPI backend for the Todo Web App.

## Project Structure

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py              # FastAPI app instance, middleware, exception handlers
│   ├── config.py            # pydantic-settings configuration
│   ├── database.py          # Async database engine and session factory
│   ├── models/
│   │   ├── __init__.py
│   │   └── task.py          # Task SQLModel entity
│   ├── schemas/
│   │   ├── __init__.py
│   │   └── task.py          # Pydantic request/response schemas
│   ├── routes/
│   │   ├── __init__.py
│   │   ├── health.py        # Health check endpoint
│   │   └── tasks.py         # Task CRUD endpoints
│   └── dependencies/
│       ├── __init__.py
│       ├── auth.py          # JWT verification with JWKS
│       └── database.py      # get_db dependency re-export
├── requirements.txt
├── .env                     # Environment variables (not in git)
├── .env.example             # Template for environment variables
└── .gitignore
```

## Technology Stack

- **Framework**: FastAPI 0.100+
- **ORM**: SQLModel (SQLAlchemy 2.0 + Pydantic v2)
- **Database**: PostgreSQL with asyncpg driver
- **Authentication**: JWT verification via Better Auth JWKS
- **HTTP Client**: httpx for async requests
- **Server**: Uvicorn ASGI

## Development Workflow

### Starting the Server

```bash
cd backend
# Activate virtual environment
python -m venv venv
.\venv\Scripts\activate  # Windows
source venv/bin/activate # Linux/Mac

# Install dependencies
pip install -r requirements.txt

# Run server
uvicorn app.main:app --reload --port 8000
```

### Environment Variables

Required in `.env`:
```
DATABASE_URL=postgresql+asyncpg://user:pass@localhost:5432/todo_db
NEXT_PUBLIC_APP_URL=http://localhost:3000
FRONTEND_URL=http://localhost:3000
```

## Code Standards

### API Design

1. **All routes under /api/ prefix** - Maintains clean separation from frontend routes
2. **Use response_model on all endpoints** - Enables OpenAPI documentation and type validation
3. **HTTP status codes**:
   - 200: Success (GET, PATCH, DELETE)
   - 201: Created (POST)
   - 400: Validation error
   - 401: Authentication failed
   - 404: Resource not found
   - 500: Server error

### Authentication

1. **User isolation is mandatory** - ALL queries MUST filter by `user_id`
2. **Return 404 for unauthorized access** - Prevents user enumeration attacks
3. **JWT claims**: User ID is in the `sub` claim

### Database Operations

1. **Use async/await** for all database operations
2. **Use `select()` from sqlmodel** for queries
3. **Use `Depends(get_db)`** for session injection
4. **Session lifecycle** is handled by the dependency (commit/rollback/close)

### Error Handling

1. **HTTPException** for expected errors (401, 404)
2. **Global handlers** for unexpected errors (JWT, SQLAlchemy)
3. **Never expose internal errors** to clients - log details, return sanitized messages

### Type Hints

1. **Required on all functions** - parameters and return types
2. **Use Optional[]** for nullable fields
3. **Use Literal[]** for string enums

## API Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | /health | Health check | No |
| GET | /api/tasks | List user's tasks | Yes |
| POST | /api/tasks | Create task | Yes |
| GET | /api/tasks/{id} | Get single task | Yes |
| PATCH | /api/tasks/{id} | Update task | Yes |
| DELETE | /api/tasks/{id} | Delete task | Yes |

### Query Parameters (GET /api/tasks)

- `status`: all | pending | completed (default: all)
- `sort`: createdAt | title | updatedAt (default: createdAt)
- `order`: asc | desc (default: desc)

### Status Transition Logic (PATCH)

When updating task status:
- `pending` -> `completed`: Set `completed_at = now()`
- `completed` -> `pending`: Set `completed_at = None`
- Always update `updated_at = now()`

## Testing

### Manual Testing (curl)

```bash
# Health check
curl http://localhost:8000/health

# List tasks (requires JWT)
curl -H "Authorization: Bearer <token>" http://localhost:8000/api/tasks

# Create task
curl -X POST http://localhost:8000/api/tasks \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"title": "Test task"}'

# Update task
curl -X PATCH http://localhost:8000/api/tasks/1 \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"status": "completed"}'

# Delete task
curl -X DELETE http://localhost:8000/api/tasks/1 \
  -H "Authorization: Bearer <token>"
```

### Swagger UI

Access interactive API documentation at: http://localhost:8000/docs

## Security Considerations

1. **CORS configured for frontend origin only**
2. **JWT verification via JWKS** - keys fetched from Better Auth
3. **User isolation enforced at query level**
4. **Database errors sanitized** - details logged, not exposed
5. **No secrets in code** - all configuration via environment variables

## Related Documentation

- Spec: `/specs/006-fastapi-backend/spec.md`
- API Contracts: `/specs/006-fastapi-backend/contracts/api-endpoints.md`
- Data Model: `/specs/006-fastapi-backend/data-model.md`
- Tasks: `/specs/006-fastapi-backend/tasks.md`
