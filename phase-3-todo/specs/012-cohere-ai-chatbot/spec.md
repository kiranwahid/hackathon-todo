# Feature Specification: Cohere AI Todo Chatbot

**Feature Branch**: `012-cohere-ai-chatbot`
**Created**: 2026-02-09
**Status**: Draft
**Constitution Reference**: `.specify/memory/constitution.md` v1.0.0

## Overview

Implement an AI-powered chatbot using Cohere (Command R+) that allows users to manage their todo tasks through natural language conversation. The chatbot integrates into the existing Phase II FastAPI backend and Next.js frontend, replacing any Gemini/OpenAI agent patterns with Cohere's native tool calling capabilities.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Create Task via Chat (Priority: P1)

As a logged-in user, I want to create new tasks by typing natural language commands in the chat interface so that I can quickly add tasks without navigating to forms.

**Why this priority**: Task creation is the most fundamental chatbot capability. Without it, the chatbot cannot help users manage their todos.

**Independent Test**: Can be fully tested by opening the chat, typing "Add a task to buy groceries", and verifying the task appears in both the chat response and the main task list.

**Acceptance Scenarios**:

1. **Given** I am logged in and the chat panel is open, **When** I type "Add a task to buy groceries", **Then** the chatbot creates a new task titled "buy groceries" and confirms with a friendly message like "Done! I've added 'buy groceries' to your tasks."

2. **Given** I am logged in and the chat panel is open, **When** I type "Remember to call mom tomorrow", **Then** the chatbot creates a task titled "call mom tomorrow" and confirms the creation.

3. **Given** I am logged in and the chat panel is open, **When** I type "Add task" without specifying a title, **Then** the chatbot asks for clarification: "What would you like to add to your tasks?"

---

### User Story 2 - List Tasks via Chat (Priority: P1)

As a logged-in user, I want to ask the chatbot to show my tasks so that I can quickly review what I need to do without navigating away from the chat.

**Why this priority**: Listing tasks is essential for users to understand their current workload and is a prerequisite for completing/deleting specific tasks.

**Independent Test**: Can be fully tested by creating some tasks, then asking "Show my tasks" and verifying all user's tasks are displayed.

**Acceptance Scenarios**:

1. **Given** I have 3 pending tasks, **When** I type "Show me my tasks", **Then** the chatbot lists all 3 tasks with their titles and statuses.

2. **Given** I have no tasks, **When** I type "What's on my list?", **Then** the chatbot responds "You don't have any tasks yet. Would you like to add one?"

3. **Given** I have pending and completed tasks, **When** I type "What's pending?", **Then** the chatbot shows only pending tasks.

---

### User Story 3 - Complete Task via Chat (Priority: P2)

As a logged-in user, I want to mark tasks as complete through the chat so that I can update my progress conversationally.

**Why this priority**: Completing tasks is a core workflow, but requires list/view functionality to work effectively (users need to see tasks before completing them).

**Independent Test**: Can be tested by having a known task, asking the chatbot to complete it by name or reference, and verifying the task status changes.

**Acceptance Scenarios**:

1. **Given** I have a pending task "buy groceries", **When** I type "Mark 'buy groceries' as done", **Then** the chatbot marks the task complete and confirms "Great job! 'buy groceries' is now complete."

2. **Given** I have multiple tasks and just listed them, **When** I type "Complete task 2", **Then** the chatbot marks the second listed task as complete and confirms.

3. **Given** I try to complete a task that doesn't exist, **When** I type "Complete 'nonexistent task'", **Then** the chatbot responds "Sorry, I couldn't find a task called 'nonexistent task'. Would you like to see your current tasks?"

---

### User Story 4 - Delete Task via Chat (Priority: P2)

As a logged-in user, I want to delete tasks through the chat so that I can remove items I no longer need.

**Why this priority**: Deletion is a destructive action that should work reliably but is less frequent than creation/completion.

**Independent Test**: Can be tested by creating a task, deleting it via chat, and verifying it no longer appears in the task list.

**Acceptance Scenarios**:

1. **Given** I have a task "old reminder", **When** I type "Delete 'old reminder'", **Then** the chatbot deletes the task and confirms "Done! I've removed 'old reminder' from your tasks."

2. **Given** I ask to delete a task that doesn't exist, **When** I type "Remove task 999", **Then** the chatbot responds "I couldn't find that task. Would you like to see your current tasks?"

---

### User Story 5 - Update Task via Chat (Priority: P3)

As a logged-in user, I want to update task details through the chat so that I can modify tasks without leaving the conversation.

**Why this priority**: Updates are useful but less common than create/complete operations.

**Independent Test**: Can be tested by creating a task, updating its title via chat, and verifying the change persists.

**Acceptance Scenarios**:

1. **Given** I have a task "buy groceries", **When** I type "Rename 'buy groceries' to 'buy groceries and snacks'", **Then** the chatbot updates the title and confirms the change.

2. **Given** I have a task, **When** I type "Change the description of 'buy groceries' to 'Get milk, bread, and eggs'", **Then** the chatbot updates the description and confirms.

---

### User Story 6 - View User Info via Chat (Priority: P3)

As a logged-in user, I want to ask the chatbot about my account information so that I can verify my identity and session.

**Why this priority**: Nice-to-have feature for user experience but not core task management.

**Independent Test**: Can be tested by asking "Who am I?" and verifying the chatbot displays the user's email/name.

**Acceptance Scenarios**:

1. **Given** I am logged in as "user@example.com", **When** I type "Who am I?", **Then** the chatbot responds "You're logged in as user@example.com."

2. **Given** I am logged in, **When** I type "What's my email?", **Then** the chatbot displays my registered email address.

---

### User Story 7 - Persistent Conversation (Priority: P2)

As a logged-in user, I want my chat conversation to persist across page refreshes so that I can continue where I left off.

**Why this priority**: Essential for a smooth user experience but not required for basic chatbot functionality.

**Independent Test**: Can be tested by having a conversation, refreshing the page, reopening the chat, and verifying previous messages are visible.

**Acceptance Scenarios**:

1. **Given** I have an ongoing conversation with 5 messages, **When** I refresh the page and reopen the chat, **Then** I see all previous messages in the conversation.

2. **Given** I close the browser and return later, **When** I open the chat, **Then** my previous conversation is restored.

---

### User Story 8 - Floating Chat Access (Priority: P1)

As a logged-in user, I want to access the chatbot via a floating icon so that it's always available without taking up screen space.

**Why this priority**: The entry point to the chatbot is essential for discoverability and usability.

**Independent Test**: Can be tested by logging in and verifying the chat icon appears; clicking it should open the chat panel.

**Acceptance Scenarios**:

1. **Given** I am logged in on any page, **When** I look at the bottom-right corner, **Then** I see a floating chat icon/button.

2. **Given** I am not logged in, **When** I visit any page, **Then** I do NOT see the floating chat icon.

3. **Given** the chat icon is visible, **When** I click it, **Then** a chat panel opens (modal or slide-in).

4. **Given** the chat panel is open, **When** I click outside or press a close button, **Then** the panel closes.

---

### Edge Cases

- **Empty message**: User sends blank or whitespace-only message → Chatbot prompts for actual input
- **Very long message**: User sends message exceeding reasonable length → System handles gracefully (truncate or reject with message)
- **Rapid messages**: User sends multiple messages quickly → System queues and processes in order
- **Network failure**: API call fails mid-conversation → User sees friendly error message, can retry
- **Session expiry**: JWT expires during conversation → User is redirected to login, conversation preserved
- **Concurrent modifications**: User modifies task via UI while chatbot operates → Both changes are reflected correctly
- **Ambiguous task reference**: User says "complete my task" when they have multiple → Chatbot asks for clarification
- **Tool execution failure**: Database operation fails → Chatbot reports error gracefully without exposing technical details

## Requirements *(mandatory)*

### Functional Requirements

**Chat Interface**
- **FR-001**: System MUST display a floating chat icon in the bottom-right corner for authenticated users only
- **FR-002**: System MUST open a chat panel (modal or slide-in) when the chat icon is clicked
- **FR-003**: Chat panel MUST display message history with visual distinction between user and assistant messages
- **FR-004**: Chat panel MUST include a text input field and send button
- **FR-005**: Chat panel MUST show a loading indicator while waiting for assistant response
- **FR-006**: Chat panel MUST auto-scroll to the latest message

**Conversation Management**
- **FR-007**: System MUST create a new conversation when user starts chatting without an existing conversation
- **FR-008**: System MUST persist conversation history in the database
- **FR-009**: System MUST load and display previous messages when reopening an existing conversation
- **FR-010**: System MUST store conversation_id in browser storage for session continuity

**AI Chat Functionality**
- **FR-011**: System MUST process user messages using Cohere's chat API with tool calling
- **FR-012**: System MUST provide a helpful system prompt that defines the assistant's personality and capabilities
- **FR-013**: System MUST limit conversation history sent to AI to the last 15-20 messages for performance
- **FR-014**: System MUST execute tool calls when the AI determines they are needed
- **FR-015**: System MUST provide tool execution results back to the AI for response generation

**Tool Operations**
- **FR-016**: System MUST support `add_task` tool for creating new tasks
- **FR-017**: System MUST support `list_tasks` tool for retrieving user's tasks
- **FR-018**: System MUST support `complete_task` tool for marking tasks as done
- **FR-019**: System MUST support `delete_task` tool for removing tasks
- **FR-020**: System MUST support `update_task` tool for modifying task details
- **FR-021**: All tool operations MUST be scoped to the authenticated user only

**Security & Isolation**
- **FR-022**: System MUST authenticate all chat requests using existing JWT verification
- **FR-023**: System MUST reject chat requests from unauthenticated users with appropriate error
- **FR-024**: System MUST prevent users from accessing other users' conversations or tasks
- **FR-025**: System MUST NOT expose API keys or sensitive configuration in responses

**Error Handling**
- **FR-026**: System MUST display user-friendly error messages for all failure scenarios
- **FR-027**: System MUST handle AI API failures gracefully without crashing
- **FR-028**: System MUST handle tool execution failures and report them conversationally

### Non-Functional Requirements

- **NFR-001**: Chat response time SHOULD be under 5 seconds for simple queries
- **NFR-002**: System MUST work on mobile and desktop viewports
- **NFR-003**: Chat panel MUST be accessible via keyboard navigation
- **NFR-004**: System MUST maintain backward compatibility with all existing Phase II functionality

### Key Entities

- **Conversation**: Represents a chat session belonging to a user. Contains: unique identifier, owner user ID, creation timestamp, last update timestamp.

- **Message**: Represents a single message in a conversation. Contains: unique identifier, parent conversation reference, sender role (user or assistant), message content, creation timestamp.

### Assumptions

1. **AI Model**: Cohere's `command-r-plus` model is available and supports tool calling as documented
2. **API Limits**: Cohere API rate limits are sufficient for expected usage (standard tier)
3. **Message Length**: User messages are typically under 1000 characters
4. **Conversation Length**: Most conversations have fewer than 50 messages
5. **Icon Library**: Lucide icons are available in the frontend (or can be added)
6. **Browser Storage**: localStorage is available and not disabled by user

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can create a task via chat in under 10 seconds from opening the chat panel
- **SC-002**: Users can list their tasks via chat and receive accurate results in under 5 seconds
- **SC-003**: 95% of valid tool-calling requests result in successful database operations
- **SC-004**: Chat conversation history is preserved across page refreshes with 100% accuracy
- **SC-005**: Existing Todo CRUD operations via the web UI continue to work with 100% functionality
- **SC-006**: Floating chat icon appears for authenticated users within 1 second of page load
- **SC-007**: Error scenarios result in user-friendly messages (no technical jargon or stack traces)
- **SC-008**: All 5 task management operations (add, list, complete, delete, update) work correctly through natural language

### Backward Compatibility Validation

- **SC-009**: All existing API endpoints (`/api/tasks/*`, `/api/categories/*`) return identical responses
- **SC-010**: Existing frontend task list, task creation form, and task editing work unchanged
- **SC-011**: Authentication flow (login, logout, session management) is unaffected

## Out of Scope

- Voice input/output for chat
- Multi-language support (English only)
- Chat history export
- Multiple simultaneous conversations
- Rich media in chat (images, files)
- Proactive notifications from chatbot
- Chat analytics or usage tracking
- Admin dashboard for conversations
