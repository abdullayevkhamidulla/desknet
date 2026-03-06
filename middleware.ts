import { type NextRequest, NextResponse } from 'next/server'

export function middleware(request: NextRequest) {
  // localStorage auth is handled on the client side
  // No server-side auth middleware needed
  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for static files and images
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
