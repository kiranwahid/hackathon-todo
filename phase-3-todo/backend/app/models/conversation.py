"""
Conversation Model Module

Defines the Conversation SQLModel entity for chat session persistence.
Maps to 'conversation' table in PostgreSQL.
"""

from datetime import datetime
from typing import Optional

from sqlmodel import Field, SQLModel


class Conversation(SQLModel, table=True):
    """
    Conversation entity representing a chat session belonging to a user.

    Attributes:
        id: Auto-incrementing primary key
        user_id: References Better Auth user ID (from JWT sub claim)
        created_at: Immutable creation timestamp
        updated_at: Updated on every new message
    """
    __tablename__ = "conversation"

    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: str = Field(index=True, min_length=1)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
