# Feature Specification: Todo AI Agent (Phase III)

**Feature Branch**: `001-todo-ai-agent`
**Created**: 2026-02-09
**Status**: Draft
**Input**: User description: "Create Main AI Agent for Todo Chatbot using OpenAI Agents SDK to process natural language and invoke MCP tools"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Natural Language Task Creation (Priority: P1)

A logged-in user opens the chat interface and types a natural language request like "Add a task to buy groceries". The AI agent interprets the intent, invokes the appropriate MCP tool (add_task), and confirms the action with a friendly response like "Task added: Buy groceries!"

**Why this priority**: Task creation is the most common user interaction and validates the core agent-tool integration. Without this, the chatbot has no value.

**Independent Test**: Can be fully tested by sending a chat message requesting task creation and verifying: (1) agent responds with confirmation, (2) task appears in task list via GET /api/tasks.

**Acceptance Scenarios**:

1. **Given** authenticated user with valid JWT, **When** user sends "Add a task to call mom", **Then** agent invokes add_task tool and responds with confirmation "Task added: Call mom!"
2. **Given** authenticated user, **When** user sends "Create task: Review project proposal", **Then** agent extracts title "Review project proposal" and creates task
3. **Given** authenticated user, **When** user sends "I need to remember to pay bills", **Then** agent understands implicit create intent and adds task "Pay bills"
4. **Given** authenticated user, **When** user sends empty or nonsensical input, **Then** agent responds helpfully asking for clarification

---

### User Story 2 - Natural Language Task Listing (Priority: P1)

A user asks to see their tasks using natural language like "Show me my tasks" or "What do I need to do?". The agent invokes list_tasks and presents the results in a human-readable format.

**Why this priority**: Viewing tasks is essential for users to interact meaningfully with their todo list via chat.

**Independent Test**: Can be tested by creating tasks first, then asking the agent to list them and verifying the response includes all user tasks.

**Acceptance Scenarios**:

1. **Given** user with 3 pending tasks, **When** user asks "Show my tasks", **Then** agent lists all 3 tasks in readable format
2. **Given** user with tasks, **When** user asks "What tasks are completed?", **Then** agent filters and shows only completed tasks
3. **Given** user with no tasks, **When** user asks "List my tasks", **Then** agent responds "You have no tasks yet. Would you like to create one?"
4. **Given** user asks "How many tasks do I have?", **Then** agent provides count summary (e.g., "You have 5 tasks: 3 pending, 2 completed")

---

### User Story 3 - Natural Language Task Completion (Priority: P1)

A user marks a task as complete using natural language like "Complete task 1" or "Mark 'buy groceries' as done". The agent invokes complete_task and confirms the status change.

**Why this priority**: Task completion is a core workflow action users perform frequently.

**Independent Test**: Can be tested by creating a pending task, asking agent to complete it, verifying task status changes to completed.

**Acceptance Scenarios**:

1. **Given** user with task ID 5 titled "Buy groceries", **When** user says "Complete task 5", **Then** agent marks task complete and confirms
2. **Given** user with task titled "Call dentist", **When** user says "Mark 'call dentist' as done", **Then** agent finds task by title and completes it
3. **Given** user requests to complete non-existent task, **When** user says "Complete task 999", **Then** agent responds "I couldn't find that task"
4. **Given** user says "I finished buying groceries", **When** task "buy groceries" exists, **Then** agent infers completion intent and marks it done

---

### User Story 4 - Natural Language Task Deletion (Priority: P2)

A user deletes a task using natural language like "Delete task 3" or "Remove the groceries task". The agent invokes delete_task and confirms removal.

**Why this priority**: Task deletion is needed but less frequently used than creation/completion.

**Independent Test**: Can be tested by creating a task, asking agent to delete it, verifying task no longer appears in list.

**Acceptance Scenarios**:

1. **Given** user with task ID 7, **When** user says "Delete task 7", **Then** agent deletes task and confirms "Task deleted!"
2. **Given** user with task "Old reminder", **When** user says "Remove 'old reminder'", **Then** agent finds and deletes by title match
3. **Given** user requests to delete non-existent task, **When** user says "Delete task 999", **Then** agent responds "I couldn't find that task"

---

### User Story 5 - Natural Language Task Update (Priority: P2)

A user updates a task's title or description using natural language like "Rename task 2 to 'Call doctor'" or "Update task 3 description to include meeting notes". The agent invokes update_task.

**Why this priority**: Updating tasks is useful but secondary to core CRUD operations.

**Independent Test**: Can be tested by creating a task, asking agent to update it, verifying changes persist.

**Acceptance Scenarios**:

1. **Given** user with task ID 4, **When** user says "Rename task 4 to 'Updated title'", **Then** agent updates title and confirms
2. **Given** user with task ID 4, **When** user says "Change task 4 description to 'New description'", **Then** agent updates description
3. **Given** user says "I need to change 'buy milk' to 'buy almond milk'", **Then** agent finds task by title and updates it

---

### User Story 6 - Multi-Turn Tool Chaining (Priority: P2)

A user issues a command that requires multiple tool invocations, like "Delete the first task" which requires listing tasks first, then deleting. The agent chains tools appropriately.

**Why this priority**: Multi-turn interactions enable more sophisticated natural language commands.

**Independent Test**: Can be tested by asking agent to "delete my oldest task" and verifying it lists, identifies, and deletes correctly.

**Acceptance Scenarios**:

1. **Given** user with multiple tasks, **When** user says "Delete my first task", **Then** agent lists tasks, identifies first, and deletes it
2. **Given** user says "Complete all my pending tasks", **Then** agent lists pending tasks and completes each one
3. **Given** user says "How many tasks did I complete today?", **Then** agent lists completed tasks and filters by date

---

### User Story 7 - User Context Awareness (Priority: P2)

A user asks about their identity, and the agent responds with information from the JWT (e.g., email). The agent maintains user context throughout the conversation.

**Why this priority**: Personalization improves user experience but is not core functionality.

**Independent Test**: Can be tested by asking "Who am I?" and verifying agent responds with user email from JWT.

**Acceptance Scenarios**:

1. **Given** authenticated user with email "user@example.com", **When** user asks "Who am I?", **Then** agent responds "You are logged in as user@example.com"
2. **Given** authenticated user, **When** user asks "What's my email?", **Then** agent provides the email from JWT claims

---

### User Story 8 - Error Handling and Graceful Degradation (Priority: P1)

When the agent encounters errors (invalid input, tool failures, API errors), it responds gracefully with helpful messages rather than crashing or exposing internal errors.

**Why this priority**: Robust error handling is essential for production-quality user experience.

**Independent Test**: Can be tested by providing invalid inputs and verifying agent responds helpfully.

**Acceptance Scenarios**:

1. **Given** user sends "Complete task abc" (non-integer ID), **When** agent processes request, **Then** agent responds "Please provide a valid task number"
2. **Given** MCP tool call fails, **When** agent processes request, **Then** agent responds "I encountered an issue. Please try again."
3. **Given** user sends very long message (>1000 chars), **When** agent processes request, **Then** agent either truncates or asks user to be more concise

---

### Edge Cases

- What happens when user sends ambiguous commands (e.g., "task")? Agent asks for clarification
- What happens when multiple tasks match a title search? Agent asks user to specify by ID
- What happens when agent cannot determine intent? Agent asks clarifying question
- What happens when JWT is expired during chat session? Agent returns authentication error
- What happens when user sends commands in non-English? Agent attempts to understand or asks for English input
- What happens during concurrent chat requests? Each request is stateless and independent

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST use OpenAI Agents SDK (pip install openai-agents) for agent logic
- **FR-002**: System MUST define agent named "TodoAssistant" with configurable instructions
- **FR-003**: System MUST integrate all 5 MCP tools: add_task, list_tasks, complete_task, delete_task, update_task
- **FR-004**: System MUST run agent per request (stateless) without maintaining internal conversation state
- **FR-005**: System MUST validate tool inputs before invocation (e.g., task_id must be integer)
- **FR-006**: System MUST extract user identity from JWT and make it available to agent context
- **FR-007**: System MUST pass OpenAI API key from environment variable OPENAI_API_KEY
- **FR-008**: System MUST build message history from chat endpoint request for multi-turn context
- **FR-009**: System MUST confirm all actions with user-friendly messages (e.g., "Task added!")
- **FR-010**: System MUST handle tool execution errors gracefully with helpful error messages
- **FR-011**: System MUST prevent unauthorized actions (agent can only act on authenticated user's tasks)
- **FR-012**: System MUST limit agent response length to reasonable bounds (prevent runaway responses)
- **FR-013**: System MUST detect intent for CRUD operations: create, list, update, complete, delete
- **FR-014**: System MUST support tool chaining for commands requiring multiple operations
- **FR-015**: System MUST provide user info (email) when asked by user

### Key Entities

- **TodoAssistant Agent**: The AI agent instance configured with instructions and MCP tools. Interprets natural language, selects appropriate tools, and generates responses. Stateless per request.
- **MCP Tool**: Function interface that the agent can invoke. Each tool maps to a backend API operation (add, list, complete, delete, update). Tools receive validated parameters and return structured results.
- **Chat Message**: User input text processed by the agent. Contains natural language command or query.
- **Agent Response**: AI-generated text response to user, including action confirmations and error messages.
- **User Context**: JWT-derived user information (user_id, email) passed to agent for personalization and authorization.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Agent correctly identifies user intent for CRUD operations in 90%+ of clear commands
- **SC-002**: Agent successfully invokes appropriate MCP tool for recognized intents
- **SC-003**: All tool invocations respect user isolation (agent cannot access other users' tasks)
- **SC-004**: Agent responds to user messages within 5 seconds under normal conditions
- **SC-005**: Agent handles invalid inputs gracefully without exposing internal errors
- **SC-006**: Agent confirms successful actions with clear, friendly messages
- **SC-007**: Agent provides helpful clarification when intent is ambiguous
- **SC-008**: Multi-turn tool chaining works for commands like "delete the first task"
- **SC-009**: User can retrieve their identity info (email) by asking the agent
- **SC-010**: Agent operates statelessly - each request is independent

## Assumptions

- OpenAI Agents SDK is available via `pip install openai-agents` with stable API
- MCP tools are already implemented and accessible via MCP client (defined in separate spec)
- Backend chat endpoint exists or will be created to integrate agent
- OpenAI API key is provisioned and available in environment as OPENAI_API_KEY
- JWT tokens from Better Auth contain user email in claims
- Agent instructions can be configured at initialization time
- OpenAI API provides adequate rate limits for expected usage
- English language input is the primary use case

## Out of Scope

- Frontend chat UI implementation (separate frontend feature)
- MCP server/tool implementation (separate spec: mcp-tools)
- Voice input/output
- Multiple language support beyond English
- Conversation persistence across sessions
- Agent training or fine-tuning
- Rate limiting on chat endpoint
- Real-time streaming responses (future enhancement)
- Complex NLP entity extraction beyond basic intent recognition
- Integration with external calendars or reminders
- Task prioritization or scheduling recommendations
- Custom agent personas or themes

## Dependencies

- **OpenAI Agents SDK**: Core agent framework (`pip install openai-agents`)
- **MCP Tools**: Backend MCP tool implementations (add_task, list_tasks, complete_task, delete_task, update_task)
- **FastAPI Backend**: Existing backend with JWT authentication and task CRUD endpoints
- **OpenAI API**: External LLM service for agent reasoning
- **Better Auth JWT**: User authentication and identity claims
