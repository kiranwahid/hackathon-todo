"""
Authentication Dependencies Module

Provides JWT verification using Better Auth's JWKS endpoint.
Uses Ed25519 (EdDSA) algorithm for signature verification.
"""

import time
from typing import Optional

import httpx
import jwt
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PublicKey
from cryptography.hazmat.primitives.serialization import load_pem_public_key
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

from app.config import settings


# HTTP Bearer token scheme for Swagger UI
# auto_error=False allows dev mode bypass without Bearer token
security = HTTPBearer(auto_error=False)

# Global JWKS cache
_jwks_cache: Optional[dict] = None
_jwks_cache_time: float = 0
JWKS_CACHE_TTL = 3600  # Cache JWKS for 1 hour


async def fetch_jwks() -> dict:
    """
    Fetch JWKS (JSON Web Key Set) from Better Auth endpoint.

    Returns:
        dict: JWKS containing public keys for JWT verification

    Raises:
        HTTPException: 503 if JWKS endpoint is unreachable
    """
    global _jwks_cache, _jwks_cache_time

    # Return cached JWKS if still valid
    current_time = time.time()
    if _jwks_cache is not None and (current_time - _jwks_cache_time) < JWKS_CACHE_TTL:
        return _jwks_cache

    # Fetch fresh JWKS
    jwks_url = f"{settings.NEXT_PUBLIC_APP_URL}/api/auth/jwks"

    try:
        async with httpx.AsyncClient() as client:
            response = await client.get(jwks_url, timeout=10.0)
            response.raise_for_status()
            jwks = response.json()

            # Update cache
            _jwks_cache = jwks
            _jwks_cache_time = current_time

            return jwks
    except httpx.HTTPError as e:
        # If we have a cached version, return it even if expired (graceful degradation)
        if _jwks_cache is not None:
            return _jwks_cache
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Unable to fetch JWKS from authentication server: {str(e)}"
        )


def invalidate_jwks_cache() -> None:
    """Invalidate the JWKS cache to force a refresh on next request."""
    global _jwks_cache, _jwks_cache_time
    _jwks_cache = None
    _jwks_cache_time = 0


def get_public_key_from_jwks(jwks: dict, kid: Optional[str] = None) -> Ed25519PublicKey:
    """
    Extract Ed25519 public key from JWKS.

    Args:
        jwks: JSON Web Key Set
        kid: Key ID to find (optional, uses first key if not specified)

    Returns:
        Ed25519PublicKey: Public key for JWT verification

    Raises:
        HTTPException: 401 if no suitable key found
    """
    keys = jwks.get("keys", [])

    if not keys:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="No keys found in JWKS"
        )

    # Find the key by kid or use the first one
    key_data = None
    for key in keys:
        if kid is None or key.get("kid") == kid:
            key_data = key
            break

    if key_data is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Key with kid '{kid}' not found in JWKS"
        )

    # Better Auth uses "OKP" (Octet Key Pair) for Ed25519
    if key_data.get("kty") != "OKP" or key_data.get("crv") != "Ed25519":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Unsupported key type in JWKS"
        )

    # Get the public key from the 'x' parameter (base64url encoded)
    import base64

    x = key_data.get("x")
    if not x:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing 'x' parameter in JWKS key"
        )

    # Decode base64url to bytes
    # Add padding if needed
    padding = 4 - len(x) % 4
    if padding != 4:
        x += "=" * padding

    try:
        public_key_bytes = base64.urlsafe_b64decode(x)
        public_key = Ed25519PublicKey.from_public_bytes(public_key_bytes)
        return public_key
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Failed to decode public key: {str(e)}"
        )


async def decode_jwt(token: str) -> dict:
    """
    Decode and verify a JWT token using JWKS.

    Args:
        token: JWT token string

    Returns:
        dict: Decoded JWT payload

    Raises:
        HTTPException: 401 for invalid/expired tokens
    """
    try:
        # First, decode header to get kid
        unverified_header = jwt.get_unverified_header(token)
        kid = unverified_header.get("kid")
        alg = unverified_header.get("alg")

        # Verify algorithm is EdDSA (Ed25519)
        if alg != "EdDSA":
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail=f"Unsupported JWT algorithm: {alg}"
            )

        # Fetch JWKS and get public key
        jwks = await fetch_jwks()
        public_key = get_public_key_from_jwks(jwks, kid)

        # Decode and verify the token
        # Audience is the frontend URL (issuer of the token)
        payload = jwt.decode(
            token,
            public_key,
            algorithms=["EdDSA"],
            audience=settings.NEXT_PUBLIC_APP_URL,
            options={
                "verify_signature": True,
                "verify_exp": True,
                "verify_iat": True,
                "require": ["sub", "exp", "iat"]
            }
        )

        return payload

    except jwt.ExpiredSignatureError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token has expired"
        )
    except jwt.InvalidTokenError as e:
        # Invalidate cache and retry once in case keys were rotated
        invalidate_jwks_cache()
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Invalid token: {str(e)}"
        )


from fastapi import Header


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    x_dev_user_id: str | None = Header(None, alias="X-Dev-User-Id")
) -> str:
    """
    Dependency to extract and verify the current user from JWT.

    In development mode (DEV_MODE=true), accepts X-Dev-User-Id header
    for testing without JWT infrastructure.

    Args:
        credentials: HTTP Bearer credentials from Authorization header
        x_dev_user_id: Optional development-only user ID header

    Returns:
        str: User ID from JWT 'sub' claim or dev header

    Raises:
        HTTPException: 401 for missing/invalid credentials
    """
    # Development mode bypass - only when DEV_MODE setting is enabled
    if settings.DEV_MODE and x_dev_user_id:
        return x_dev_user_id

    if credentials is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing authentication credentials",
            headers={"WWW-Authenticate": "Bearer"}
        )

    token = credentials.credentials
    payload = await decode_jwt(token)

    # Extract user ID from 'sub' claim
    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token missing 'sub' claim"
        )

    return user_id
