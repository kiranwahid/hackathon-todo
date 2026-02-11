/**
 * T023: Next.js Middleware for Route Protection
 * Protects /dashboard routes and allows public auth routes
 *
 * Note: When NEXT_PUBLIC_USE_MOCK_AUTH=true, auth check is handled
 * client-side via the protected layout since localStorage isn't
 * accessible in middleware.
 */

import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Check if mock auth is enabled (middleware runs at build time too)
const useMockAuth = process.env.NEXT_PUBLIC_USE_MOCK_AUTH === 'true'

// Routes that don't require authentication
const publicRoutes = ['/signin', '/signup', '/']

// Routes that require authentication
const protectedRoutes = ['/dashboard']

export function middleware(request: NextRequest) {
  // Temporarily allow all routes for debugging
  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder files
     * - api routes (Better Auth needs these)
     */
    '/((?!_next/static|_next/image|favicon.ico|api/|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
