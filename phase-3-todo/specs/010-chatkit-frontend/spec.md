# Feature Specification: ChatKit Frontend Integration (Phase III)

**Feature Branch**: `010-chatkit-frontend`
**Created**: 2026-02-09
**Updated**: 2026-02-09
**Status**: Draft
**Input**: User description: "Configure OpenAI ChatKit component in Next.js with streaming responses, tool call visualization, and beautiful modern UI"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - User Opens Chat Interface (Priority: P1)

A logged-in user navigates to the chat page and sees a beautiful, modern chat interface with the ChatKit component rendered and ready to accept messages.

**Why this priority**: The chat interface is the primary user touchpoint for the AI chatbot.

**Independent Test**: Can be tested by navigating to chat page and verifying ChatKit component renders with proper styling.

**Acceptance Scenarios**:

1. **Given** authenticated user, **When** user navigates to /chat, **Then** ChatKit component is displayed with flagship UI theme
2. **Given** ChatKit loads, **When** page renders, **Then** input field and send button are visible with clean Tailwind styling
3. **Given** unauthenticated user, **When** user navigates to /chat, **Then** user is redirected to login
4. **Given** chat page loads, **When** user views interface, **Then** design matches flagship theme (clean, modern, professional)

---

### User Story 2 - User Sends Message (Priority: P1)

A user types a message in the ChatKit input and sends it. The message is sent to the backend `/api/{user_id}/chat` endpoint.

**Why this priority**: Sending messages is the core interaction for the chatbot.

**Independent Test**: Can be tested by typing a message, clicking send, and verifying POST request to backend.

**Acceptance Scenarios**:

1. **Given** user types "Add task: Buy milk", **When** user clicks send or presses Enter, **Then** message is POSTed to backend
2. **Given** message is sent, **When** request is made, **Then** user_id from session is included in endpoint path
3. **Given** conversation_id exists, **When** message is sent, **Then** conversation_id is included in request body
4. **Given** first message (no conversation), **When** message is sent, **Then** request includes message without conversation_id
5. **Given** message is sent, **When** displayed in chat, **Then** user message appears in beautifully styled bubble

---

### User Story 3 - User Sees Streaming Response (Priority: P1)

After sending a message, the user sees the AI assistant's response streaming in real-time with beautiful chat bubbles.

**Why this priority**: Streaming provides immediate feedback and engaging UX.

**Independent Test**: Can be tested by sending a message and verifying response streams character-by-character.

**Acceptance Scenarios**:

1. **Given** message sent to backend, **When** backend streams response, **Then** text appears progressively in assistant bubble
2. **Given** streaming in progress, **When** characters arrive, **Then** bubble grows smoothly to accommodate content
3. **Given** response includes formatted content (lists, etc.), **When** displayed, **Then** formatting is preserved
4. **Given** streaming completes, **When** final response shown, **Then** bubble styling indicates completion

---

### User Story 4 - User Sees Tool Calls Visually (Priority: P1)

When the AI agent invokes tools (add_task, list_tasks, etc.), the user sees visual indicators in the chat showing what action is being performed.

**Why this priority**: Tool visualization helps users understand what the AI is doing.

**Independent Test**: Can be tested by asking agent to perform an action and verifying tool indicator appears.

**Acceptance Scenarios**:

1. **Given** agent invokes add_task, **When** tool executes, **Then** bubble shows "Adding task..." with animated indicator
2. **Given** agent invokes list_tasks, **When** tool executes, **Then** bubble shows "Listing your tasks..." with indicator
3. **Given** agent invokes complete_task, **When** tool executes, **Then** bubble shows "Completing task..." with indicator
4. **Given** agent invokes delete_task, **When** tool executes, **Then** bubble shows "Deleting task..." with indicator
5. **Given** agent invokes update_task, **When** tool executes, **Then** bubble shows "Updating task..." with indicator
6. **Given** tool execution completes, **When** result received, **Then** indicator transitions to result display

---

### User Story 5 - Auto-Scroll to Latest Message (Priority: P1)

As new messages arrive or stream, the chat automatically scrolls to show the latest content.

**Why this priority**: Auto-scroll ensures users always see the most recent activity.

**Independent Test**: Can be tested by sending multiple messages and verifying scroll position updates.

**Acceptance Scenarios**:

1. **Given** new message is added, **When** message appears, **Then** chat scrolls to show new message
2. **Given** response is streaming, **When** content grows, **Then** chat scrolls to keep latest text visible
3. **Given** user has scrolled up, **When** new message arrives, **Then** scroll indicator shows "New messages" option
4. **Given** user clicks "New messages" indicator, **When** clicked, **Then** chat scrolls to bottom

---

### User Story 6 - Loading Indicators During Operations (Priority: P1)

While waiting for responses or during tool execution, users see appropriate loading indicators.

**Why this priority**: Loading indicators provide essential feedback during async operations.

**Independent Test**: Can be tested by observing indicators during slow responses and tool executions.

**Acceptance Scenarios**:

1. **Given** message is sent, **When** waiting for stream to start, **Then** typing indicator animation shows
2. **Given** tool is executing, **When** waiting for result, **Then** tool-specific indicator animates
3. **Given** streaming is active, **When** content arrives, **Then** cursor/indicator shows at stream position
4. **Given** error occurs, **When** error is received, **Then** indicator transitions to error state with helpful message

---

### User Story 7 - Conversation Continuity (Priority: P1)

When the backend returns a conversation_id, subsequent messages use that ID to maintain conversation context.

**Why this priority**: Continuity enables multi-turn conversations.

**Independent Test**: Can be tested by sending multiple messages and verifying same conversation_id is used.

**Acceptance Scenarios**:

1. **Given** first message sent, **When** backend returns conversation_id, **Then** frontend stores the ID
2. **Given** conversation_id stored, **When** next message is sent, **Then** ID is included in request
3. **Given** user refreshes page, **When** chat loads, **Then** conversation can be resumed with stored ID

---

### User Story 8 - Beautiful Chat Bubbles (Priority: P2)

Messages are displayed in aesthetically pleasing chat bubbles with proper styling, spacing, and visual hierarchy.

**Why this priority**: Visual polish enhances user experience and professionalism.

**Independent Test**: Can be tested by visual inspection of chat bubbles.

**Acceptance Scenarios**:

1. **Given** user message, **When** displayed, **Then** bubble has distinct user styling (e.g., right-aligned, colored)
2. **Given** assistant message, **When** displayed, **Then** bubble has distinct assistant styling (e.g., left-aligned, different color)
3. **Given** multiple messages, **When** displayed, **Then** proper spacing between bubbles
4. **Given** long message, **When** displayed, **Then** text wraps properly within bubble
5. **Given** tool call indicator, **When** displayed, **Then** has subtle, non-intrusive styling

---

### User Story 9 - Environment Configuration (Priority: P1)

The ChatKit component is configured with the domain key from environment variables.

**Why this priority**: Configuration is required for ChatKit to function.

**Independent Test**: Can be tested by verifying environment variable is read and applied.

**Acceptance Scenarios**:

1. **Given** NEXT_PUBLIC_OPENAI_DOMAIN_KEY is set in .env, **When** ChatKit loads, **Then** domain key is configured
2. **Given** domain key is missing, **When** ChatKit loads, **Then** appropriate error or fallback behavior

---

### Edge Cases

- What happens when user sends empty message? Disable send button, show validation message
- What happens when response is very long? Scroll to show full response with smooth scrolling
- What happens when user sends message while previous is streaming? Queue message or show "waiting" state
- What happens when session expires during chat? Show session expired message with login link
- What happens on mobile devices? ChatKit is responsive and usable on small screens (320px+)
- What happens when stream is interrupted? Show partial response with error indicator and retry option
- What happens when tool execution fails? Show tool-specific error in bubble with retry suggestion

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST integrate OpenAI ChatKit component into Next.js application
- **FR-002**: System MUST configure ChatKit with NEXT_PUBLIC_OPENAI_DOMAIN_KEY from environment
- **FR-003**: System MUST place chat interface on dedicated /chat route (protected)
- **FR-004**: System MUST require authentication to access chat page
- **FR-005**: System MUST send user messages via POST to `/api/{user_id}/chat` endpoint
- **FR-006**: System MUST extract user_id from authenticated session for endpoint path
- **FR-007**: System MUST include message content in request body
- **FR-008**: System MUST include conversation_id in request body when available
- **FR-009**: System MUST store conversation_id from first response for subsequent messages
- **FR-010**: System MUST display streaming responses in real-time
- **FR-011**: System MUST show tool call indicators with action-specific messages:
  - add_task: "Adding task..."
  - list_tasks: "Listing your tasks..."
  - complete_task: "Completing task..."
  - delete_task: "Deleting task..."
  - update_task: "Updating task..."
- **FR-012**: System MUST implement beautiful streaming chat bubbles with Tailwind styling
- **FR-013**: System MUST auto-scroll to latest message during streaming and new messages
- **FR-014**: System MUST show loading indicators during streaming and tool execution
- **FR-015**: System MUST display user-friendly error messages for failures
- **FR-016**: System MUST be responsive and work on mobile devices (320px+ width)
- **FR-017**: System MUST disable send when message is empty or during active streaming
- **FR-018**: System MUST match flagship UI theme (clean, modern, professional)
- **FR-019**: System MUST distinguish user and assistant messages visually

### Key Entities

- **ChatKit Component**: OpenAI-provided React component for chat interfaces. Handles input, display, streaming, and chat UX.
- **Chat Bubble**: Styled container for individual messages. Distinct styling for user vs assistant roles.
- **Tool Call Indicator**: Visual element showing tool execution status (name, loading animation, result).
- **Chat Page**: Next.js page at /chat route. Protected by authentication. Contains ChatKit component.
- **Chat Request**: POST request to backend containing message and optional conversation_id.
- **Streaming Response**: Server-sent events or chunked response from backend with real-time content.
- **Session**: Authenticated user session providing user_id for API calls.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: ChatKit component renders correctly on /chat page with flagship styling
- **SC-002**: Messages are successfully sent to backend endpoint
- **SC-003**: Streaming responses display in real-time without lag
- **SC-004**: Tool call indicators appear for all 5 MCP tools with appropriate messages
- **SC-005**: Auto-scroll keeps latest content visible during streaming
- **SC-006**: Loading indicators provide visual feedback during all async operations
- **SC-007**: Conversation_id is persisted and reused across messages
- **SC-008**: Chat bubbles are visually distinct for user vs assistant
- **SC-009**: Chat interface is usable on mobile devices (320px+ width)
- **SC-010**: Authentication is enforced - unauthenticated users cannot access chat
- **SC-011**: UI matches flagship theme - clean, modern, professional appearance

## Assumptions

- OpenAI ChatKit supports streaming responses
- Backend chat endpoint supports streaming via Server-Sent Events or similar
- Better Auth session provides user_id accessible in client
- Backend chat endpoint (008-openai-agents-integration) is implemented
- NEXT_PUBLIC_OPENAI_DOMAIN_KEY is provisioned by OpenAI
- Next.js App Router is used (not Pages Router)
- Tailwind CSS is available for styling

## Out of Scope

- Voice input/output
- File attachments in chat
- Chat history persistence in frontend (backend handles)
- Multiple chat threads/conversations view
- Chat export/sharing
- Rich media responses (images, charts)
- Read receipts
- Message reactions
- Custom themes beyond flagship styling
- Message editing after send

## Dependencies

- **OpenAI ChatKit**: React component for chat UI with streaming support
- **Next.js Frontend**: Existing Next.js application
- **Better Auth**: Session management and user_id access
- **Backend Chat Endpoint (008-openai-agents-integration)**: API endpoint for chat processing with streaming
- **Tailwind CSS**: Styling framework for beautiful bubbles
- **Environment Variables**: NEXT_PUBLIC_OPENAI_DOMAIN_KEY
