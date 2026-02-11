"""
Message Model Module

Defines the Message SQLModel entity for chat message persistence.
Maps to 'message' table in PostgreSQL.
"""

from datetime import datetime
from typing import Optional

from sqlmodel import Field, SQLModel


class Message(SQLModel, table=True):
    """
    Message entity representing a single message in a conversation.

    Attributes:
        id: Auto-incrementing primary key
        conversation_id: Foreign key to conversation.id
        user_id: References Better Auth user ID (for security/isolation)
        role: Message sender role ('user' or 'assistant')
        content: Message text content
        created_at: Immutable creation timestamp
    """
    __tablename__ = "message"

    id: Optional[int] = Field(default=None, primary_key=True)
    conversation_id: int = Field(foreign_key="conversation.id", index=True)
    user_id: str = Field(index=True, min_length=1)
    role: str = Field(max_length=20)  # 'user' | 'assistant'
    content: str
    created_at: datetime = Field(default_factory=datetime.utcnow)
