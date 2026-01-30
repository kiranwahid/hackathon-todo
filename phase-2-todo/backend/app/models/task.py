"""
Task Model Module

Defines the Task SQLModel entity for database persistence.
Maps to 'task' table in PostgreSQL.
"""

from datetime import datetime
from typing import Optional

from sqlmodel import Field, SQLModel


class Task(SQLModel, table=True):
    """
    Task entity representing a user's todo item.

    Attributes:
        id: Auto-incrementing primary key
        user_id: References Better Auth user ID (from JWT sub claim)
        title: Task title (required, 1-200 chars)
        description: Optional task description (max 2000 chars)
        status: Task status ('pending' or 'completed')
        priority: Task priority ('low', 'medium', 'high')
        due_date: Optional due date for the task
        category_id: Optional FK to Category
        sort_order: Order position for drag & drop
        created_at: Immutable creation timestamp
        updated_at: Updated on every modification
        completed_at: Set when status -> 'completed', cleared when -> 'pending'
    """
    __tablename__ = "task"

    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: str = Field(index=True, min_length=1)
    title: str = Field(max_length=200, min_length=1)
    description: Optional[str] = Field(default=None, max_length=2000)
    status: str = Field(default="pending")  # 'pending' | 'completed'
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    completed_at: Optional[datetime] = Field(default=None)
    # New fields - will be added via migration later
    # priority: str = Field(default="medium")
    # due_date: Optional[datetime] = Field(default=None)
    # category_id: Optional[int] = Field(default=None, foreign_key="category.id")
    # sort_order: int = Field(default=0)
