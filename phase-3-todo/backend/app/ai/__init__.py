"""
AI Integration Module (Phase III)

This module contains Cohere AI client initialization and tool definitions
for the Todo chatbot functionality.
"""

from app.ai.cohere_client import get_cohere_client, SYSTEM_PROMPT, COHERE_MODEL
from app.ai.tools import TOOL_SCHEMAS, execute_tool

__all__ = [
    "get_cohere_client",
    "SYSTEM_PROMPT",
    "COHERE_MODEL",
    "TOOL_SCHEMAS",
    "execute_tool",
]
