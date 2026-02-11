# Implementation Plan: Cohere AI Todo Chatbot (Phase III)

**Branch**: `012-cohere-ai-chatbot` | **Date**: 2026-02-09 | **Spec**: `specs/012-cohere-ai-chatbot/spec.md`
**Constitution**: `.specify/memory/constitution.md` v1.0.0

## Summary

Implement an AI-powered chatbot using Cohere (Command R+) that enables natural language task management. The chatbot integrates into the existing FastAPI backend and Next.js frontend, providing 5 tool operations (add, list, complete, delete, update tasks) with conversation persistence in PostgreSQL.

## Technical Context

**Language/Version**: Python 3.11 (backend), TypeScript/Next.js 16+ (frontend)
**Primary Dependencies**: FastAPI, SQLModel, cohere Python SDK, Next.js, Tailwind CSS, Lucide icons
**Storage**: Neon PostgreSQL (existing) + new `conversation` and `message` tables
**Testing**: Manual E2E testing; pytest available for unit tests
**Target Platform**: Web application (desktop + mobile responsive)
**Project Type**: Web application (monorepo: `/backend` + `/frontend`)
**Performance Goals**: Chat response < 5 seconds, floating icon visible < 1 second
**Constraints**: Stateless architecture, user isolation, Cohere-only (no OpenAI)

## Constitution Check

| Principle | Status | Implementation Note |
|-----------|--------|---------------------|
| I. Spec-Driven Development | ✅ PASS | Following spec → plan → tasks flow |
| II. Backward Compatibility | ✅ PASS | Adding new files only; no existing endpoint changes |
| III. Single Unified Backend | ✅ PASS | New router in existing FastAPI app |
| IV. Stateless Architecture | ✅ PASS | Conversations stored in PostgreSQL only |
| V. User Isolation & Security | ✅ PASS | Reusing `get_current_user` dependency |
| VI. Cohere AI Integration | ✅ PASS | Using `cohere` SDK with `command-r-plus` |
| VII. Environment & Secrets | ✅ PASS | `COHERE_API_KEY` via pydantic-settings |
| VIII. Graceful UX | ✅ PASS | Friendly confirmations in system prompt |

**All gates passed. No violations to justify.**

## Project Structure

### Documentation (this feature)

```text
specs/012-cohere-ai-chatbot/
├── spec.md              # Feature specification (complete)
├── plan.md              # This implementation plan
├── research.md          # Cohere API research (complete)
├── data-model.md        # Entity definitions (complete)
├── contracts/           # API contract definitions
│   └── chat-api.md      # Chat endpoint contract (complete)
├── quickstart.md        # Developer setup guide (complete)
├── checklists/
│   └── requirements.md  # Quality checklist (complete)
└── tasks.md             # Implementation tasks (/sp.tasks output)
```

### Source Code (repository root)

```text
backend/
├── app/
│   ├── config.py        # ADD: COHERE_API_KEY setting
│   ├── main.py          # ADD: chat_router registration
│   ├── models/
│   │   ├── task.py      # EXISTING (unchanged)
│   │   ├── category.py  # EXISTING (unchanged)
│   │   ├── conversation.py  # NEW: Conversation model
│   │   └── message.py       # NEW: Message model
│   ├── routes/
│   │   ├── tasks.py     # EXISTING (unchanged)
│   │   ├── categories.py# EXISTING (unchanged)
│   │   └── chat.py      # NEW: Chat endpoint
│   ├── schemas/
│   │   └── chat.py      # NEW: ChatRequest/ChatResponse
│   └── ai/              # NEW DIRECTORY
│       ├── __init__.py
│       ├── cohere_client.py  # Cohere initialization + system prompt
│       └── tools.py          # 5 tool definitions + executors

frontend/
├── src/
│   ├── components/
│   │   └── chat/        # NEW DIRECTORY
│   │       ├── ChatWidget.tsx    # Floating button + panel toggle
│   │       ├── ChatPanel.tsx     # Chat panel UI
│   │       └── ChatMessage.tsx   # Message bubble component
│   ├── lib/
│   │   └── api.ts       # ADD: chatApi helper
│   └── app/
│       └── (protected)/
│           └── layout.tsx  # ADD: ChatWidget integration
```

---

## Implementation Phases

### Phase 1: Environment & Configuration

**Tasks:**
1. Add `COHERE_API_KEY: str` to `backend/app/config.py` Settings class
2. Add validation to raise clear error if `COHERE_API_KEY` is missing
3. User must add `COHERE_API_KEY=<key>` to `.env` file

**Files Modified:**
- `backend/app/config.py`
- `backend/.env` (user action)

**Verification:** Backend starts without errors; `settings.COHERE_API_KEY` accessible

---

### Phase 2: Database Models

**Tasks:**
1. Create `backend/app/models/conversation.py` with Conversation SQLModel
2. Create `backend/app/models/message.py` with Message SQLModel
3. Update `backend/app/models/__init__.py` to export new models
4. Import models in `database.py` so tables are created on startup

**Files Created:**
- `backend/app/models/conversation.py`
- `backend/app/models/message.py`

**Files Modified:**
- `backend/app/models/__init__.py`
- `backend/app/database.py`

**Verification:** Start backend → tables `conversation` and `message` created in DB

---

### Phase 3: Cohere Client & Tool Definitions

**Tasks:**
1. Create `backend/app/ai/__init__.py`
2. Create `backend/app/ai/cohere_client.py` with Cohere initialization and system prompt
3. Create `backend/app/ai/tools.py` with 5 tool schemas and executor functions

**Files Created:**
- `backend/app/ai/__init__.py`
- `backend/app/ai/cohere_client.py`
- `backend/app/ai/tools.py`

**Verification:** Import tools module without errors; tool schemas valid

---

### Phase 4: Chat Endpoint

**Tasks:**
1. Create `backend/app/schemas/chat.py` with ChatRequest/ChatResponse
2. Create `backend/app/routes/chat.py` with POST /{user_id}/chat endpoint
3. Register router in `main.py`

**Files Created:**
- `backend/app/schemas/chat.py`
- `backend/app/routes/chat.py`

**Files Modified:**
- `backend/app/main.py`

**Verification:** Chat endpoint returns valid responses with tool execution

---

### Phase 5: Error Handling

**Tasks:**
1. Add try/except around Cohere API calls
2. Return user-friendly errors
3. Add structured logging

**Files Modified:**
- `backend/app/routes/chat.py`

---

### Phase 6: Frontend - Chat Components

**Tasks:**
1. Create ChatMessage.tsx component
2. Create ChatPanel.tsx component with message history
3. Create ChatWidget.tsx with floating button
4. Add chatApi to api.ts

**Files Created:**
- `frontend/src/components/chat/ChatMessage.tsx`
- `frontend/src/components/chat/ChatPanel.tsx`
- `frontend/src/components/chat/ChatWidget.tsx`

**Files Modified:**
- `frontend/src/lib/api.ts`

---

### Phase 7: Frontend Integration

**Tasks:**
1. Add ChatWidget to protected layout
2. Test auth-gated visibility

**Files Modified:**
- `frontend/src/app/(protected)/layout.tsx`

---

### Phase 8: End-to-End Testing

**Manual Test Cases:**
1. Create task via chat
2. List tasks via chat
3. Complete task via chat
4. Delete task via chat
5. Conversation persistence
6. User info query
7. Existing UI still works

---

## Critical Files Summary

### Backend (New)
- `backend/app/models/conversation.py`
- `backend/app/models/message.py`
- `backend/app/ai/cohere_client.py`
- `backend/app/ai/tools.py`
- `backend/app/schemas/chat.py`
- `backend/app/routes/chat.py`

### Backend (Modified)
- `backend/app/config.py`
- `backend/app/main.py`
- `backend/app/models/__init__.py`
- `backend/app/database.py`

### Frontend (New)
- `frontend/src/components/chat/ChatWidget.tsx`
- `frontend/src/components/chat/ChatPanel.tsx`
- `frontend/src/components/chat/ChatMessage.tsx`

### Frontend (Modified)
- `frontend/src/lib/api.ts`
- `frontend/src/app/(protected)/layout.tsx`

---

## Verification Steps

1. **Backend Health**: `GET /health` returns 200
2. **Existing API**: `GET /api/tasks` still works
3. **Chat Endpoint**: `POST /api/{user_id}/chat` returns valid response
4. **Tool Execution**: Tasks created via chat appear in DB
5. **Frontend**: Chat icon visible when logged in
6. **E2E Flow**: Complete conversation works

---

## Next Steps

After plan approval:
1. Run `/sp.tasks` to generate detailed implementation tasks
2. Execute tasks in order via Claude Code
3. Validate each phase before proceeding
4. Final E2E testing
