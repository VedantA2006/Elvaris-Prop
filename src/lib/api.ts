import { NextRequest, NextResponse } from 'next/server'
import { getAuthFromRequest } from '@/lib/jwt'
import { JWTPayload } from '@/lib/jwt'

type RouteHandler = (
  request: NextRequest,
  context: { params: Record<string, string>; user: JWTPayload }
) => Promise<NextResponse> | NextResponse

export function withAuth(handler: RouteHandler, requireAdmin = false) {
  return async (request: NextRequest, context: { params: Record<string, string> }) => {
    const user = await getAuthFromRequest(request)

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (requireAdmin && user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    return handler(request, { ...context, user })
  }
}

export function withAdmin(handler: RouteHandler) {
  return withAuth(handler, true)
}

export function apiResponse<T>(data: T, status = 200) {
  return NextResponse.json(data, { status })
}

export function apiError(message: string, status = 400, details?: unknown) {
  return NextResponse.json({ error: message, details }, { status })
}

export function generateId(prefix: string = '') {
  const timestamp = Date.now().toString(36).toUpperCase()
  const random = Math.random().toString(36).substring(2, 8).toUpperCase()
  return `${prefix}${timestamp}${random}`
}

export function getClientIP(request: NextRequest): string {
  return (
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    '127.0.0.1'
  )
}

// Simple in-memory rate limiter (use Redis in production)
const rateLimitStore = new Map<string, { count: number; resetAt: number }>()

export function rateLimit(
  identifier: string,
  limit: number,
  windowMs: number
): { success: boolean; remaining: number; resetAt: number } {
  const now = Date.now()
  const key = identifier
  const existing = rateLimitStore.get(key)

  if (!existing || existing.resetAt < now) {
    const resetAt = now + windowMs
    rateLimitStore.set(key, { count: 1, resetAt })
    return { success: true, remaining: limit - 1, resetAt }
  }

  if (existing.count >= limit) {
    return { success: false, remaining: 0, resetAt: existing.resetAt }
  }

  existing.count++
  return { success: true, remaining: limit - existing.count, resetAt: existing.resetAt }
}

export function sanitizeInput(input: string): string {
  return input
    .replace(/[<>]/g, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+=/gi, '')
    .trim()
}
