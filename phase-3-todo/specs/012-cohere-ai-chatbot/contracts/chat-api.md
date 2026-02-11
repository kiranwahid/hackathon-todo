# API Contract: Chat Endpoint

**Feature**: 012-cohere-ai-chatbot
**Date**: 2026-02-09
**Base URL**: `{API_BASE}/api`

## Endpoints

### POST /{user_id}/chat

Send a message to the AI chatbot and receive a response.

#### Authentication

- **Required**: Yes (JWT Bearer token)
- **Header**: `Authorization: Bearer <token>`
- **Validation**: `user_id` in path MUST match authenticated user's ID from JWT `sub` claim

#### Request

**Path Parameters**:
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| user_id | string | Yes | Authenticated user's ID |

**Headers**:
| Header | Value | Required |
|--------|-------|----------|
| Authorization | Bearer {token} | Yes |
| Content-Type | application/json | Yes |

**Body**:
```json
{
  "message": "string (required, 1-10000 chars)",
  "conversation_id": "integer | null (optional)"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| message | string | Yes | User's message text (1-10000 chars) |
| conversation_id | integer \| null | No | Existing conversation ID to continue; null creates new |

#### Response

**Success (200 OK)**:
```json
{
  "conversation_id": 123,
  "response": "Done! I've added 'buy groceries' to your tasks.",
  "tool_calls": [
    {
      "name": "add_task",
      "parameters": {"title": "buy groceries"},
      "result": {"success": true, "task_id": 456}
    }
  ]
}
```

| Field | Type | Description |
|-------|------|-------------|
| conversation_id | integer | ID of the conversation (new or existing) |
| response | string | Assistant's text response |
| tool_calls | array | List of tools called during processing (may be empty) |

**Tool Call Object**:
| Field | Type | Description |
|-------|------|-------------|
| name | string | Tool name (add_task, list_tasks, etc.) |
| parameters | object | Parameters passed to the tool |
| result | object | Tool execution result |

#### Error Responses

**400 Bad Request** - Invalid input:
```json
{
  "message": "Message cannot be empty",
  "code": "VALIDATION_ERROR",
  "details": {"field": "message"}
}
```

**401 Unauthorized** - Missing/invalid token:
```json
{
  "message": "Missing authentication credentials",
  "code": "UNAUTHORIZED",
  "details": {}
}
```

**403 Forbidden** - User ID mismatch:
```json
{
  "message": "Cannot access another user's chat",
  "code": "FORBIDDEN",
  "details": {}
}
```

**404 Not Found** - Conversation not found:
```json
{
  "message": "Conversation not found",
  "code": "NOT_FOUND",
  "details": {"conversation_id": 999}
}
```

**500 Internal Server Error** - AI/system failure:
```json
{
  "message": "I'm having trouble right now. Please try again.",
  "code": "INTERNAL_ERROR",
  "details": {}
}
```

---

### GET /{user_id}/conversations/{conversation_id}/messages

Retrieve message history for a conversation.

#### Authentication

- **Required**: Yes (JWT Bearer token)
- **Validation**: User must own the conversation

#### Request

**Path Parameters**:
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| user_id | string | Yes | Authenticated user's ID |
| conversation_id | integer | Yes | Conversation to retrieve |

**Query Parameters**:
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| limit | integer | 50 | Max messages to return (1-100) |
| offset | integer | 0 | Skip first N messages |

#### Response

**Success (200 OK)**:
```json
{
  "messages": [
    {
      "id": 1,
      "role": "user",
      "content": "Add a task to buy groceries",
      "created_at": "2026-02-09T10:30:00Z"
    },
    {
      "id": 2,
      "role": "assistant",
      "content": "Done! I've added 'buy groceries' to your tasks.",
      "created_at": "2026-02-09T10:30:02Z"
    }
  ],
  "total": 2,
  "conversation_id": 123
}
```

---

## Tool Definitions (Internal Reference)

### add_task

Creates a new task for the user.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| title | string | Yes | Task title (1-200 chars) |
| description | string | No | Task description (max 2000 chars) |

**Returns**:
```json
{"success": true, "task_id": 123, "title": "buy groceries"}
```

### list_tasks

Lists tasks for the user.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| status | string | No | Filter by status: "pending", "completed", or "all" |

**Returns**:
```json
{
  "success": true,
  "tasks": [
    {"id": 1, "title": "buy groceries", "status": "pending"},
    {"id": 2, "title": "call mom", "status": "completed"}
  ],
  "count": 2
}
```

### complete_task

Marks a task as completed.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| task_id | integer | No* | Task ID to complete |
| title | string | No* | Task title to find and complete |

*One of task_id or title is required.

**Returns**:
```json
{"success": true, "task_id": 123, "title": "buy groceries", "status": "completed"}
```

### delete_task

Deletes a task.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| task_id | integer | No* | Task ID to delete |
| title | string | No* | Task title to find and delete |

*One of task_id or title is required.

**Returns**:
```json
{"success": true, "task_id": 123, "title": "buy groceries", "deleted": true}
```

### update_task

Updates a task's title or description.

**Parameters**:
| Name | Type | Required | Description |
|------|------|----------|-------------|
| task_id | integer | No* | Task ID to update |
| title | string | No* | Current task title to find |
| new_title | string | No | New title for the task |
| new_description | string | No | New description for the task |

*One of task_id or title is required.

**Returns**:
```json
{"success": true, "task_id": 123, "title": "new title", "updated": true}
```

---

## Rate Limits

| Endpoint | Limit | Window |
|----------|-------|--------|
| POST /{user_id}/chat | 30 requests | 1 minute |
| GET .../messages | 60 requests | 1 minute |

Rate limit exceeded response (429):
```json
{
  "message": "Too many requests. Please wait a moment.",
  "code": "RATE_LIMIT",
  "details": {"retry_after": 30}
}
```
