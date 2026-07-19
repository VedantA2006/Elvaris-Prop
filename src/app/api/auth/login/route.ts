export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import User from '@/models/User'
import { signAccessToken, signRefreshToken, setTokenCookies } from '@/lib/jwt'
import { rateLimit, getClientIP, apiError } from '@/lib/api'
import AuditLog from '@/models/AuditLog'

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIP(request)
    const { success } = rateLimit(`login:${ip}`, 10, 15 * 60 * 1000)
    if (!success) {
      return apiError('Too many login attempts. Please try again later.', 429)
    }

    const body = await request.json()
    const { email, password } = body

    if (!email || !password) {
      return apiError('Email and password are required')
    }

    await connectDB()

    const user = await User.findOne({ email: email.toLowerCase() }).select(
      '+password +refreshTokens +loginAttempts +lockUntil'
    )

    if (!user) {
      return apiError('Invalid email or password', 401)
    }

    // Check if account is locked
    if (user.isLocked()) {
      const lockTime = Math.ceil((user.lockUntil!.getTime() - Date.now()) / 60000)
      return apiError(`Account locked. Try again in ${lockTime} minutes.`, 423)
    }

    // Check if account is active
    if (!user.isActive) {
      return apiError('Account has been suspended. Please contact support.', 403)
    }

    // Verify password
    const isPasswordValid = await user.comparePassword(password)

    if (!isPasswordValid) {
      await user.incrementLoginAttempts()
      await AuditLog.create({
        userId: user._id,
        action: 'LOGIN_FAILED',
        resource: 'User',
        resourceId: user._id.toString(),
        ipAddress: ip,
        status: 'failure',
        details: { reason: 'Invalid password' },
      })
      return apiError('Invalid email or password', 401)
    }

    // Reset login attempts on success
    await User.findByIdAndUpdate(user._id, {
      $set: { loginAttempts: 0, lastLogin: new Date(), ipAddress: ip },
      $unset: { lockUntil: 1 },
    })

    // Issue tokens
    const payload = { userId: user._id.toString(), email: user.email, role: user.role }
    const accessToken = await signAccessToken(payload)
    const refreshToken = await signRefreshToken(payload)

    // Store refresh token (keep max 5 active sessions)
    const currentTokens = user.refreshTokens || []
    const updatedTokens = [...currentTokens.slice(-4), refreshToken]
    await User.findByIdAndUpdate(user._id, { $set: { refreshTokens: updatedTokens } })

    await AuditLog.create({
      userId: user._id,
      action: 'USER_LOGIN',
      resource: 'User',
      resourceId: user._id.toString(),
      ipAddress: ip,
      status: 'success',
    })

    const response = NextResponse.json({
      success: true,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        isEmailVerified: user.isEmailVerified,
        kycStatus: user.kycStatus,
        avatar: user.avatar,
      },
    })

    return setTokenCookies(response, accessToken, refreshToken)
  } catch (error) {
    console.error('Login error:', error)
    return apiError('Internal server error', 500)
  }
}
