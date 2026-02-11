"""
Category Model Module

Defines the Category SQLModel entity for task categorization.
Maps to 'category' table in PostgreSQL.
"""

from datetime import datetime
from typing import Optional

from sqlmodel import Field, SQLModel


class Category(SQLModel, table=True):
    """
    Category entity for organizing tasks.

    Attributes:
        id: Auto-incrementing primary key
        user_id: References Better Auth user ID (from JWT sub claim)
        name: Category name (required, 1-50 chars)
        color: Hex color code for category badge
        created_at: Immutable creation timestamp
    """
    __tablename__ = "category"

    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: str = Field(index=True, min_length=1)
    name: str = Field(max_length=50, min_length=1)
    color: str = Field(default="#6366f1", max_length=7)  # Default indigo
    created_at: datetime = Field(default_factory=datetime.utcnow)
