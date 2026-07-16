import { NextRequest, NextResponse } from 'next/server'
import { verifyAccessToken, verifyRefreshToken, signAccessToken, setTokenCookies } from '@/lib/jwt'

const publicRoutes = [
  '/',
  '/about',
  '/challenges',
  '/blog',
  '/payout-proof',
  '/leaderboard',
  '/legal',
  '/contact',
  '/faq',
]

const authRoutes = ['/login', '/register', '/verify-email', '/forgot-password', '/reset-password']

const adminRoutes = ['/admin']
const protectedRoutes = ['/dashboard']

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const accessToken = request.cookies.get('access_token')?.value
  const refreshToken = request.cookies.get('refresh_token')?.value

  // Try to verify access token
  let user = accessToken ? await verifyAccessToken(accessToken) : null

  // If access token expired but refresh token valid, rotate tokens
  if (!user && refreshToken) {
    const refreshPayload = await verifyRefreshToken(refreshToken)
    if (refreshPayload) {
      const newAccessToken = await signAccessToken({
        userId: refreshPayload.userId,
        email: refreshPayload.email,
        role: refreshPayload.role,
      })

      const response = NextResponse.next()
      response.cookies.set('access_token', newAccessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 15 * 60,
        path: '/',
      })

      user = refreshPayload
      // Continue with refreshed user
      if (pathname.startsWith('/admin') && user.role !== 'admin') {
        return NextResponse.redirect(new URL('/dashboard', request.url))
      }
      return response
    }
  }

  // Redirect authenticated users away from auth pages
  if (user && authRoutes.some(route => pathname.startsWith(route))) {
    return NextResponse.redirect(
      new URL(user.role === 'admin' ? '/admin' : '/dashboard', request.url)
    )
  }

  // Protect dashboard routes
  if (pathname.startsWith('/dashboard') && !user) {
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('callbackUrl', pathname)
    return NextResponse.redirect(loginUrl)
  }

  // Protect admin routes
  if (pathname.startsWith('/admin')) {
    if (!user) {
      return NextResponse.redirect(new URL('/login', request.url))
    }
    if (user.role !== 'admin') {
      return NextResponse.redirect(new URL('/dashboard', request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
