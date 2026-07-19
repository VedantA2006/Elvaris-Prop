export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import User from '@/models/User'
import { signAccessToken, signRefreshToken, setTokenCookies } from '@/lib/jwt'
import { sendEmail, getWelcomeEmail } from '@/lib/resend'
import { generateId, rateLimit, getClientIP, apiError } from '@/lib/api'
import crypto from 'crypto'

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIP(request)
    const { success } = rateLimit(`register:${ip}`, 5, 15 * 60 * 1000)
    if (!success) {
      return apiError('Too many registration attempts. Please try again later.', 429)
    }

    const body = await request.json()
    const { firstName, lastName, email, password, referralCode } = body

    // Validation
    if (!firstName || !lastName || !email || !password) {
      return apiError('All fields are required')
    }

    if (password.length < 8) {
      return apiError('Password must be at least 8 characters')
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return apiError('Invalid email address')
    }

    await connectDB()

    // Check if user exists
    const existingUser = await User.findOne({ email: email.toLowerCase() })
    if (existingUser) {
      return apiError('An account with this email already exists', 409)
    }

    // Handle referral
    let referredBy = undefined
    if (referralCode) {
      const referrer = await User.findOne({ referralCode: referralCode.toUpperCase() })
      if (referrer) {
        referredBy = referrer._id
      }
    }

    // Generate email verification token
    const verificationToken = crypto.randomBytes(32).toString('hex')
    const verificationExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000)

    // Create user
    const user = await User.create({
      firstName,
      lastName,
      email: email.toLowerCase(),
      password,
      emailVerificationToken: crypto.createHash('sha256').update(verificationToken).digest('hex'),
      emailVerificationExpiry: verificationExpiry,
      referredBy,
      ipAddress: ip,
    })

    // Create referral record if referred
    if (referredBy) {
      const { default: Referral } = await import('@/models/Referral')
      await Referral.create({
        referrerId: referredBy,
        refereeId: user._id,
        commissionRate: 10,
        status: 'pending',
      })
      await User.findByIdAndUpdate(referredBy, { $inc: { totalReferrals: 1 } })
    }

    // Send verification email
    const verificationUrl = `${process.env.NEXT_PUBLIC_APP_URL}/verify-email?token=${verificationToken}&email=${encodeURIComponent(email)}`
    await sendEmail({
      to: email,
      subject: 'Verify your Elvaris account',
      html: getWelcomeEmail(firstName, verificationUrl),
    })

    // Create audit log
    const { default: AuditLog } = await import('@/models/AuditLog')
    await AuditLog.create({
      userId: user._id,
      action: 'USER_REGISTERED',
      resource: 'User',
      resourceId: user._id.toString(),
      ipAddress: ip,
      status: 'success',
    })

    // Issue tokens
    const payload = { userId: user._id.toString(), email: user.email, role: user.role }
    const accessToken = await signAccessToken(payload)
    const refreshToken = await signRefreshToken(payload)

    // Store refresh token
    await User.findByIdAndUpdate(user._id, { $push: { refreshTokens: refreshToken } })

    const response = NextResponse.json(
      {
        success: true,
        message: 'Account created. Please check your email to verify your account.',
        user: {
          id: user._id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          role: user.role,
          isEmailVerified: user.isEmailVerified,
        },
      },
      { status: 201 }
    )

    return setTokenCookies(response, accessToken, refreshToken)
  } catch (error: unknown) {
    console.error('Registration error:', error)
    if ((error as { code?: number }).code === 11000) {
      return apiError('An account with this email already exists', 409)
    }
    return apiError('Internal server error', 500)
  }
}
