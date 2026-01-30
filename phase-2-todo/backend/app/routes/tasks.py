"""
Tasks Router Module

Provides REST API endpoints for task CRUD operations.
All endpoints require JWT authentication and enforce user isolation.
"""

from datetime import datetime
from typing import Literal, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import asc, desc
from sqlalchemy.ext.asyncio import AsyncSession
from sqlmodel import select

from app.dependencies.auth import get_current_user
from app.dependencies.database import get_db
from app.models.task import Task
from app.schemas.task import TaskCreate, TaskListResponse, TaskRead, TaskUpdate


# Create router with /api prefix
# All task endpoints will be under /api/tasks
router = APIRouter(
    prefix="/api",
    tags=["Tasks"]
)


# ==============================================================================
# Phase 3: GET /api/tasks - Task Listing (T032-T038)
# ==============================================================================

@router.get(
    "/tasks",
    response_model=TaskListResponse,
    summary="List all tasks",
    description="Retrieve all tasks for the authenticated user with optional filtering and sorting."
)
async def list_tasks(
    status_filter: Optional[Literal["all", "pending", "completed"]] = Query(
        default="all",
        alias="status",
        description="Filter tasks by status"
    ),
    sort: Literal["createdAt", "title", "updatedAt"] = Query(
        default="createdAt",
        description="Sort field"
    ),
    order: Literal["asc", "desc"] = Query(
        default="desc",
        description="Sort order"
    ),
    db: AsyncSession = Depends(get_db),
    user_id: str = Depends(get_current_user)
) -> TaskListResponse:
    """
    List all tasks for the authenticated user.

    - **status**: Filter by task status (all, pending, completed)
    - **sort**: Sort by field (createdAt, title, updatedAt)
    - **order**: Sort direction (asc, desc)

    Returns tasks with aggregate counts for total, pending, and completed.
    """
    # Map sort parameter to model field
    sort_field_map = {
        "createdAt": Task.created_at,
        "title": Task.title,
        "updatedAt": Task.updated_at
    }
    sort_field = sort_field_map[sort]

    # Build base query with user isolation
    query = select(Task).where(Task.user_id == user_id)

    # Apply status filter
    if status_filter == "pending":
        query = query.where(Task.status == "pending")
    elif status_filter == "completed":
        query = query.where(Task.status == "completed")

    # Apply sorting
    if order == "asc":
        query = query.order_by(asc(sort_field))
    else:
        query = query.order_by(desc(sort_field))

    # Execute query
    result = await db.execute(query)
    tasks = result.scalars().all()

    # Calculate counts (from all user's tasks, not filtered)
    count_query = select(Task).where(Task.user_id == user_id)
    count_result = await db.execute(count_query)
    all_tasks = count_result.scalars().all()

    total = len(all_tasks)
    pending_count = sum(1 for t in all_tasks if t.status == "pending")
    completed_count = sum(1 for t in all_tasks if t.status == "completed")

    return TaskListResponse(
        tasks=[TaskRead.model_validate(task) for task in tasks],
        total=total,
        pending=pending_count,
        completed=completed_count
    )


# ==============================================================================
# Phase 4: POST /api/tasks - Task Creation (T039-T045)
# ==============================================================================

@router.post(
    "/tasks",
    response_model=TaskRead,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new task",
    description="Create a new task for the authenticated user."
)
async def create_task(
    task_data: TaskCreate,
    db: AsyncSession = Depends(get_db),
    user_id: str = Depends(get_current_user)
) -> TaskRead:
    """
    Create a new task.

    - **title**: Required task title (1-200 characters)
    - **description**: Optional task description (max 2000 characters)

    Returns the created task with 201 status code.
    """
    # Create task with defaults
    now = datetime.utcnow()
    task = Task(
        user_id=user_id,
        title=task_data.title,
        description=task_data.description,
        status="pending",
        created_at=now,
        updated_at=now,
        completed_at=None
    )

    # Persist to database
    db.add(task)
    await db.flush()  # Flush to get the generated ID
    await db.refresh(task)  # Refresh to get all fields

    return TaskRead.model_validate(task)


# ==============================================================================
# Phase 5: GET /api/tasks/{id} - Task Retrieval (T046-T049)
# ==============================================================================

@router.get(
    "/tasks/{task_id}",
    response_model=TaskRead,
    summary="Get a task by ID",
    description="Retrieve a single task by its ID. Returns 404 if not found or belongs to another user."
)
async def get_task(
    task_id: int,
    db: AsyncSession = Depends(get_db),
    user_id: str = Depends(get_current_user)
) -> TaskRead:
    """
    Get a single task by ID.

    Returns 404 Not Found if the task doesn't exist or belongs to a different user.
    This prevents user enumeration attacks.
    """
    # Query task by ID AND user_id for isolation
    query = select(Task).where(Task.id == task_id, Task.user_id == user_id)
    result = await db.execute(query)
    task = result.scalar_one_or_none()

    if task is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found"
        )

    return TaskRead.model_validate(task)


# ==============================================================================
# Phase 6: PATCH /api/tasks/{id} - Task Update (T050-T056)
# ==============================================================================

@router.patch(
    "/tasks/{task_id}",
    response_model=TaskRead,
    summary="Update a task",
    description="Update an existing task. All fields are optional for partial updates."
)
async def update_task(
    task_id: int,
    task_data: TaskUpdate,
    db: AsyncSession = Depends(get_db),
    user_id: str = Depends(get_current_user)
) -> TaskRead:
    """
    Update an existing task.

    - **title**: Optional new title (1-200 characters)
    - **description**: Optional new description (max 2000 characters)
    - **status**: Optional new status (pending or completed)

    When status changes to 'completed', completed_at is set to now.
    When status changes to 'pending', completed_at is cleared.
    """
    # Query task by ID AND user_id for isolation
    query = select(Task).where(Task.id == task_id, Task.user_id == user_id)
    result = await db.execute(query)
    task = result.scalar_one_or_none()

    if task is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found"
        )

    # Get update data, excluding unset fields
    update_data = task_data.model_dump(exclude_unset=True)

    # Apply updates
    for field, value in update_data.items():
        setattr(task, field, value)

    # Handle status transition logic
    if "status" in update_data:
        if update_data["status"] == "completed":
            task.completed_at = datetime.utcnow()
        elif update_data["status"] == "pending":
            task.completed_at = None

    # Always update updated_at
    task.updated_at = datetime.utcnow()

    # Persist changes
    await db.flush()
    await db.refresh(task)

    return TaskRead.model_validate(task)


# ==============================================================================
# Phase 7: DELETE /api/tasks/{id} - Task Deletion (T057-T060)
# ==============================================================================

@router.delete(
    "/tasks/{task_id}",
    summary="Delete a task",
    description="Delete a task by ID. Returns 404 if not found or belongs to another user."
)
async def delete_task(
    task_id: int,
    db: AsyncSession = Depends(get_db),
    user_id: str = Depends(get_current_user)
) -> dict:
    """
    Delete a task.

    Returns 404 Not Found if the task doesn't exist or belongs to a different user.
    Returns success message on successful deletion.
    """
    # Query task by ID AND user_id for isolation
    query = select(Task).where(Task.id == task_id, Task.user_id == user_id)
    result = await db.execute(query)
    task = result.scalar_one_or_none()

    if task is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found"
        )

    # Delete the task
    await db.delete(task)
    await db.flush()

    return {"message": "Task deleted successfully"}
