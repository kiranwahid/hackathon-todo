/**
 * Better Auth Server Configuration
 *
 * This module configures the Better Auth server for JWT token generation.
 * Used by the API route handler to process auth requests.
 */

import { betterAuth } from "better-auth"
import { jwt } from "better-auth/plugins"
import Database from "better-sqlite3"

export const auth = betterAuth({
  // SQLite database for auth (simpler config per docs)
  database: new Database("./auth.db"),

  // Email and password authentication
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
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
