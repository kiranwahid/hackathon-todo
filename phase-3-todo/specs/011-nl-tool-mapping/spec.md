# Feature Specification: Natural Language to Tool Mapping (Phase III)

**Feature Branch**: `011-nl-tool-mapping`
**Created**: 2026-02-09
**Status**: Draft
**Input**: User description: "Parse user intent and map natural language to MCP tools with keyword detection and intent classification"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Detect Add Task Intent (Priority: P1)

When a user says something indicating they want to create a task, the system maps the input to the `add_task` tool. Trigger phrases include "add", "create", "new", "add task", "create task", "remind me", "I need to".

**Why this priority**: Task creation is the most common user action and must be reliably detected.

**Independent Test**: Can be tested by sending various add-intent phrases and verifying add_task tool is selected.

**Acceptance Scenarios**:

1. **Given** user says "Add a task to buy groceries", **When** intent is parsed, **Then** map to `add_task` with title "buy groceries"
2. **Given** user says "Create task: Call mom", **When** intent is parsed, **Then** map to `add_task` with title "Call mom"
3. **Given** user says "New task - review documents", **When** intent is parsed, **Then** map to `add_task` with title "review documents"
4. **Given** user says "Remind me to pay bills", **When** intent is parsed, **Then** map to `add_task` with title "pay bills"
5. **Given** user says "I need to schedule a meeting", **When** intent is parsed, **Then** map to `add_task` with title "schedule a meeting"
6. **Given** user says "add task buy milk with description get 2%", **When** intent is parsed, **Then** map to `add_task` with title and description

---

### User Story 2 - Detect List Tasks Intent (Priority: P1)

When a user asks to see their tasks, the system maps the input to the `list_tasks` tool. Trigger phrases include "show", "list", "pending", "my tasks", "what are my tasks", "what do I have".

**Why this priority**: Listing tasks is essential for users to view their todos.

**Independent Test**: Can be tested by sending various list-intent phrases and verifying list_tasks tool is selected.

**Acceptance Scenarios**:

1. **Given** user says "Show my tasks", **When** intent is parsed, **Then** map to `list_tasks` with no status filter
2. **Given** user says "List all pending tasks", **When** intent is parsed, **Then** map to `list_tasks` with status="pending"
3. **Given** user says "What are my tasks?", **When** intent is parsed, **Then** map to `list_tasks`
4. **Given** user says "Show completed tasks", **When** intent is parsed, **Then** map to `list_tasks` with status="completed"
5. **Given** user says "What do I have to do?", **When** intent is parsed, **Then** map to `list_tasks` with status="pending"
6. **Given** user says "pending", **When** intent is parsed, **Then** map to `list_tasks` with status="pending"

---

### User Story 3 - Detect Complete Task Intent (Priority: P1)

When a user indicates they want to mark a task as done, the system maps the input to the `complete_task` tool. Trigger phrases include "complete", "done", "mark as done", "finish", "finished".

**Why this priority**: Task completion is a core workflow action.

**Independent Test**: Can be tested by sending various complete-intent phrases and verifying complete_task tool is selected.

**Acceptance Scenarios**:

1. **Given** user says "Complete task 5", **When** intent is parsed, **Then** map to `complete_task` with task_id=5
2. **Given** user says "Mark task 3 as done", **When** intent is parsed, **Then** map to `complete_task` with task_id=3
3. **Given** user says "I'm done with task 7", **When** intent is parsed, **Then** map to `complete_task` with task_id=7
4. **Given** user says "Finish task 2", **When** intent is parsed, **Then** map to `complete_task` with task_id=2
5. **Given** user says "Mark 'buy groceries' as complete", **When** intent is parsed, **Then** map to `complete_task` with title search
6. **Given** user says "done with buying milk", **When** intent is parsed, **Then** map to `complete_task` with title search for "buying milk"

---

### User Story 4 - Detect Delete Task Intent (Priority: P1)

When a user wants to remove a task, the system maps the input to the `delete_task` tool. Trigger phrases include "delete", "remove", "clear task", "get rid of".

**Why this priority**: Users need to remove completed or unwanted tasks.

**Independent Test**: Can be tested by sending various delete-intent phrases and verifying delete_task tool is selected.

**Acceptance Scenarios**:

1. **Given** user says "Delete task 4", **When** intent is parsed, **Then** map to `delete_task` with task_id=4
2. **Given** user says "Remove task 6", **When** intent is parsed, **Then** map to `delete_task` with task_id=6
3. **Given** user says "Clear task 2", **When** intent is parsed, **Then** map to `delete_task` with task_id=2
4. **Given** user says "Get rid of the grocery task", **When** intent is parsed, **Then** map to `delete_task` with title search
5. **Given** user says "remove 'call dentist'", **When** intent is parsed, **Then** map to `delete_task` with title search for "call dentist"

---

### User Story 5 - Detect Update Task Intent (Priority: P1)

When a user wants to modify an existing task, the system maps the input to the `update_task` tool. Trigger phrases include "update", "edit", "change", "rename", "modify".

**Why this priority**: Users need to correct or modify task details.

**Independent Test**: Can be tested by sending various update-intent phrases and verifying update_task tool is selected.

**Acceptance Scenarios**:

1. **Given** user says "Update task 3 title to 'New title'", **When** intent is parsed, **Then** map to `update_task` with task_id=3, title="New title"
2. **Given** user says "Edit task 5", **When** intent is parsed, **Then** map to `update_task` with task_id=5 (prompt for changes)
3. **Given** user says "Change task 2 description to 'Updated description'", **When** intent is parsed, **Then** map to `update_task` with task_id=2, description="Updated description"
4. **Given** user says "Rename 'buy milk' to 'buy almond milk'", **When** intent is parsed, **Then** map to `update_task` with title search and new title
5. **Given** user says "modify task 1 status to pending", **When** intent is parsed, **Then** map to `update_task` with task_id=1, status="pending"

---

### User Story 6 - Extract Task ID from Input (Priority: P1)

When the user references a task by ID, the system extracts the numeric ID for tool invocation.

**Why this priority**: ID extraction is essential for task-specific operations.

**Independent Test**: Can be tested by parsing messages with various ID formats.

**Acceptance Scenarios**:

1. **Given** user says "Complete task 5", **When** ID is extracted, **Then** return task_id=5
2. **Given** user says "Delete #7", **When** ID is extracted, **Then** return task_id=7
3. **Given** user says "Mark number 3 as done", **When** ID is extracted, **Then** return task_id=3
4. **Given** user says "task 10", **When** ID is extracted, **Then** return task_id=10
5. **Given** user says "Complete the first task", **When** ID is extracted, **Then** return position=1 (requires list first)

---

### User Story 7 - Extract Task Title from Input (Priority: P1)

When the user references a task by title or describes a new task, the system extracts the title text.

**Why this priority**: Title extraction is needed for creation and title-based lookups.

**Independent Test**: Can be tested by parsing messages with various title formats.

**Acceptance Scenarios**:

1. **Given** user says "Add task: Buy groceries", **When** title is extracted, **Then** return title="Buy groceries"
2. **Given** user says "Create 'Call dentist' task", **When** title is extracted, **Then** return title="Call dentist"
3. **Given** user says "New task - review proposal", **When** title is extracted, **Then** return title="review proposal"
4. **Given** user says "Complete 'pay bills'", **When** title is extracted, **Then** return title="pay bills" for search
5. **Given** user says "Add a task to buy milk and eggs", **When** title is extracted, **Then** return title="buy milk and eggs"

---

### User Story 8 - Handle Ambiguous Intent (Priority: P2)

When the user's intent is unclear, the system asks for clarification rather than guessing.

**Why this priority**: Clarification prevents incorrect actions.

**Independent Test**: Can be tested by sending ambiguous messages and verifying clarification is requested.

**Acceptance Scenarios**:

1. **Given** user says "task", **When** intent is unclear, **Then** ask "What would you like to do with your tasks?"
2. **Given** user says "groceries", **When** intent is unclear, **Then** ask "Would you like to add 'groceries' as a task or search for it?"
3. **Given** user says "5", **When** intent is unclear, **Then** ask "What would you like to do with task 5?"
4. **Given** multiple intents detected, **When** parsing, **Then** ask user to clarify which action they want

---

### User Story 9 - Support Status Filters (Priority: P2)

When listing tasks, the system extracts status filters from natural language.

**Why this priority**: Filtering enhances task organization.

**Independent Test**: Can be tested by parsing messages with status keywords.

**Acceptance Scenarios**:

1. **Given** user says "show pending tasks", **When** filter is extracted, **Then** status="pending"
2. **Given** user says "list completed", **When** filter is extracted, **Then** status="completed"
3. **Given** user says "what's left to do", **When** filter is extracted, **Then** status="pending"
4. **Given** user says "show everything", **When** filter is extracted, **Then** status="all"

---

### Edge Cases

- What happens when user says "add delete task"? Parse as add_task with title "delete task"
- What happens when task ID is negative? Return validation error
- What happens when multiple IDs are mentioned? Use the first ID, or ask for clarification
- What happens when title contains numbers? Distinguish ID from title text
- What happens when intent words are in title? Use context to disambiguate (e.g., "Add task: complete the report")
- What happens when user uses non-English? Attempt to parse or ask for English input

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST detect add/create intent from keywords: "add", "create", "new", "remind me", "I need to"
- **FR-002**: System MUST detect list intent from keywords: "show", "list", "pending", "my tasks", "what are", "what do I have"
- **FR-003**: System MUST detect complete intent from keywords: "complete", "done", "mark as done", "finish", "finished"
- **FR-004**: System MUST detect delete intent from keywords: "delete", "remove", "clear task", "get rid of"
- **FR-005**: System MUST detect update intent from keywords: "update", "edit", "change", "rename", "modify"
- **FR-006**: System MUST extract numeric task_id from messages (e.g., "task 5", "#7", "number 3")
- **FR-007**: System MUST extract task title from messages using delimiters (colon, quotes, dash)
- **FR-008**: System MUST extract status filter from list requests (pending, completed, all)
- **FR-009**: System MUST handle ambiguous input by requesting clarification
- **FR-010**: System MUST return structured intent object: `{intent, tool, params}`
- **FR-011**: System MUST support case-insensitive matching
- **FR-012**: System MUST prioritize explicit intent keywords over implicit ones
- **FR-013**: System MUST handle compound sentences (e.g., "I finished task 3 and need to add 'call mom'")
- **FR-014**: System MUST provide confidence score for intent detection

### Intent to Tool Mapping

| Intent Keywords | MCP Tool | Required Params | Optional Params |
|-----------------|----------|-----------------|-----------------|
| add, create, new, remind me, I need to | `add_task` | title | description |
| show, list, my tasks, what are, pending | `list_tasks` | - | status |
| complete, done, mark as done, finish | `complete_task` | task_id or title | - |
| delete, remove, clear task, get rid of | `delete_task` | task_id or title | - |
| update, edit, change, rename, modify | `update_task` | task_id or title | title, description, status |

### Key Entities

- **Intent**: Detected user intention (create, list, complete, delete, update, unknown).
- **Tool Mapping**: Association between intent and MCP tool name.
- **Extracted Parameters**: Values parsed from user input (task_id, title, description, status).
- **Confidence Score**: Numerical indicator of parsing confidence (0.0-1.0).
- **Clarification Request**: Question to ask when intent is ambiguous.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 95%+ accuracy in detecting intent from explicit keywords (e.g., "add task")
- **SC-002**: 85%+ accuracy in detecting intent from implicit phrases (e.g., "I need to buy milk")
- **SC-003**: Task ID extraction works for all numeric formats (task 5, #5, number 5)
- **SC-004**: Title extraction preserves full title text without truncation
- **SC-005**: Status filters are correctly extracted from natural language
- **SC-006**: Ambiguous inputs trigger clarification rather than wrong action
- **SC-007**: Intent parsing completes in under 50ms
- **SC-008**: All 5 MCP tools are correctly mapped from their respective intents

## Assumptions

- English language input is primary use case
- Keywords are sufficient for basic intent detection (LLM handles complex cases)
- Task IDs are positive integers
- Titles don't typically start with numbers
- Users follow common phrasing patterns

## Out of Scope

- Multi-language support
- Voice command parsing
- Learning from user corrections
- Custom intent training
- Sentiment analysis
- Entity recognition beyond task_id and title
- Context-based intent resolution (handled by agent)
- Batch command parsing (e.g., "add three tasks")

## Dependencies

- **OpenAI Agent (008-openai-agents-integration)**: Consumer of intent mapping for tool selection
- **MCP Tools (007-mcp-server)**: Target tools that intents map to
