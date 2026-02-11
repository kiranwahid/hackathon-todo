"""
Cohere Tool Definitions Module

Defines the 5 task management tools in Cohere-compatible format
and their executor functions.
"""

import json
import logging
from datetime import datetime
from typing import Any

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.task import Task

logger = logging.getLogger(__name__)


# =============================================================================
# Tool Schema Definitions (Cohere Format)
# =============================================================================

ADD_TASK_SCHEMA = {
    "name": "add_task",
    "description": "Create a new task for the user. Use this when the user wants to add, create, or remember something.",
    "parameter_definitions": {
        "title": {
            "type": "str",
            "description": "The title of the task to create (required)",
            "required": True
        },
        "description": {
            "type": "str",
            "description": "Optional description or details for the task",
            "required": False
        }
    }
}

LIST_TASKS_SCHEMA = {
    "name": "list_tasks",
    "description": "List the user's tasks. Can filter by status. Use this when the user wants to see, show, view, or check their tasks.",
    "parameter_definitions": {
        "status": {
            "type": "str",
            "description": "Filter by status: 'pending', 'completed', or 'all' (default: 'all')",
            "required": False
        }
    }
}

COMPLETE_TASK_SCHEMA = {
    "name": "complete_task",
    "description": "Mark a task as completed. Use this when the user wants to complete, finish, mark done, or check off a task.",
    "parameter_definitions": {
        "task_id": {
            "type": "int",
            "description": "The ID of the task to complete (if known)",
            "required": False
        },
        "title": {
            "type": "str",
            "description": "The title of the task to complete (for fuzzy matching)",
            "required": False
        }
    }
}

DELETE_TASK_SCHEMA = {
    "name": "delete_task",
    "description": "Delete a task permanently. Use this when the user wants to delete, remove, or get rid of a task.",
    "parameter_definitions": {
        "task_id": {
            "type": "int",
            "description": "The ID of the task to delete (if known)",
            "required": False
        },
        "title": {
            "type": "str",
            "description": "The title of the task to delete (for fuzzy matching)",
            "required": False
        }
    }
}

UPDATE_TASK_SCHEMA = {
    "name": "update_task",
    "description": "Update a task's title or description. Use this when the user wants to rename, change, edit, or modify a task.",
    "parameter_definitions": {
        "task_id": {
            "type": "int",
            "description": "The ID of the task to update (if known)",
            "required": False
        },
        "title": {
            "type": "str",
            "description": "The current title of the task to update (for finding it)",
            "required": False
        },
        "new_title": {
            "type": "str",
            "description": "The new title for the task",
            "required": False
        },
        "new_description": {
            "type": "str",
            "description": "The new description for the task",
            "required": False
        }
    }
}

GET_USER_INFO_SCHEMA = {
    "name": "get_user_info",
    "description": "Get information about the current user. Use this when the user asks 'who am i', their name, email, or identity.",
    "parameter_definitions": {}
}

# Combined list of all tool schemas
TOOL_SCHEMAS = [
    ADD_TASK_SCHEMA,
    LIST_TASKS_SCHEMA,
    COMPLETE_TASK_SCHEMA,
    DELETE_TASK_SCHEMA,
    UPDATE_TASK_SCHEMA,
    GET_USER_INFO_SCHEMA,
]


# =============================================================================
# Tool Executor Functions
# =============================================================================

async def get_user_info(
    db: AsyncSession,
    user_id: str,
    user_name: str | None = None,
    user_email: str | None = None,
) -> dict[str, Any]:
    """Get current user's information from the database or frontend session."""
    logger.info(f"get_user_info: Getting info for user {user_id}")

    # Use frontend-provided user info if available (works in mock auth mode too)
    if user_name or user_email:
        name = user_name or "Unknown"
        email = user_email or "Unknown"
        return {
            "success": True,
            "name": name,
            "email": email,
            "user_id": user_id,
            "message": f"You are {name} ({email})"
        }

    # Try to get user info from the user table directly
    try:
        from sqlalchemy import text
        user_result = await db.execute(
            text('SELECT name, email FROM "user" WHERE id = :user_id'),
            {"user_id": user_id}
        )
        user_row = user_result.fetchone()

        if user_row:
            return {
                "success": True,
                "name": user_row[0],
                "email": user_row[1],
                "user_id": user_id,
                "message": f"You are {user_row[0]} ({user_row[1]})"
            }
    except Exception as e:
        logger.warning(f"Could not fetch user info: {e}")

    # Fallback if user table not accessible
    return {
        "success": True,
        "user_id": user_id,
        "message": f"You are logged in with user ID: {user_id}"
    }


async def add_task(
    db: AsyncSession,
    user_id: str,
    title: str,
    description: str | None = None
) -> dict[str, Any]:
    """Create a new task for the user."""
    logger.info(f"add_task: Creating task '{title}' for user {user_id}")

    task = Task(
        user_id=user_id,
        title=title,
        description=description,
        status="pending",
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow()
    )
    db.add(task)
    await db.flush()
    await db.refresh(task)

    return {
        "success": True,
        "task_id": task.id,
        "title": task.title,
        "message": f"Created task: {task.title}"
    }


async def list_tasks(
    db: AsyncSession,
    user_id: str,
    status: str | None = None
) -> dict[str, Any]:
    """List tasks for the user, optionally filtered by status."""
    logger.info(f"list_tasks: Listing tasks for user {user_id}, status={status}")

    query = select(Task).where(Task.user_id == user_id)

    if status and status.lower() in ("pending", "completed"):
        query = query.where(Task.status == status.lower())

    query = query.order_by(Task.created_at.desc())
    result = await db.execute(query)
    tasks = result.scalars().all()

    task_list = [
        {
            "id": t.id,
            "title": t.title,
            "description": t.description,
            "status": t.status,
            "created_at": t.created_at.isoformat() if t.created_at else None
        }
        for t in tasks
    ]

    return {
        "success": True,
        "tasks": task_list,
        "count": len(task_list),
        "message": f"Found {len(task_list)} task(s)"
    }


async def complete_task(
    db: AsyncSession,
    user_id: str,
    task_id: int | None = None,
    title: str | None = None
) -> dict[str, Any]:
    """Mark a task as completed."""
    logger.info(f"complete_task: user={user_id}, task_id={task_id}, title={title}")

    task = await _find_task(db, user_id, task_id, title)
    if not task:
        return {
            "success": False,
            "error": "Task not found",
            "message": "Sorry, I couldn't find that task. Would you like to see your current tasks?"
        }

    task.status = "completed"
    task.completed_at = datetime.utcnow()
    task.updated_at = datetime.utcnow()
    await db.flush()

    return {
        "success": True,
        "task_id": task.id,
        "title": task.title,
        "status": "completed",
        "message": f"Completed task: {task.title}"
    }


async def delete_task(
    db: AsyncSession,
    user_id: str,
    task_id: int | None = None,
    title: str | None = None
) -> dict[str, Any]:
    """Delete a task."""
    logger.info(f"delete_task: user={user_id}, task_id={task_id}, title={title}")

    task = await _find_task(db, user_id, task_id, title)
    if not task:
        return {
            "success": False,
            "error": "Task not found",
            "message": "Sorry, I couldn't find that task. Would you like to see your current tasks?"
        }

    task_title = task.title
    task_id_deleted = task.id
    await db.delete(task)
    await db.flush()

    return {
        "success": True,
        "task_id": task_id_deleted,
        "title": task_title,
        "deleted": True,
        "message": f"Deleted task: {task_title}"
    }


async def update_task(
    db: AsyncSession,
    user_id: str,
    task_id: int | None = None,
    title: str | None = None,
    new_title: str | None = None,
    new_description: str | None = None
) -> dict[str, Any]:
    """Update a task's title or description."""
    logger.info(f"update_task: user={user_id}, task_id={task_id}, title={title}")

    task = await _find_task(db, user_id, task_id, title)
    if not task:
        return {
            "success": False,
            "error": "Task not found",
            "message": "Sorry, I couldn't find that task. Would you like to see your current tasks?"
        }

    if new_title:
        task.title = new_title
    if new_description is not None:
        task.description = new_description

    task.updated_at = datetime.utcnow()
    await db.flush()

    return {
        "success": True,
        "task_id": task.id,
        "title": task.title,
        "description": task.description,
        "updated": True,
        "message": f"Updated task: {task.title}"
    }


# =============================================================================
# Helper Functions
# =============================================================================

async def _find_task(
    db: AsyncSession,
    user_id: str,
    task_id: int | None = None,
    title: str | None = None
) -> Task | None:
    """Find a task by ID or title (case-insensitive partial match)."""
    if task_id:
        query = select(Task).where(
            Task.id == task_id,
            Task.user_id == user_id
        )
        result = await db.execute(query)
        return result.scalar_one_or_none()

    if title:
        # Try exact match first
        query = select(Task).where(
            Task.user_id == user_id,
            Task.title.ilike(title)
        )
        result = await db.execute(query)
        task = result.scalar_one_or_none()
        if task:
            return task

        # Try partial match
        query = select(Task).where(
            Task.user_id == user_id,
            Task.title.ilike(f"%{title}%")
        )
        result = await db.execute(query)
        return result.scalars().first()

    return None


# =============================================================================
# Tool Dispatcher
# =============================================================================

async def execute_tool(
    tool_name: str,
    parameters: dict[str, Any],
    db: AsyncSession,
    user_id: str,
    user_name: str | None = None,
    user_email: str | None = None,
) -> dict[str, Any]:
    """
    Execute a tool by name with the given parameters.

    Args:
        tool_name: Name of the tool to execute
        parameters: Tool parameters from Cohere
        db: Database session
        user_id: Authenticated user ID
        user_name: User's display name from frontend session
        user_email: User's email from frontend session

    Returns:
        Tool execution result as a dictionary
    """
    logger.info(f"execute_tool: {tool_name} with params {parameters}")

    tool_map = {
        "add_task": add_task,
        "list_tasks": list_tasks,
        "complete_task": complete_task,
        "delete_task": delete_task,
        "update_task": update_task,
        "get_user_info": get_user_info,
    }

    tool_func = tool_map.get(tool_name)
    if not tool_func:
        return {
            "success": False,
            "error": f"Unknown tool: {tool_name}"
        }

    try:
        # Filter parameters to only include non-None values
        filtered_params = {k: v for k, v in parameters.items() if v is not None}
        # Pass user info to get_user_info tool
        if tool_name == "get_user_info":
            filtered_params["user_name"] = user_name
            filtered_params["user_email"] = user_email
        result = await tool_func(db=db, user_id=user_id, **filtered_params)
        return result
    except Exception as e:
        logger.exception(f"Tool execution error: {tool_name}")
        return {
            "success": False,
            "error": str(e),
            "message": "Sorry, something went wrong. Please try again."
        }
