# Feature Specification: OpenAI Agents SDK Integration (Phase III)

**Feature Branch**: `008-openai-agents-integration`
**Created**: 2026-02-09
**Status**: Draft
**Input**: User description: "Integrate OpenAI Agents SDK with chat endpoint, MCP tools, and conversation context"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Chat Endpoint Processes Natural Language (Priority: P1)

A user sends a natural language message to the chat endpoint `/api/{user_id}/chat`. The endpoint loads conversation history, builds the message context, runs the OpenAI agent with registered MCP tools, and returns a friendly response.

**Why this priority**: This is the core integration point that enables the AI chatbot functionality. Without it, the chatbot cannot respond to users.

**Independent Test**: Can be fully tested by sending a POST request to the chat endpoint with a message and verifying a relevant response is returned.

**Acceptance Scenarios**:

1. **Given** authenticated user "user123", **When** POST to `/api/user123/chat` with `{"message": "Add a task to buy milk"}`, **Then** agent processes request and returns confirmation response
2. **Given** valid conversation_id in request, **When** chat endpoint is called, **Then** previous messages are loaded and included in agent context
3. **Given** new conversation (no conversation_id), **When** chat endpoint is called, **Then** new conversation is created and ID returned
4. **Given** user asks about their tasks, **When** agent processes request, **Then** agent invokes list_tasks MCP tool and formats response

---

### User Story 2 - Agent Invokes MCP Tools (Priority: P1)

When the agent determines a tool should be used (e.g., user says "show my tasks"), it invokes the appropriate MCP tool, receives the result, and incorporates it into the response.

**Why this priority**: Tool invocation is what makes the chatbot functional - without it, the agent can only chat, not act.

**Independent Test**: Can be tested by asking agent to perform an action and verifying the corresponding tool was invoked.

**Acceptance Scenarios**:

1. **Given** user says "Add task: Call dentist", **When** agent processes, **Then** add_task tool is invoked with title "Call dentist"
2. **Given** user says "Show my tasks", **When** agent processes, **Then** list_tasks tool is invoked and results formatted in response
3. **Given** user says "Complete task 5", **When** agent processes, **Then** complete_task tool is invoked with task_id=5
4. **Given** user says "Delete task 3", **When** agent processes, **Then** delete_task tool is invoked with task_id=3
5. **Given** tool returns error, **When** agent processes result, **Then** agent responds with user-friendly error message

---

### User Story 3 - Agent Uses Conversation Context (Priority: P1)

The agent receives the full conversation history as context, allowing it to understand follow-up questions and references to previous messages.

**Why this priority**: Context awareness enables natural multi-turn conversations.

**Independent Test**: Can be tested by having a conversation where the second message references the first.

**Acceptance Scenarios**:

1. **Given** previous message "Add task: Buy groceries", **When** user says "Actually, make that buy organic groceries", **Then** agent understands reference and updates appropriately
2. **Given** conversation history with 5 messages, **When** agent processes new message, **Then** all 5 previous messages are included in context
3. **Given** agent completed a task in previous turn, **When** user asks "What did you just do?", **Then** agent can reference previous action

---

### User Story 4 - Agent Provides Friendly Confirmations (Priority: P1)

After executing actions via tools, the agent provides natural, friendly confirmation messages that clearly communicate what was done.

**Why this priority**: User experience depends on clear, friendly feedback.

**Independent Test**: Can be tested by performing actions and checking response tone and content.

**Acceptance Scenarios**:

1. **Given** add_task tool succeeds, **When** agent formats response, **Then** response includes friendly confirmation like "Done! I've added 'Buy groceries' to your tasks."
2. **Given** list_tasks returns 3 tasks, **When** agent formats response, **Then** tasks are listed in readable format with status indicators
3. **Given** complete_task succeeds, **When** agent formats response, **Then** response confirms completion like "Great job! 'Call dentist' is now marked as complete."
4. **Given** tool fails with error, **When** agent formats response, **Then** response is apologetic and helpful like "I couldn't find that task. Would you like me to show your current tasks?"

---

### User Story 5 - System Prompt Configuration (Priority: P2)

The agent is initialized with a system prompt that defines its personality and capabilities. The system prompt includes user context (email) extracted from JWT.

**Why this priority**: System prompt shapes agent behavior but can be refined after core functionality works.

**Independent Test**: Can be tested by asking agent about its capabilities or identity.

**Acceptance Scenarios**:

1. **Given** agent initialized with system prompt, **When** user asks "What can you do?", **Then** agent explains its task management capabilities
2. **Given** user email "john@example.com" from JWT, **When** system prompt is built, **Then** prompt includes "The user's email is john@example.com"
3. **Given** user asks "Who am I?", **When** agent processes, **Then** agent responds with user's email

---

### User Story 6 - Tool Chaining for Complex Commands (Priority: P2)

When a user issues a command requiring multiple tool calls (e.g., "Delete my oldest task"), the agent chains tools appropriately.

**Why this priority**: Tool chaining enables sophisticated commands but is secondary to basic operations.

**Independent Test**: Can be tested by issuing commands that require multiple tool calls.

**Acceptance Scenarios**:

1. **Given** user says "Delete my first task", **When** agent processes, **Then** agent calls list_tasks first, then delete_task with correct ID
2. **Given** user says "Complete all my pending tasks", **When** agent processes, **Then** agent lists tasks, then completes each pending one
3. **Given** user says "How many tasks do I have left?", **When** agent processes, **Then** agent lists tasks and counts pending ones

---

### Edge Cases

- What happens when OpenAI API is unavailable? Return service unavailable error with retry message
- What happens when conversation history is very long? Truncate older messages to fit context window
- What happens when tool execution times out? Return timeout error with suggestion to retry
- What happens when user_id in path doesn't match JWT? Return 403 Forbidden
- What happens when message is empty? Return validation error
- What happens when agent produces very long response? Truncate to reasonable length

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST expose POST endpoint at `/api/{user_id}/chat`
- **FR-002**: System MUST verify JWT token and match user_id in path with token subject
- **FR-003**: System MUST accept JSON body with: message (required), conversation_id (optional)
- **FR-004**: System MUST load conversation history from database when conversation_id provided
- **FR-005**: System MUST create new conversation if no conversation_id provided
- **FR-006**: System MUST build messages array: system prompt + conversation history + user message
- **FR-007**: System MUST initialize OpenAI agent with MCP tools (add_task, list_tasks, complete_task, delete_task, update_task)
- **FR-008**: System MUST run agent with built messages and capture tool call decisions
- **FR-009**: System MUST execute tool calls via MCP client and feed results back to agent
- **FR-010**: System MUST capture agent's final response text
- **FR-011**: System MUST save user message and assistant response to conversation
- **FR-012**: System MUST return JSON response: `{"response": "...", "conversation_id": "..."}`
- **FR-013**: System MUST include user context (email) in system prompt
- **FR-014**: System MUST handle tool execution errors and provide user-friendly messages
- **FR-015**: System MUST use OPENAI_API_KEY from environment variable
- **FR-016**: System MUST log agent interactions for debugging

### Key Entities

- **Chat Endpoint**: FastAPI POST endpoint that orchestrates the agent interaction flow. Handles authentication, context building, agent execution, and response formatting.
- **OpenAI Agent**: Agent instance configured with system prompt and MCP tools. Interprets messages, decides tool usage, generates responses.
- **Messages Array**: Ordered list of conversation messages (system + history + user) passed to agent for context.
- **Tool Call**: Agent's decision to invoke an MCP tool. Includes tool name and parameters.
- **Agent Response**: Final text response from agent after processing tools and generating reply.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Chat endpoint responds to valid requests within 10 seconds (includes OpenAI API latency)
- **SC-002**: Agent correctly identifies intent and invokes appropriate tool in 90%+ of clear commands
- **SC-003**: Tool results are incorporated into agent response appropriately
- **SC-004**: Conversation context enables multi-turn interactions
- **SC-005**: Error conditions return user-friendly messages (not stack traces)
- **SC-006**: User isolation is enforced - endpoint rejects mismatched user_id
- **SC-007**: Confirmation messages are friendly and clearly communicate actions taken
- **SC-008**: System prompt includes user email for personalization

## Assumptions

- OpenAI API key is provisioned and has sufficient quota
- MCP tools (007-mcp-server) are implemented and accessible
- Conversation persistence (009-conversation-persistence) is implemented
- JWT contains user email in claims
- OpenAI Agents SDK API is stable
- Context window is sufficient for typical conversation lengths

## Out of Scope

- Streaming responses (future enhancement)
- Voice input/output
- Multiple agents or agent handoffs
- Custom tool definitions beyond the 5 MCP tools
- Agent fine-tuning or custom models
- Rate limiting per user
- Response caching
- Webhook notifications for completed actions

## Dependencies

- **OpenAI Agents SDK**: Agent framework (`pip install openai-agents`)
- **MCP Server (007-mcp-server)**: Provides 5 MCP tools for task management
- **Conversation Persistence (009-conversation-persistence)**: Stores and retrieves conversation history
- **FastAPI Backend**: Existing backend infrastructure
- **JWT Authentication**: Existing auth middleware for user verification
- **OpenAI API**: External LLM service
