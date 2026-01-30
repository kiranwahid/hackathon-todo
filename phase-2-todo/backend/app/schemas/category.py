"""
Category Schemas Module

Defines Pydantic schemas for Category request/response validation.
"""

from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, Field


class CategoryCreate(BaseModel):
    """
    Schema for creating a new category.
    """
    name: str = Field(..., min_length=1, max_length=50)
    color: Optional[str] = Field(default="#6366f1", max_length=7, pattern="^#[0-9A-Fa-f]{6}$")


class CategoryUpdate(BaseModel):
    """
    Schema for updating an existing category.
    """
    name: Optional[str] = Field(default=None, min_length=1, max_length=50)
    color: Optional[str] = Field(default=None, max_length=7, pattern="^#[0-9A-Fa-f]{6}$")


class CategoryRead(BaseModel):
    """
    Schema for category response.
    """
    id: int
    user_id: str
    name: str
    color: str
    created_at: datetime

    class Config:
        from_attributes = True


class CategoryListResponse(BaseModel):
    """
    Schema for category list response.
    """
    categories: List[CategoryRead]
    total: int
