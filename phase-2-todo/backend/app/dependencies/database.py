"""
Database Dependencies Module

Re-exports the get_db dependency from the database module for cleaner imports.
"""

from app.database import get_db

__all__ = ["get_db"]
