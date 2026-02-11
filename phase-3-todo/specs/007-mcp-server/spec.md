# Feature Specification: MCP Server for Todo Chatbot (Phase III)

**Feature Branch**: `007-mcp-server`
**Created**: 2026-02-09
**Status**: Draft
**Input**: User description: "Setup MCP Server using Official MCP SDK to create stateless MCP server in FastAPI with 5 registered tools"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Add Task via MCP Tool (Priority: P1)

An AI agent invokes the `add_task` MCP tool with a user_id and task details (title, optional description). The MCP server validates the input, creates the task in the database, and returns a structured JSON response confirming the creation with the new task's ID.

**Why this priority**: Task creation is the most fundamental tool operation. Without it, the chatbot cannot add tasks for users.

**Independent Test**: Can be fully tested by invoking `add_task` tool with valid parameters and verifying: (1) tool returns success JSON with task ID, (2) task exists in database with correct user_id.

**Acceptance Scenarios**:

1. **Given** valid user_id "user123" and title "Buy groceries", **When** add_task is invoked, **Then** return `{"success": true, "task": {"id": 1, "title": "Buy groceries", "status": "pending", ...}}`
2. **Given** valid user_id and title with description, **When** add_task is invoked, **Then** task is created with both title and description
3. **Given** empty title or missing user_id, **When** add_task is invoked, **Then** return `{"success": false, "error": "validation_error", "message": "Title is required"}`
4. **Given** title exceeding 200 characters, **When** add_task is invoked, **Then** return validation error with clear message

---

### User Story 2 - List Tasks via MCP Tool (Priority: P1)

An AI agent invokes the `list_tasks` MCP tool with a user_id to retrieve all tasks for that user. The tool returns a JSON array of tasks with optional filtering by status.

**Why this priority**: Listing tasks is essential for users to see their todos and for the agent to make decisions (e.g., "delete the first task").

**Independent Test**: Can be tested by creating tasks for a user, invoking list_tasks, and verifying all user's tasks are returned.

**Acceptance Scenarios**:

1. **Given** user_id "user123" with 3 tasks, **When** list_tasks is invoked, **Then** return `{"success": true, "tasks": [...], "count": 3}`
2. **Given** user_id with no tasks, **When** list_tasks is invoked, **Then** return `{"success": true, "tasks": [], "count": 0}`
3. **Given** user_id and status filter "completed", **When** list_tasks is invoked, **Then** return only completed tasks
4. **Given** user_id and status filter "pending", **When** list_tasks is invoked, **Then** return only pending tasks
5. **Given** missing user_id, **When** list_tasks is invoked, **Then** return validation error

---

### User Story 3 - Complete Task via MCP Tool (Priority: P1)

An AI agent invokes the `complete_task` MCP tool with user_id and task_id to mark a task as completed. The tool updates the task status and completed_at timestamp.

**Why this priority**: Task completion is a core user action and one of the most common chatbot commands.

**Independent Test**: Can be tested by creating a pending task, invoking complete_task, verifying task status is "completed" and completed_at is set.

**Acceptance Scenarios**:

1. **Given** user_id "user123" owns task_id 5 (pending), **When** complete_task is invoked, **Then** return `{"success": true, "task": {"id": 5, "status": "completed", "completed_at": "2026-02-09T..."}}`
2. **Given** task_id that doesn't exist, **When** complete_task is invoked, **Then** return `{"success": false, "error": "not_found", "message": "Task not found"}`
3. **Given** task_id belonging to different user, **When** complete_task is invoked, **Then** return `{"success": false, "error": "not_found", "message": "Task not found"}` (no user enumeration)
4. **Given** task_id that is already completed, **When** complete_task is invoked, **Then** return success (idempotent operation)
5. **Given** task_id is not an integer, **When** complete_task is invoked, **Then** return `{"success": false, "error": "validation_error", "message": "task_id must be an integer"}`

---

### User Story 4 - Delete Task via MCP Tool (Priority: P2)

An AI agent invokes the `delete_task` MCP tool with user_id and task_id to permanently remove a task. The tool verifies ownership and deletes the task.

**Why this priority**: Deletion is needed but less frequent than creation/completion operations.

**Independent Test**: Can be tested by creating a task, invoking delete_task, verifying task no longer exists in database.

**Acceptance Scenarios**:

1. **Given** user_id "user123" owns task_id 7, **When** delete_task is invoked, **Then** return `{"success": true, "message": "Task deleted successfully"}`
2. **Given** task_id that doesn't exist, **When** delete_task is invoked, **Then** return `{"success": false, "error": "not_found", "message": "Task not found"}`
3. **Given** task_id belonging to different user, **When** delete_task is invoked, **Then** return not_found error (security)
4. **Given** invalid task_id type, **When** delete_task is invoked, **Then** return validation error

---

### User Story 5 - Update Task via MCP Tool (Priority: P2)

An AI agent invokes the `update_task` MCP tool with user_id, task_id, and fields to update (title, description, status). The tool performs partial updates.

**Why this priority**: Updating tasks is useful but secondary to core operations.

**Independent Test**: Can be tested by creating a task, invoking update_task with new title, verifying title changed in database.

**Acceptance Scenarios**:

1. **Given** user_id "user123" owns task_id 4, **When** update_task is invoked with `{"title": "New title"}`, **Then** return updated task with new title
2. **Given** update with `{"status": "completed"}`, **When** update_task is invoked, **Then** task status changes and completed_at is set
3. **Given** update with `{"status": "pending"}` on completed task, **When** update_task is invoked, **Then** task status changes and completed_at is cleared
4. **Given** task_id not owned by user, **When** update_task is invoked, **Then** return not_found error
5. **Given** empty update (no fields), **When** update_task is invoked, **Then** return validation error "No fields to update"

---

### User Story 6 - MCP Server Initialization (Priority: P1)

The MCP server initializes with all 5 tools registered and ready to receive tool calls. The server is stateless and handles each request independently.

**Why this priority**: Without proper initialization, no tools can be invoked.

**Independent Test**: Can be tested by starting the server and verifying all tools are listed in tool discovery.

**Acceptance Scenarios**:

1. **Given** MCP server starts, **When** tool discovery is requested, **Then** all 5 tools (add_task, list_tasks, complete_task, delete_task, update_task) are listed
2. **Given** MCP server starts, **When** each tool is invoked, **Then** tool executes without initialization errors
3. **Given** concurrent tool calls, **When** multiple requests arrive, **Then** each is handled independently (stateless)

---

### User Story 7 - Error Handling and Graceful Degradation (Priority: P1)

When tools encounter errors (database failures, validation errors, unexpected exceptions), they return structured error responses without crashing the server.

**Why this priority**: Robust error handling is essential for production reliability.

**Independent Test**: Can be tested by providing invalid inputs and verifying structured error responses.

**Acceptance Scenarios**:

1. **Given** database connection fails, **When** any tool is invoked, **Then** return `{"success": false, "error": "database_error", "message": "Database operation failed"}`
2. **Given** unexpected exception occurs, **When** tool executes, **Then** error is logged and generic error response returned
3. **Given** tool receives malformed JSON, **When** tool parses input, **Then** return clear validation error

---

### Edge Cases

- What happens when user_id is empty string? Return validation error
- What happens when task_id is negative? Return validation error
- What happens when title contains only whitespace? Return validation error after trimming
- What happens during concurrent updates to same task? Last write wins with updated_at tracking
- What happens when database is unavailable? Return database_error with retry suggestion
- What happens when tool is called with extra unknown parameters? Ignore extra params, process known ones

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST use Official MCP SDK to create the MCP server
- **FR-002**: System MUST register 5 tools: add_task, list_tasks, complete_task, delete_task, update_task
- **FR-003**: System MUST operate statelessly - each tool call is independent
- **FR-004**: All tools MUST accept user_id parameter to enforce user isolation
- **FR-005**: All tools MUST interact with SQLModel database using existing Task model
- **FR-006**: All tools MUST return JSON responses with consistent structure: `{"success": bool, ...}`
- **FR-007**: Success responses MUST include relevant data (task object, task list, counts)
- **FR-008**: Error responses MUST include: `{"success": false, "error": "<type>", "message": "<details>"}`
- **FR-009**: add_task tool MUST accept: user_id (required), title (required), description (optional)
- **FR-010**: list_tasks tool MUST accept: user_id (required), status filter (optional: "all", "pending", "completed")
- **FR-011**: complete_task tool MUST accept: user_id (required), task_id (required, integer)
- **FR-012**: delete_task tool MUST accept: user_id (required), task_id (required, integer)
- **FR-013**: update_task tool MUST accept: user_id (required), task_id (required), title (optional), description (optional), status (optional)
- **FR-014**: System MUST validate all inputs before database operations
- **FR-015**: System MUST return not_found error for tasks belonging to other users (prevent enumeration)
- **FR-016**: System MUST handle database errors gracefully without exposing internals
- **FR-017**: System MUST support tool chaining (agent can call list_tasks then delete_task)
- **FR-018**: System MUST log all tool invocations for debugging

### Key Entities

- **MCP Server**: FastAPI-integrated server instance created with Official MCP SDK. Handles tool registration and invocation routing. Operates statelessly.
- **MCP Tool**: Individual function registered with the server. Each tool has a name, description, input schema, and handler function.
- **Tool Input**: Validated parameters passed to a tool. Always includes user_id. May include task_id, title, description, status depending on tool.
- **Tool Output**: Structured JSON response from tool execution. Contains success flag, data or error details.
- **Task**: Database entity (SQLModel) representing a user's todo item. Tools perform CRUD operations on tasks.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: All 5 MCP tools are registered and discoverable via tool listing
- **SC-002**: Each tool successfully executes its intended database operation
- **SC-003**: All tool responses follow the consistent JSON structure
- **SC-004**: Invalid inputs return clear, actionable validation errors
- **SC-005**: User isolation is enforced - tools cannot access other users' tasks
- **SC-006**: Tool execution completes within 500ms under normal database load
- **SC-007**: Database errors are handled gracefully without server crashes
- **SC-008**: Concurrent tool calls are handled independently (stateless)
- **SC-009**: Tool invocations are logged for debugging and auditing
- **SC-010**: Integration with AI agent works - agent can invoke tools via MCP client

## Assumptions

- Official MCP SDK is available and compatible with FastAPI
- Existing SQLModel Task model and database connection can be reused
- MCP server will be integrated into existing FastAPI backend (not separate service)
- User_id is provided by the calling agent (extracted from JWT in chat endpoint)
- MCP tools do not perform their own authentication - caller is trusted
- Database connection pool is already configured in existing backend
- Tool chaining is handled by the agent, not the MCP server

## Out of Scope

- JWT authentication within MCP tools (handled by chat endpoint)
- MCP client implementation (separate feature: AI Agent)
- Tool versioning
- Rate limiting on tool calls
- Batch operations (e.g., delete multiple tasks)
- Transaction management across multiple tool calls
- Tool call history/audit trail persistence
- WebSocket or streaming tool responses
- Custom tool schemas beyond the 5 core tools
- MCP server health endpoints (use existing /health)

## Dependencies

- **Official MCP SDK**: Core framework for MCP server (`pip install mcp`)
- **FastAPI Backend**: Existing backend to integrate MCP server into
- **SQLModel Task Model**: Existing database entity for task operations
- **Async Database Session**: Existing async session factory from backend
- **AI Agent (001-todo-ai-agent)**: Consumer of MCP tools via MCP client
