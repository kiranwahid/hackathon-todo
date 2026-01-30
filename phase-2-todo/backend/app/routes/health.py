"""
Health Check Router

Provides a simple health check endpoint for monitoring and load balancer checks.
No authentication required.
"""

from datetime import datetime, timezone
from fastapi import APIRouter

router = APIRouter(tags=["Health"])


@router.get("/health")
async def health_check() -> dict:
    """
    Health check endpoint.

    Returns the current server status and timestamp.
    Used by load balancers and monitoring systems.

    Returns:
        dict: Health status with timestamp
    """
    return {
        "status": "ok",
        "timestamp": datetime.now(timezone.utc).isoformat()
    }
