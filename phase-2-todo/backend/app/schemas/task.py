"""
Task Schemas Module

Defines Pydantic schemas for Task request/response validation.
Separate from SQLModel entity to maintain clean API contracts.
"""

from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, Field


class TaskCreate(BaseModel):
    """
    Schema for creating a new task.

    Attributes:
        title: Required task title (1-200 characters)
        description: Optional task description (max 2000 characters)
    """
    title: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = Field(default=None, max_length=2000)


class TaskUpdate(BaseModel):
    """
    Schema for updating an existing task.

    All fields are optional for partial updates.
    """
    title: Optional[str] = Field(default=None, min_length=1, max_length=200)
    description: Optional[str] = Field(default=None, max_length=2000)
    status: Optional[str] = Field(default=None, pattern="^(pending|completed)$")


class TaskRead(BaseModel):
    """
    Schema for task response.

    Includes all task fields for API responses.
    Uses from_attributes=True for ORM mode compatibility.
    """
    id: int
    user_id: str
    title: str
    description: Optional[str]
    status: str
    created_at: datetime
    updated_at: datetime
    completed_at: Optional[datetime]
    # Future fields (after migration)
    priority: str = "medium"
    due_date: Optional[datetime] = None
    category_id: Optional[int] = None
    sort_order: int = 0

    class Config:
        from_attributes = True


class TaskListResponse(BaseModel):
    """
    Schema for task list response with counts.

    Includes the list of tasks and aggregate counts
    for frontend display (total, pending, completed).
    """
    tasks: List[TaskRead]
    total: int
    pending: int
    completed: int
