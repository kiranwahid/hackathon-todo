# Quickstart: FastAPI Backend for Todo Web App

**Branch**: `006-fastapi-backend` | **Date**: 2026-01-26
**Phase**: 1 - Design | **Spec**: [spec.md](./spec.md)

## Prerequisites

- Python 3.11+ installed
- PostgreSQL database (Neon recommended)
- Frontend running with Better Auth configured
- Environment variables configured

---

## 1. Environment Setup

### Create `.env` file in `backend/` folder:

```env
# Database
DATABASE_URL=postgresql+asyncpg://user:password@host/database

# Frontend URL (for JWKS endpoint)
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Optional: CORS origin override
FRONTEND_URL=http://localhost:3000
```

**Neon Connection String Format**:
```
postgresql+asyncpg://username:password@ep-xxxx-xxxx.us-east-2.aws.neon.tech/neondb?sslmode=require
```

---

## 2. Install Dependencies

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate

# macOS/Linux
source venv/bin/activate

pip install -r requirements.txt
```

---

## 3. Verify Database Connection

```bash
python -c "from app.database import test_connection; import asyncio; asyncio.run(test_connection())"
```

Expected output: `Database connection successful`

---

## 4. Initialize Database Tables

```bash
python -c "from app.database import init_db; import asyncio; asyncio.run(init_db())"
```

This creates the `task` table if it doesn't exist.

---

## 5. Start Development Server

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Expected output:
```
INFO:     Uvicorn running on http://0.0.0.0:8000 (Press CTRL+C to quit)
INFO:     Started reloader process
INFO:     Started server process
INFO:     Application startup complete.
```

---

## 6. Verify Installation

### Health Check

```bash
curl http://localhost:8000/health
```

Expected: `{"status":"ok","timestamp":"..."}`

### OpenAPI Docs

Open in browser: `http://localhost:8000/docs`

You should see Swagger UI with all endpoints and a "lock" icon indicating authentication.

---

## 7. Test with Frontend JWT

1. Start the frontend: `cd frontend && npm run dev`
2. Sign in or sign up to get a JWT token
3. Open browser DevTools → Network tab
4. Make any request and copy the `Authorization: Bearer <token>` header
5. Test with curl:

```bash
curl -H "Authorization: Bearer <your-token>" http://localhost:8000/api/tasks
```

Expected: `{"tasks":[],"total":0,"pending":0,"completed":0}`

---

## Troubleshooting

### JWKS Fetch Fails (503 Error)

**Symptom**: `Service unavailable: Cannot fetch JWKS`

**Cause**: Frontend not running or JWKS endpoint unreachable

**Fix**:
1. Ensure frontend is running on port 3000
2. Verify `NEXT_PUBLIC_APP_URL` in `.env`
3. Test JWKS endpoint: `curl http://localhost:3000/api/auth/jwks`

---

### JWT Verification Fails (401 Error)

**Symptom**: `Invalid token` error

**Cause**: Token expired, wrong algorithm, or wrong key

**Fixes**:
1. Get a fresh token by signing out and back in
2. Verify Better Auth uses EdDSA (Ed25519) algorithm
3. Check JWKS contains the expected key

---

### Database Connection Fails

**Symptom**: `connection refused` or `authentication failed`

**Cause**: Wrong DATABASE_URL or network issue

**Fixes**:
1. Verify DATABASE_URL format includes `+asyncpg`
2. Check Neon dashboard for correct connection string
3. Ensure `?sslmode=require` for Neon

---

### CORS Errors in Browser

**Symptom**: `Access-Control-Allow-Origin` errors

**Cause**: Frontend origin not in CORS config

**Fix**: Ensure `FRONTEND_URL` matches frontend origin exactly (including port)

---

## Project Structure Reference

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py              # FastAPI app, middleware, routers
│   ├── config.py            # Pydantic settings
│   ├── database.py          # Async engine, session
│   ├── models/
│   │   └── task.py          # SQLModel Task
│   ├── schemas/
│   │   └── task.py          # Pydantic request/response
│   ├── routes/
│   │   ├── health.py        # /health
│   │   └── tasks.py         # /api/tasks
│   └── dependencies/
│       ├── auth.py          # JWT verification
│       └── database.py      # get_db
├── tests/
│   └── ...
├── requirements.txt
├── .env                     # Not committed
└── CLAUDE.md
```

---

## Next Steps

After verifying setup:

1. Run `/sp.tasks` to generate implementation tasks
2. Execute tasks in order to build the backend
3. Use integration-tester agent to verify end-to-end flow
