# Tasks: Cohere AI Todo Chatbot

**Input**: Design documents from `/specs/012-cohere-ai-chatbot/`
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, contracts/ ✅

**Tests**: Manual E2E testing only (no automated tests requested in spec)

**Organization**: Tasks grouped by user story for independent implementation and testing.

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1-US8)
- Paths use web app convention: `backend/app/`, `frontend/src/`

---

## Phase 1: Setup (Shared Infrastructure) ✅ COMPLETE

**Purpose**: Environment configuration and dependency installation

- [x] T001 Add COHERE_API_KEY field to Settings class in backend/app/config.py
- [x] T002 Add cohere>=5.0.0 to backend/requirements.txt
- [x] T003 [P] Create backend/app/ai/__init__.py module initialization file
- [x] T004 [P] Verify COHERE_API_KEY is set in backend/.env (user action - document in quickstart)

**Checkpoint**: Backend starts without import errors; settings.COHERE_API_KEY accessible ✅

---

## Phase 2: Foundational (Blocking Prerequisites) ✅ COMPLETE

**Purpose**: Database models and Cohere client that ALL user stories depend on

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

### Database Models

- [x] T005 [P] Create Conversation SQLModel in backend/app/models/conversation.py
- [x] T006 [P] Create Message SQLModel in backend/app/models/message.py
- [x] T007 Update backend/app/models/__init__.py to export Conversation and Message
- [x] T008 Import new models in backend/app/database.py for table creation on startup

### Cohere Client Setup

- [x] T009 Create Cohere client initialization in backend/app/ai/cohere_client.py
- [x] T010 Define SYSTEM_PROMPT constant in backend/app/ai/cohere_client.py
- [x] T011 Create get_cohere_client() function in backend/app/ai/cohere_client.py

### Tool Definitions (Required for ALL chat operations)

- [x] T012 Define add_task tool schema in backend/app/ai/tools.py
- [x] T013 Define list_tasks tool schema in backend/app/ai/tools.py
- [x] T014 Define complete_task tool schema in backend/app/ai/tools.py
- [x] T015 Define delete_task tool schema in backend/app/ai/tools.py
- [x] T016 Define update_task tool schema in backend/app/ai/tools.py
- [x] T017 Export TOOL_SCHEMAS list combining all 5 tools in backend/app/ai/tools.py

### Tool Executor Functions

- [x] T018 Implement add_task executor function in backend/app/ai/tools.py
- [x] T019 Implement list_tasks executor function in backend/app/ai/tools.py
- [x] T020 Implement complete_task executor function in backend/app/ai/tools.py
- [x] T021 Implement delete_task executor function in backend/app/ai/tools.py
- [x] T022 Implement update_task executor function in backend/app/ai/tools.py
- [x] T023 Create execute_tool dispatcher function in backend/app/ai/tools.py

### Chat Schemas & Endpoint Structure

- [x] T024 Create ChatRequest Pydantic model in backend/app/schemas/chat.py
- [x] T025 Create ChatResponse Pydantic model in backend/app/schemas/chat.py
- [x] T026 Create chat router skeleton in backend/app/routes/chat.py
- [x] T027 Register chat_router in backend/app/main.py

**Checkpoint**: Foundation ready - all models, schemas, tools defined; router registered ✅

---

## Phase 3: User Story 8 - Floating Chat Access (Priority: P1) 🎯 MVP Entry Point ✅ COMPLETE

**Goal**: Display floating chat icon for authenticated users; clicking opens chat panel

**Independent Test**: Login → see chat icon bottom-right → click → panel opens/closes

### Implementation for User Story 8

- [x] T028 [P] [US8] Create ChatMessage component in frontend/src/components/chat/ChatMessage.tsx
- [x] T029 [P] [US8] Create ChatPanel component skeleton in frontend/src/components/chat/ChatPanel.tsx
- [x] T030 [US8] Create ChatWidget with floating button in frontend/src/components/chat/ChatWidget.tsx
- [x] T031 [US8] Add auth-gated visibility to ChatWidget (show only when session active)
- [x] T032 [US8] Add ChatWidget to protected layout in frontend/src/app/(protected)/layout.tsx
- [x] T033 [US8] Implement panel open/close toggle in ChatWidget

**Checkpoint**: Logged-in users see floating chat icon; clicking toggles panel visibility ✅

---

## Phase 4: User Story 1 - Create Task via Chat (Priority: P1) 🎯 MVP Core ✅ COMPLETE

**Goal**: Users can create tasks by typing natural language in chat

**Independent Test**: Type "Add a task to buy groceries" → task created → confirmation shown

### Implementation for User Story 1

- [x] T034 [US1] Implement POST /{user_id}/chat endpoint logic in backend/app/routes/chat.py
- [x] T035 [US1] Add conversation creation/retrieval logic in chat endpoint
- [x] T036 [US1] Add user message storage in chat endpoint
- [x] T037 [US1] Implement Cohere API call with tools in chat endpoint
- [x] T038 [US1] Implement tool call detection and execution loop in chat endpoint
- [x] T039 [US1] Add assistant message storage in chat endpoint
- [x] T040 [US1] Add chatApi.send() function to frontend/src/lib/api.ts
- [x] T041 [US1] Implement sendMessage handler in ChatPanel component
- [x] T042 [US1] Add message display (user/assistant bubbles) to ChatPanel
- [x] T043 [US1] Add input field and send button to ChatPanel
- [x] T044 [US1] Add loading indicator during API call in ChatPanel

**Checkpoint**: Can create tasks via chat; messages display in panel; loading state works ✅

---

## Phase 5: User Story 2 - List Tasks via Chat (Priority: P1) ✅ COMPLETE

**Goal**: Users can ask chatbot to show their tasks

**Independent Test**: Type "Show my tasks" → all user's tasks listed in chat response

### Implementation for User Story 2

- [x] T045 [US2] Verify list_tasks tool returns formatted task list
- [x] T046 [US2] Test list_tasks with status filter ("pending", "completed", "all")
- [x] T047 [US2] Ensure empty task list returns friendly message via system prompt

**Checkpoint**: Can list tasks via chat with correct filtering ✅

---

## Phase 6: User Story 3 - Complete Task via Chat (Priority: P2) ✅ COMPLETE

**Goal**: Users can mark tasks as complete through chat

**Independent Test**: Have a task → type "Mark X as done" → task status changes to completed

### Implementation for User Story 3

- [x] T048 [US3] Verify complete_task tool updates task status to "completed"
- [x] T049 [US3] Verify complete_task sets completed_at timestamp
- [x] T050 [US3] Test task lookup by title (fuzzy match) in complete_task
- [x] T051 [US3] Test error handling for non-existent task in complete_task

**Checkpoint**: Can complete tasks via chat by name or ID ✅

---

## Phase 7: User Story 4 - Delete Task via Chat (Priority: P2) ✅ COMPLETE

**Goal**: Users can delete tasks through chat

**Independent Test**: Have a task → type "Delete X" → task removed from database

### Implementation for User Story 4

- [x] T052 [US4] Verify delete_task tool removes task from database
- [x] T053 [US4] Test task lookup by title in delete_task
- [x] T054 [US4] Test error handling for non-existent task in delete_task

**Checkpoint**: Can delete tasks via chat by name or ID ✅

---

## Phase 8: User Story 7 - Persistent Conversation (Priority: P2) ✅ COMPLETE

**Goal**: Chat history persists across page refreshes

**Independent Test**: Have conversation → refresh page → reopen chat → see previous messages

### Implementation for User Story 7

- [x] T055 [US7] Store conversation_id in localStorage after first message in ChatPanel
- [x] T056 [US7] Load conversation_id from localStorage on ChatPanel mount
- [x] T057 [US7] Add GET /{user_id}/conversations/{id}/messages endpoint in backend/app/routes/chat.py
- [x] T058 [US7] Add chatApi.getHistory() function to frontend/src/lib/api.ts
- [x] T059 [US7] Load message history on ChatPanel open when conversation_id exists
- [x] T060 [US7] Add auto-scroll to bottom on new messages in ChatPanel

**Checkpoint**: Conversation persists; reopening chat shows history ✅

---

## Phase 9: User Story 5 - Update Task via Chat (Priority: P3) ✅ COMPLETE

**Goal**: Users can update task details through chat

**Independent Test**: Have a task → type "Rename X to Y" → task title changes

### Implementation for User Story 5

- [x] T061 [US5] Verify update_task tool modifies task title
- [x] T062 [US5] Verify update_task tool modifies task description
- [x] T063 [US5] Test task lookup by title in update_task
- [x] T064 [US5] Test error handling for non-existent task in update_task

**Checkpoint**: Can update task title/description via chat ✅

---

## Phase 10: User Story 6 - View User Info via Chat (Priority: P3) ✅ COMPLETE

**Goal**: Users can ask chatbot about their account info

**Independent Test**: Type "Who am I?" → chatbot shows user's email

### Implementation for User Story 6

- [x] T065 [US6] Add user_email to context passed to Cohere in chat endpoint
- [x] T066 [US6] Update SYSTEM_PROMPT to mention user info capability
- [x] T067 [US6] Test "Who am I?" and "What's my email?" queries

**Checkpoint**: Chatbot responds with user's email when asked ✅

---

## Phase 11: Polish & Cross-Cutting Concerns ✅ COMPLETE

**Purpose**: Error handling, edge cases, final integration

### Error Handling

- [x] T068 Add try/except around Cohere API calls in backend/app/routes/chat.py
- [x] T069 Return user-friendly 500 error message on Cohere failure
- [x] T070 Add structured logging for chat operations in backend/app/routes/chat.py
- [x] T071 Add error display in ChatPanel for failed API calls

### Edge Cases

- [x] T072 Validate message is not empty/whitespace in chat endpoint
- [x] T073 Limit message length to 10,000 characters in ChatRequest schema
- [x] T074 Handle JWT expiry gracefully (redirect to login, preserve conversation_id)

### Final Validation

- [x] T075 Verify existing task list UI still works
- [x] T076 Verify existing task CRUD via UI still works
- [x] T077 Verify existing API endpoints (/api/tasks, /api/categories) unchanged
- [x] T078 Test mobile viewport responsiveness of chat panel

**Checkpoint**: All quality criteria met - error handling complete, edge cases covered, backward compatibility verified ✅

---

## Dependencies & Execution Order

### Phase Dependencies

```
Phase 1 (Setup) ✅
    ↓
Phase 2 (Foundational) ✅
    ↓
Phase 3 (US8: Chat Access) ✅
    ↓
Phase 4 (US1: Create Task) ✅
    ↓
Phase 5 (US2: List Tasks) ✅
    ↓
Phases 6-10 (US3-US7) ✅
    ↓
Phase 11 (Polish) ✅
```

### User Story Dependencies

| Story | Depends On | Can Parallelize With | Status |
|-------|------------|---------------------|--------|
| US8 (Chat Access) | Phase 2 only | None (entry point) | ✅ |
| US1 (Create Task) | US8 | US2 after T044 | ✅ |
| US2 (List Tasks) | US8 | US1, US3-US6 | ✅ |
| US3 (Complete Task) | US2 (for listing) | US4, US5 | ✅ |
| US4 (Delete Task) | US2 (for listing) | US3, US5 | ✅ |
| US5 (Update Task) | US2 (for listing) | US3, US4 | ✅ |
| US6 (User Info) | Phase 2 only | All others | ✅ |
| US7 (Persistence) | US1 | All others | ✅ |

---

## Task Summary

| Phase | Tasks | Status |
|-------|-------|--------|
| 1. Setup | T001-T004 (4) | ✅ Complete |
| 2. Foundational | T005-T027 (23) | ✅ Complete |
| 3. US8 Chat Access | T028-T033 (6) | ✅ Complete |
| 4. US1 Create Task | T034-T044 (11) | ✅ Complete |
| 5. US2 List Tasks | T045-T047 (3) | ✅ Complete |
| 6. US3 Complete Task | T048-T051 (4) | ✅ Complete |
| 7. US4 Delete Task | T052-T054 (3) | ✅ Complete |
| 8. US7 Persistence | T055-T060 (6) | ✅ Complete |
| 9. US5 Update Task | T061-T064 (4) | ✅ Complete |
| 10. US6 User Info | T065-T067 (3) | ✅ Complete |
| 11. Polish | T068-T078 (11) | ✅ Complete |
| **TOTAL** | **78 tasks** | **✅ ALL COMPLETE** |

### Tasks Per User Story

| User Story | Task Count | Priority | Status |
|------------|------------|----------|--------|
| US8 (Chat Access) | 6 | P1 | ✅ |
| US1 (Create Task) | 11 | P1 | ✅ |
| US2 (List Tasks) | 3 | P1 | ✅ |
| US3 (Complete Task) | 4 | P2 | ✅ |
| US4 (Delete Task) | 3 | P2 | ✅ |
| US7 (Persistence) | 6 | P2 | ✅ |
| US5 (Update Task) | 4 | P3 | ✅ |
| US6 (User Info) | 3 | P3 | ✅ |
| Setup/Foundation | 27 | - | ✅ |
| Polish | 11 | - | ✅ |

---

## Implementation Complete

**All 78 tasks are now complete.**

### Key Files Modified/Created:

**Backend:**
- `backend/app/config.py` - Added COHERE_API_KEY setting
- `backend/app/models/conversation.py` - Conversation SQLModel
- `backend/app/models/message.py` - Message SQLModel
- `backend/app/models/__init__.py` - Export new models
- `backend/app/database.py` - Import new models
- `backend/app/ai/__init__.py` - AI module exports
- `backend/app/ai/cohere_client.py` - Cohere client + system prompt
- `backend/app/ai/tools.py` - 5 tool schemas + executors
- `backend/app/schemas/chat.py` - Chat request/response schemas
- `backend/app/routes/chat.py` - Chat endpoint + history endpoint
- `backend/app/main.py` - Chat router registration

**Frontend:**
- `frontend/src/components/chat/ChatMessage.tsx` - Message bubble component
- `frontend/src/components/chat/ChatPanel.tsx` - Chat panel with full functionality
- `frontend/src/components/chat/ChatWidget.tsx` - Floating button + panel toggle
- `frontend/src/lib/api.ts` - Added chatApi helpers
- `frontend/src/app/(protected)/layout.tsx` - ChatWidget integration

### Verification Steps:
1. Start backend: `cd backend && uvicorn app.main:app --reload`
2. Start frontend: `cd frontend && pnpm dev`
3. Log in to the application
4. Click the chat icon (bottom-right)
5. Test: "Add a task to buy groceries"
6. Test: "Show my tasks"
7. Test: "Mark groceries as done"
8. Test: "Delete the groceries task"
9. Refresh page and verify conversation persists
