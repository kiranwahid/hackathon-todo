"""
Chat Schema Module

Pydantic models for chat request/response validation.
"""

from typing import Any, Optional

from pydantic import BaseModel, Field


class ChatRequest(BaseModel):
    """Request body for chat endpoint."""

    message: str = Field(
        ...,
        min_length=1,
        max_length=10000,
        description="User's message text"
    )
    conversation_id: Optional[int] = Field(
        default=None,
        description="Existing conversation ID to continue; null creates new conversation"
    )
    user_name: Optional[str] = Field(
        default=None,
        description="User's display name from frontend session"
    )
    user_email: Optional[str] = Field(
        default=None,
        description="User's email from frontend session"
    )


class ToolCallInfo(BaseModel):
    """Information about a tool call made during chat processing."""

    name: str = Field(..., description="Tool name")
    parameters: dict[str, Any] = Field(default_factory=dict, description="Tool parameters")
    result: dict[str, Any] = Field(default_factory=dict, description="Tool execution result")


class ChatResponse(BaseModel):
    """Response body for chat endpoint."""

    conversation_id: int = Field(..., description="ID of the conversation")
    response: str = Field(..., description="Assistant's text response")
    tool_calls: list[ToolCallInfo] = Field(
        default_factory=list,
        description="List of tools called during processing"
    )


class MessageOut(BaseModel):
    """Message output for history retrieval."""

    id: int
    role: str
    content: str
    created_at: str


class ConversationHistoryResponse(BaseModel):
    """Response for conversation history endpoint."""

    messages: list[MessageOut]
    total: int
    conversation_id: int
