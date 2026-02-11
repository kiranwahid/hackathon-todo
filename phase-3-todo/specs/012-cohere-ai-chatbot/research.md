# Research: Cohere AI Integration

**Feature**: 012-cohere-ai-chatbot
**Date**: 2026-02-09
**Status**: Complete

## Research Topics

### 1. Cohere Chat API with Tool Calling

**Decision**: Use Cohere Python SDK v5+ with `co.chat()` and `tools` parameter

**Rationale**:
- Official SDK provides type safety and proper error handling
- `command-r-plus` model has best tool calling performance
- Native tool calling eliminates need for custom parsing

**Alternatives Considered**:
- Raw HTTP requests: Rejected - more error-prone, no retry logic
- LangChain wrapper: Rejected - unnecessary abstraction layer
- Cohere V1 API: Rejected - V2 (current) has better tool support

**Implementation Pattern**:
```python
import cohere

co = cohere.Client(api_key=os.getenv("COHERE_API_KEY"))

response = co.chat(
    model="command-r-plus",
    message="Add a task to buy groceries",
    chat_history=[...],
    tools=[...],  # Tool definitions
)

if response.tool_calls:
    # Execute tools and call again with results
    tool_results = execute_tools(response.tool_calls)
    final_response = co.chat(
        model="command-r-plus",
        message="",  # Empty for tool result continuation
        chat_history=[...],
        tools=[...],
        tool_results=tool_results
    )
```

### 2. Cohere Tool Schema Format

**Decision**: Use Cohere-native tool definition format (not OpenAI format)

**Rationale**:
- Cohere has its own schema format for `parameter_definitions`
- Direct compatibility without translation layer

**Tool Schema Structure**:
```python
{
    "name": "add_task",
    "description": "Create a new task for the user",
    "parameter_definitions": {
        "title": {
            "type": "str",
            "description": "The title of the task to create",
            "required": True
        },
        "description": {
            "type": "str",
            "description": "Optional description for the task",
            "required": False
        }
    }
}
```

### 3. Conversation History Format

**Decision**: Store messages in DB, format for Cohere on each request

**Rationale**:
- Stateless architecture requirement
- Cohere expects `chat_history` as list of role/message dicts

**Format for Cohere**:
```python
chat_history = [
    {"role": "USER", "message": "Show my tasks"},
    {"role": "CHATBOT", "message": "You have 3 tasks: ..."}
]
```

**Note**: Cohere uses "USER" and "CHATBOT" role names (uppercase)

### 4. System Prompt Strategy

**Decision**: Use `preamble` parameter for system instructions

**Rationale**:
- Cohere's `preamble` parameter is equivalent to system prompt
- Persists across conversation without adding to history

**System Prompt Content**:
```
You are a friendly and efficient Todo assistant. Help the user manage their tasks using natural language.

Always confirm actions clearly and positively.
Use the provided tools to perform every task operation — never fake or assume results.
If the user asks about themselves, tell them their logged-in email or name.
Be concise, warm, and helpful. Ask for clarification if needed.

Available tools: add_task, list_tasks, complete_task, delete_task, update_task
```

### 5. Error Handling Strategy

**Decision**: Wrap Cohere calls in try/except, return user-friendly errors

**Rationale**:
- Constitution requires graceful error handling
- Users should never see stack traces or API errors

**Error Categories**:
| Error Type | User Message |
|------------|--------------|
| API timeout | "I'm having trouble connecting. Please try again." |
| Rate limit | "I'm a bit busy right now. Please try again in a moment." |
| Invalid tool call | "I couldn't complete that action. Let me try differently." |
| Tool execution fail | "Sorry, I couldn't [action]. Please try again." |

### 6. Message History Limit

**Decision**: Load last 15 messages for context

**Rationale**:
- Constitution specifies 10-20 messages
- 15 provides good context without excessive token usage
- Oldest messages truncated from conversation

**Implementation**:
```python
messages = await db.exec(
    select(Message)
    .where(Message.conversation_id == conversation_id)
    .order_by(Message.created_at.desc())
    .limit(15)
)
messages = list(reversed(messages))  # Oldest first
```

## Dependencies

### Python Packages
- `cohere>=5.0.0` - Cohere Python SDK
- Existing: `fastapi`, `sqlmodel`, `asyncpg`, `pydantic-settings`

### Environment Variables
- `COHERE_API_KEY` - Required for Cohere API authentication

## Open Questions (Resolved)

1. **Q**: Which Cohere model to use?
   **A**: `command-r-plus` for best tool calling performance

2. **Q**: How to handle tool execution in async context?
   **A**: Use existing async DB session; Cohere SDK supports sync calls (OK for MVP)

3. **Q**: How to get user email for "who am I" queries?
   **A**: Pass user email from JWT claims through tool context
