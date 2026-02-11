"""
Chat Router Module

Provides the AI chatbot endpoint for natural language task management.
"""

import json
import logging
from datetime import datetime
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.database import get_db
from app.dependencies.auth import get_current_user
from app.models.conversation import Conversation
from app.models.message import Message
from app.schemas.chat import (
    ChatRequest,
    ChatResponse,
    ToolCallInfo,
    ConversationHistoryResponse,
    MessageOut,
)
from app.ai.cohere_client import get_cohere_client, SYSTEM_PROMPT, COHERE_MODEL
from app.ai.tools import TOOL_SCHEMAS, execute_tool

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api", tags=["Chat"])

# Maximum messages to include in chat history
MAX_HISTORY_MESSAGES = 15


@router.post("/{user_id}/chat", response_model=ChatResponse)
async def chat(
    user_id: str,
    request: ChatRequest,
    current_user: str = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> ChatResponse:
    """
    Send a message to the AI chatbot and receive a response.

    The chatbot can execute tools to manage tasks on behalf of the user.
    Conversations are persisted for continuity across sessions.
    """
    # Validate user_id matches authenticated user
    if user_id != current_user:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Cannot access another user's chat"
        )

    try:
        # Get or create conversation
        conversation = await _get_or_create_conversation(
            db, current_user, request.conversation_id
        )

        # Load conversation history
        history = await _load_conversation_history(db, conversation.id)

        # Store user message
        user_message = Message(
            conversation_id=conversation.id,
            user_id=current_user,
            role="user",
            content=request.message,
            created_at=datetime.utcnow()
        )
        db.add(user_message)
        await db.flush()

        # Format history for Cohere
        chat_history = _format_history_for_cohere(history)

        # Call Cohere API
        cohere_client = get_cohere_client()
        tool_calls_info: list[ToolCallInfo] = []

        response = cohere_client.chat(
            model=COHERE_MODEL,
            message=request.message,
            chat_history=chat_history,
            preamble=SYSTEM_PROMPT,
            tools=TOOL_SCHEMAS,
        )

        # Handle tool calls if present
        if response.tool_calls:
            for tool_call in response.tool_calls:
                tool_name = tool_call.name
                # Parse parameters - Cohere returns them as a dict
                parameters = tool_call.parameters if hasattr(tool_call, 'parameters') else {}

                # Execute the tool
                result = await execute_tool(
                    tool_name=tool_name,
                    parameters=parameters,
                    db=db,
                    user_id=current_user,
                    user_name=request.user_name,
                    user_email=request.user_email,
                )

                tool_calls_info.append(ToolCallInfo(
                    name=tool_name,
                    parameters=parameters,
                    result=result
                ))

            # Build updated chat history with tool call and results
            updated_history = chat_history + [
                {"role": "USER", "message": request.message},
                {"role": "CHATBOT", "message": f"I'll help you with that. Let me check your tasks."},
                {"role": "USER", "message": f"Tool results: {[tc.result for tc in tool_calls_info]}"}
            ]

            # Make follow-up call to generate natural response
            response = cohere_client.chat(
                model=COHERE_MODEL,
                message="Based on the tool results above, provide a helpful response to the user.",
                chat_history=updated_history,
                preamble=SYSTEM_PROMPT,
            )

        # Extract final response text
        assistant_text = response.text or "I'm sorry, I couldn't process that request."

        # Store assistant message
        assistant_message = Message(
            conversation_id=conversation.id,
            user_id=current_user,
            role="assistant",
            content=assistant_text,
            created_at=datetime.utcnow()
        )
        db.add(assistant_message)

        # Update conversation timestamp
        conversation.updated_at = datetime.utcnow()
        await db.flush()

        return ChatResponse(
            conversation_id=conversation.id,
            response=assistant_text,
            tool_calls=tool_calls_info
        )

    except ValueError as e:
        # API key not set
        logger.error(f"Configuration error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Chat service is not configured. Please contact support."
        )
    except Exception as e:
        logger.exception("Chat endpoint error")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="I'm having trouble right now. Please try again."
        )


@router.get(
    "/{user_id}/conversations/{conversation_id}/messages",
    response_model=ConversationHistoryResponse
)
async def get_conversation_history(
    user_id: str,
    conversation_id: int,
    current_user: str = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
    limit: int = 50,
    offset: int = 0,
) -> ConversationHistoryResponse:
    """
    Retrieve message history for a conversation.

    Used by the frontend to restore chat history on page load.
    """
    # Validate user_id matches authenticated user
    if user_id != current_user:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Cannot access another user's chat"
        )

    # Verify conversation belongs to user
    query = select(Conversation).where(
        Conversation.id == conversation_id,
        Conversation.user_id == current_user
    )
    result = await db.execute(query)
    conversation = result.scalar_one_or_none()

    if not conversation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found"
        )

    # Clamp limit
    limit = min(max(1, limit), 100)

    # Get messages
    query = (
        select(Message)
        .where(Message.conversation_id == conversation_id)
        .order_by(Message.created_at.asc())
        .offset(offset)
        .limit(limit)
    )
    result = await db.execute(query)
    messages = result.scalars().all()

    # Get total count
    count_query = select(Message).where(Message.conversation_id == conversation_id)
    count_result = await db.execute(count_query)
    total = len(count_result.scalars().all())

    return ConversationHistoryResponse(
        messages=[
            MessageOut(
                id=m.id,
                role=m.role,
                content=m.content,
                created_at=m.created_at.isoformat() if m.created_at else ""
            )
            for m in messages
        ],
        total=total,
        conversation_id=conversation_id
    )


# =============================================================================
# Helper Functions
# =============================================================================

async def _get_or_create_conversation(
    db: AsyncSession,
    user_id: str,
    conversation_id: int | None
) -> Conversation:
    """Get existing conversation or create a new one."""
    if conversation_id:
        query = select(Conversation).where(
            Conversation.id == conversation_id,
            Conversation.user_id == user_id
        )
        result = await db.execute(query)
        conversation = result.scalar_one_or_none()

        if conversation:
            return conversation

        # Conversation not found or doesn't belong to user - create new
        logger.warning(f"Conversation {conversation_id} not found for user {user_id}")

    # Create new conversation
    conversation = Conversation(
        user_id=user_id,
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow()
    )
    db.add(conversation)
    await db.flush()
    await db.refresh(conversation)

    logger.info(f"Created new conversation {conversation.id} for user {user_id}")
    return conversation


async def _load_conversation_history(
    db: AsyncSession,
    conversation_id: int
) -> list[Message]:
    """Load the most recent messages from a conversation."""
    query = (
        select(Message)
        .where(Message.conversation_id == conversation_id)
        .order_by(Message.created_at.desc())
        .limit(MAX_HISTORY_MESSAGES)
    )
    result = await db.execute(query)
    messages = list(result.scalars().all())

    # Reverse to get chronological order
    messages.reverse()
    return messages


def _format_history_for_cohere(messages: list[Message]) -> list[dict[str, str]]:
    """Format message history for Cohere chat API."""
    history = []
    for msg in messages:
        role = "USER" if msg.role == "user" else "CHATBOT"
        history.append({
            "role": role,
            "message": msg.content
        })
    return history
