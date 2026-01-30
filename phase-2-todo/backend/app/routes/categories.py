"""
Categories Router Module

Provides REST API endpoints for category CRUD operations.
All endpoints require JWT authentication and enforce user isolation.
"""

from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlmodel import select

from app.dependencies.auth import get_current_user
from app.dependencies.database import get_db
from app.models.category import Category
from app.schemas.category import CategoryCreate, CategoryListResponse, CategoryRead, CategoryUpdate


router = APIRouter(
    prefix="/api",
    tags=["Categories"]
)


@router.get(
    "/categories",
    response_model=CategoryListResponse,
    summary="List all categories",
    description="Retrieve all categories for the authenticated user."
)
async def list_categories(
    db: AsyncSession = Depends(get_db),
    user_id: str = Depends(get_current_user)
) -> CategoryListResponse:
    """List all categories for the authenticated user."""
    query = select(Category).where(Category.user_id == user_id).order_by(Category.name)
    result = await db.execute(query)
    categories = result.scalars().all()

    return CategoryListResponse(
        categories=[CategoryRead.model_validate(cat) for cat in categories],
        total=len(categories)
    )


@router.post(
    "/categories",
    response_model=CategoryRead,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new category",
    description="Create a new category for the authenticated user."
)
async def create_category(
    category_data: CategoryCreate,
    db: AsyncSession = Depends(get_db),
    user_id: str = Depends(get_current_user)
) -> CategoryRead:
    """Create a new category."""
    category = Category(
        user_id=user_id,
        name=category_data.name,
        color=category_data.color or "#6366f1",
        created_at=datetime.utcnow()
    )

    db.add(category)
    await db.flush()
    await db.refresh(category)

    return CategoryRead.model_validate(category)


@router.get(
    "/categories/{category_id}",
    response_model=CategoryRead,
    summary="Get a category by ID",
    description="Retrieve a single category by its ID."
)
async def get_category(
    category_id: int,
    db: AsyncSession = Depends(get_db),
    user_id: str = Depends(get_current_user)
) -> CategoryRead:
    """Get a category by ID."""
    query = select(Category).where(Category.id == category_id, Category.user_id == user_id)
    result = await db.execute(query)
    category = result.scalar_one_or_none()

    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found"
        )

    return CategoryRead.model_validate(category)


@router.patch(
    "/categories/{category_id}",
    response_model=CategoryRead,
    summary="Update a category",
    description="Update an existing category."
)
async def update_category(
    category_id: int,
    category_data: CategoryUpdate,
    db: AsyncSession = Depends(get_db),
    user_id: str = Depends(get_current_user)
) -> CategoryRead:
    """Update a category."""
    query = select(Category).where(Category.id == category_id, Category.user_id == user_id)
    result = await db.execute(query)
    category = result.scalar_one_or_none()

    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found"
        )

    # Update fields
    update_data = category_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(category, field, value)

    db.add(category)
    await db.flush()
    await db.refresh(category)

    return CategoryRead.model_validate(category)


@router.delete(
    "/categories/{category_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete a category",
    description="Delete a category. Tasks with this category will have category_id set to null."
)
async def delete_category(
    category_id: int,
    db: AsyncSession = Depends(get_db),
    user_id: str = Depends(get_current_user)
) -> None:
    """Delete a category."""
    query = select(Category).where(Category.id == category_id, Category.user_id == user_id)
    result = await db.execute(query)
    category = result.scalar_one_or_none()

    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found"
        )

    # Clear category_id from tasks (set to null)
    from app.models.task import Task
    task_query = select(Task).where(Task.category_id == category_id, Task.user_id == user_id)
    task_result = await db.execute(task_query)
    tasks = task_result.scalars().all()
    for task in tasks:
        task.category_id = None
        db.add(task)

    await db.delete(category)
