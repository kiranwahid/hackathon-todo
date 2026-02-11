"""
FastAPI Backend Application Entry Point

Main application module that configures:
- FastAPI app instance with metadata
- CORS middleware for frontend communication
- Router registration
- Database initialization on startup
- Global exception handlers
- OpenAPI security scheme
"""

import logging
from contextlib import asynccontextmanager

import jwt
from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy.exc import SQLAlchemyError

from app.config import settings
from app.database import init_db
from app.routes.health import router as health_router
from app.routes.tasks import router as tasks_router
from app.routes.categories import router as categories_router
from app.routes.chat import router as chat_router


# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Application lifespan context manager.

    Handles startup and shutdown events.
    - On startup: Initialize database tables
    - On shutdown: Cleanup resources
    """
    # Startup: Initialize database
    await init_db()
    logger.info("Database initialized successfully")
    yield
    # Shutdown: Add cleanup logic here if needed
    logger.info("Application shutdown")


# Create FastAPI application instance with OpenAPI security scheme
app = FastAPI(
    title="Todo Web App API",
    description="FastAPI backend for the Todo Web App with JWT authentication and PostgreSQL persistence",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
    # OpenAPI security scheme for Swagger UI (T064)
    openapi_tags=[
        {
            "name": "Health",
            "description": "Health check endpoints"
        },
        {
            "name": "Tasks",
            "description": "Task CRUD operations (requires authentication)"
        }
    ]
)


# ==============================================================================
# Phase 9: Global Exception Handlers (T061-T063)
# ==============================================================================

@app.exception_handler(jwt.PyJWTError)
async def jwt_exception_handler(request: Request, exc: jwt.PyJWTError) -> JSONResponse:
    """
    Handle JWT-related errors (T061).

    Returns 401 Unauthorized for any JWT validation failures.
    """
    logger.warning(f"JWT validation error: {str(exc)}")
    return JSONResponse(
        status_code=status.HTTP_401_UNAUTHORIZED,
        content={
            "message": "Invalid or expired token",
            "code": "UNAUTHORIZED",
            "details": {}
        },
        headers={"WWW-Authenticate": "Bearer"}
    )


@app.exception_handler(SQLAlchemyError)
async def sqlalchemy_exception_handler(request: Request, exc: SQLAlchemyError) -> JSONResponse:
    """
    Handle SQLAlchemy database errors (T062).

    Returns 500 Internal Server Error with sanitized message.
    Details are logged but not exposed to client for security.
    """
    logger.error(f"Database error: {str(exc)}")
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "message": "An internal database error occurred",
            "code": "INTERNAL_ERROR",
            "details": {}
        }
    )


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError) -> JSONResponse:
    """
    Handle Pydantic validation errors (T063).

    Returns 400 Bad Request with structured error details.
    """
    errors = {}
    for error in exc.errors():
        loc = error.get("loc", [])
        # Build field path (skip "body" prefix if present)
        field_parts = [str(part) for part in loc if part != "body"]
        field = ".".join(field_parts) if field_parts else "unknown"

        if field not in errors:
            errors[field] = []
        errors[field].append(error.get("msg", "Validation error"))

    logger.warning(f"Validation error: {errors}")
    return JSONResponse(
        status_code=status.HTTP_400_BAD_REQUEST,
        content={
            "message": "Validation error",
            "code": "VALIDATION_ERROR",
            "details": errors
        }
    )


# Configure CORS middleware
# Allows frontend at FRONTEND_URL to make authenticated requests
app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(health_router)
app.include_router(tasks_router)
app.include_router(categories_router)
app.include_router(chat_router)  # Phase III: AI Chatbot


# Development server entry point
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True
    )
