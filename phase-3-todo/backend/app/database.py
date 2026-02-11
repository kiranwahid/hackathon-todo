"""
Database Configuration Module

Provides async database engine, session factory, and initialization utilities
for PostgreSQL via asyncpg.
"""

from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from sqlmodel import SQLModel

from app.config import settings


# Create async engine for PostgreSQL
# Using asyncpg driver for async operations
engine = create_async_engine(
    settings.DATABASE_URL,
    echo=False,  # Set to True for SQL query logging in development
    future=True,
    pool_pre_ping=True,  # Enable connection health checks
    pool_size=5,
    max_overflow=10
)

# Async session factory
# Creates new database sessions for each request
async_session = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autocommit=False,
    autoflush=False
)


async def init_db() -> None:
    """
    Initialize database tables.

    Creates all SQLModel tables if they don't exist.
    Called on application startup via lifespan context manager.
    """
    # Import models to ensure they're registered with SQLModel.metadata
    from app.models import Task, Category, Conversation, Message  # noqa: F401

    async with engine.begin() as conn:
        await conn.run_sync(SQLModel.metadata.create_all)


async def get_db() -> AsyncSession:
    """
    Database session dependency.

    Yields an async database session for route handlers.
    Automatically handles session lifecycle (commit/rollback/close).

    Usage:
        @router.get("/items")
        async def get_items(db: AsyncSession = Depends(get_db)):
            ...
    """
    async with async_session() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()
