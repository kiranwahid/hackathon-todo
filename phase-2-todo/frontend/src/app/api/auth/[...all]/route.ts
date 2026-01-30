/**
 * Better Auth API Route Handler
 *
 * Handles all auth-related API requests:
 * - POST /api/auth/sign-up/email
 * - POST /api/auth/sign-in/email
 * - POST /api/auth/sign-out
 * - GET /api/auth/session
 * - GET /api/auth/jwks (for JWT verification)
 */

import { auth } from "@/lib/auth-server"
import { toNextJsHandler } from "better-auth/next-js"

export const { GET, POST } = toNextJsHandler(auth)
