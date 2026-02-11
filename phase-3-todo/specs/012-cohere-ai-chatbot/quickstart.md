# Quickstart: Cohere AI Todo Chatbot

**Feature**: 012-cohere-ai-chatbot
**Date**: 2026-02-09

## Prerequisites

Before starting, ensure you have:

1. **Phase II Todo App running** (backend + frontend)
2. **Cohere API key** from [dashboard.cohere.com](https://dashboard.cohere.com)
3. **Python 3.11+** with pip
4. **Node.js 18+** with npm

## Setup Steps

### 1. Configure Environment Variables

Add to `backend/.env`:

```env
# Existing variables (should already be set)
DATABASE_URL=postgresql+asyncpg://user:pass@host/db
NEXT_PUBLIC_APP_URL=http://localhost:3000
FRONTEND_URL=http://localhost:3000

# NEW: Cohere API Key
COHERE_API_KEY=your-cohere-api-key-here
```

**Important**: Never commit API keys to git. The `.env` file should be in `.gitignore`.

### 2. Install Backend Dependencies

```bash
cd backend
pip install cohere>=5.0.0
```

Or add to `requirements.txt`:
```
cohere>=5.0.0
```

### 3. Start the Backend

```bash
cd backend
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Expected log output:
```
INFO:     Database initialized successfully
INFO:     Cohere client initialized
INFO:     Application startup complete
INFO:     Uvicorn running on http://0.0.0.0:8000
```

### 4. Start the Frontend

```bash
cd frontend
npm run dev
```

### 5. Verify Setup

1. Open http://localhost:3000
2. Log in with your credentials
3. Look for floating chat icon (bottom-right corner)
4. Click the icon to open chat panel

## Test the Chatbot

Try these commands:

| Input | Expected Behavior |
|-------|-------------------|
| "Add a task to buy groceries" | Creates task, shows confirmation |
| "Show my tasks" | Lists all your tasks |
| "Mark 'buy groceries' as done" | Completes the task |
| "Delete 'buy groceries'" | Removes the task |
| "Who am I?" | Shows your email address |

## Troubleshooting

### Chat icon not visible

- **Check**: Are you logged in?
- **Check**: Is the session valid? Try logging out and back in.
- **Check**: Browser console for JavaScript errors.

### "I'm having trouble connecting" error

- **Check**: Is `COHERE_API_KEY` set correctly in `.env`?
- **Check**: Is the API key valid? Test at dashboard.cohere.com
- **Check**: Backend logs for detailed error messages.

### Tasks not appearing in chat

- **Check**: Are you using the same account in UI and chat?
- **Check**: Backend logs for tool execution errors.
- **Check**: Database connection is working.

### Conversation not persisting

- **Check**: Is localStorage available in browser?
- **Check**: Clear localStorage and try again.
- **Check**: Database tables `conversation` and `message` exist.

## API Testing (cURL)

Test the chat endpoint directly:

```bash
# Get a valid JWT token first (from browser dev tools or login endpoint)
TOKEN="your-jwt-token"
USER_ID="your-user-id"

# Send a chat message
curl -X POST "http://localhost:8000/api/${USER_ID}/chat" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{"message": "Show my tasks", "conversation_id": null}'
```

Expected response:
```json
{
  "conversation_id": 1,
  "response": "You have 3 tasks: ...",
  "tool_calls": [{"name": "list_tasks", ...}]
}
```

## Development Tips

### View Cohere API calls

Add logging to see what's being sent:

```python
# In cohere_client.py
import logging
logging.getLogger("cohere").setLevel(logging.DEBUG)
```

### Test tools in isolation

```python
# Python REPL
from app.ai.tools import add_task
from app.database import get_async_session

async def test():
    async with get_async_session() as db:
        result = await add_task(
            db=db,
            user_id="test-user",
            title="Test task"
        )
        print(result)

import asyncio
asyncio.run(test())
```

### Reset conversation

Clear localStorage in browser:
```javascript
localStorage.removeItem('chatbot_conversation_id');
```

Or delete from database:
```sql
DELETE FROM message WHERE user_id = 'your-user-id';
DELETE FROM conversation WHERE user_id = 'your-user-id';
```

## Next Steps

After basic setup is working:

1. Test all 5 tool operations
2. Test conversation persistence (refresh page)
3. Test error handling (invalid inputs)
4. Test concurrent operations (chat + UI simultaneously)
5. Verify existing Phase II features still work
