/**
 * Better Auth Server Configuration
 *
 * This module configures the Better Auth server for JWT token generation.
 * Used by the API route handler to process auth requests.
 *
 * Uses PostgreSQL (Neon) for user storage.
 */

import { betterAuth } from "better-auth"
import { jwt } from "better-auth/plugins"
import { Pool } from "pg"

// PostgreSQL connection pool
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
})

export const auth = betterAuth({
  // Secret for encrypting private keys - must be consistent across restarts
  secret: process.env.BETTER_AUTH_SECRET || "development-secret-min-32-chars-long",

  // PostgreSQL database for auth
  database: pool,

  // Email and password authentication
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },

  // Session configuration - longer expiration
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days in seconds
    updateAge: 60 * 60 * 24, // Update session every 24 hours
    cookieCache: {
      enabled: true,
      maxAge: 60 * 5, // 5 minutes cache
    },
  },

  // Cookie settings for localhost
  advanced: {
    cookiePrefix: "better-auth",
    useSecureCookies: false, // false for localhost (http)
  },

  // Trust the host header for URL generation
  trustedOrigins: [
    "http://localhost:3000",
    "http://localhost:8000",
  ],

  // JWT plugin for token-based auth and JWKS endpoint
  plugins: [
    jwt(),
  ],
})

export type Session = typeof auth.$Infer.Session
export type User = typeof auth.$Infer.Session.user
