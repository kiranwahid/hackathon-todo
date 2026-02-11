"""
Application Configuration Module

Uses pydantic-settings for environment variable management.
All sensitive configuration is loaded from environment variables or .env file.
"""

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """
    Application settings loaded from environment variables.

    Attributes:
        DATABASE_URL: PostgreSQL connection string (async format: postgresql+asyncpg://...)
        NEXT_PUBLIC_APP_URL: Better Auth frontend URL for JWKS endpoint
        FRONTEND_URL: Frontend origin for CORS configuration
        DEV_MODE: Enable development mode features (X-Dev-User-Id header bypass)
        COHERE_API_KEY: API key for Cohere AI integration (Phase III chatbot)
    """
    DATABASE_URL: str
    NEXT_PUBLIC_APP_URL: str = "http://localhost:3000"
    FRONTEND_URL: str = "http://localhost:3000"
    DEV_MODE: bool = False
    COHERE_API_KEY: str = ""  # Required for AI chatbot; set in .env

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        extra = "ignore"


# Global settings instance
settings = Settings()
