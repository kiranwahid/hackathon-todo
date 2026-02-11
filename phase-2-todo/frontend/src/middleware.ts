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
  const { pathname } = request.nextUrl

  // When using mock auth, skip server-side auth checks
  // Auth is handled client-side in the protected layout
  if (useMockAuth) {
    return NextResponse.next()
  }

  // Get the session token from cookies
  // Better Auth uses 'better-auth.session_token' by default
  const sessionToken = request.cookies.get('better-auth.session_token')?.value

  const isAuthenticated = !!sessionToken
  const isPublicRoute = publicRoutes.some(route => pathname === route)
  const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route))
  const isAuthRoute = pathname === '/signin' || pathname === '/signup'

  // Redirect authenticated users away from auth pages to dashboard
  if (isAuthenticated && isAuthRoute) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  // Redirect unauthenticated users from protected routes to signup
  if (!isAuthenticated && isProtectedRoute) {
    const signupUrl = new URL('/signup', request.url)
    // Optionally add a redirect param to return after login
    signupUrl.searchParams.set('redirect', pathname)
    return NextResponse.redirect(signupUrl)
  }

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
     * - api routes (handled separately)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
