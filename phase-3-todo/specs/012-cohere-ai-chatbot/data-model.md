# Data Model: Cohere AI Todo Chatbot

**Feature**: 012-cohere-ai-chatbot
**Date**: 2026-02-09

## Entity Definitions

### Conversation

Represents a chat session belonging to a user. Each user can have one active conversation at a time (for MVP simplicity).

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | INTEGER | PRIMARY KEY, AUTO_INCREMENT | Unique conversation identifier |
| user_id | VARCHAR | NOT NULL, INDEXED | References Better Auth user ID |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Conversation start time |
| updated_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Last activity timestamp |

**Indexes**:
- `idx_conversation_user_id` on `user_id` - Fast lookup by user

**Relationships**:
- One-to-Many with Message (one conversation has many messages)

---

### Message

Represents a single message in a conversation. Messages have a role (user or assistant) and content.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | INTEGER | PRIMARY KEY, AUTO_INCREMENT | Unique message identifier |
| conversation_id | INTEGER | NOT NULL, FK → conversation.id, INDEXED | Parent conversation |
| user_id | VARCHAR | NOT NULL, INDEXED | Message owner (for security) |
| role | VARCHAR(20) | NOT NULL, CHECK IN ('user', 'assistant') | Message sender role |
| content | TEXT | NOT NULL | Message text content |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() | Message creation time |

**Indexes**:
- `idx_message_conversation_created` on `(conversation_id, created_at)` - Fast history loading
- `idx_message_user_id` on `user_id` - User isolation queries

**Relationships**:
- Many-to-One with Conversation (many messages belong to one conversation)

---

## State Transitions

### Conversation States

Conversations don't have explicit status field for MVP. Implicit states:

| State | Condition | Behavior |
|-------|-----------|----------|
| New | `created_at == updated_at` | Fresh conversation, no history |
| Active | `updated_at > created_at` | Has message history |
| Stale | `updated_at < NOW() - 7 days` | Could be cleaned up (future) |

### Message Flow

```
[User sends message]
    ↓
Create Message(role='user', content=input)
    ↓
Load last 15 messages (history)
    ↓
Call Cohere API with history + tools
    ↓
[If tool_calls present]
    ↓
Execute tools → Get results
    ↓
Call Cohere API with tool_results
    ↓
Create Message(role='assistant', content=response)
    ↓
Update Conversation.updated_at
    ↓
[Return response to user]
```

---

## Validation Rules

### Conversation

| Field | Rule |
|-------|------|
| user_id | Must match authenticated user from JWT |
| created_at | Immutable after creation |

### Message

| Field | Rule |
|-------|------|
| conversation_id | Must reference valid conversation owned by user |
| user_id | Must match conversation.user_id |
| role | Must be exactly 'user' or 'assistant' |
| content | Non-empty string; max 10,000 characters |

---

## SQLModel Definitions

### Conversation Model

```python
from datetime import datetime
from typing import Optional
from sqlmodel import Field, SQLModel

class Conversation(SQLModel, table=True):
    __tablename__ = "conversation"

    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: str = Field(index=True, min_length=1)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
```

### Message Model

```python
from datetime import datetime
from typing import Optional, Literal
from sqlmodel import Field, SQLModel

class Message(SQLModel, table=True):
    __tablename__ = "message"

    id: Optional[int] = Field(default=None, primary_key=True)
    conversation_id: int = Field(foreign_key="conversation.id", index=True)
    user_id: str = Field(index=True, min_length=1)
    role: str = Field(max_length=20)  # 'user' | 'assistant'
    content: str
    created_at: datetime = Field(default_factory=datetime.utcnow)
```

---

## Database Schema (SQL)

```sql
-- Conversation table
CREATE TABLE IF NOT EXISTS conversation (
    id SERIAL PRIMARY KEY,
    user_id VARCHAR NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_conversation_user_id ON conversation(user_id);

-- Message table
CREATE TABLE IF NOT EXISTS message (
    id SERIAL PRIMARY KEY,
    conversation_id INTEGER NOT NULL REFERENCES conversation(id) ON DELETE CASCADE,
    user_id VARCHAR NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('user', 'assistant')),
    content TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_message_conversation_created
    ON message(conversation_id, created_at);
CREATE INDEX IF NOT EXISTS idx_message_user_id ON message(user_id);
```

---

## Existing Entities (Unchanged)

### Task (Reference)

Used by chat tools but not modified:

| Field | Type | Used By Tools |
|-------|------|---------------|
| id | INTEGER | complete_task, delete_task, update_task |
| user_id | VARCHAR | All tools (filter) |
| title | VARCHAR | add_task, update_task, list_tasks |
| description | TEXT | add_task, update_task, list_tasks |
| status | VARCHAR | complete_task, list_tasks |
| created_at | TIMESTAMP | list_tasks |
| updated_at | TIMESTAMP | - |
| completed_at | TIMESTAMP | complete_task |

---

## Data Retention

For MVP, no automatic cleanup. Future considerations:
- Archive conversations older than 30 days
- Limit messages per conversation to 100
- Implement soft delete for compliance
