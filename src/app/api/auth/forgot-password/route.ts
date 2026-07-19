export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import User from '@/models/User'
import { sendEmail, getPasswordResetEmail } from '@/lib/resend'
import { rateLimit, getClientIP, apiError } from '@/lib/api'
import crypto from 'crypto'

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIP(request)
    const { success } = rateLimit(`forgot-password:${ip}`, 3, 60 * 60 * 1000)
    if (!success) {
      return apiError('Too many requests. Please try again in an hour.', 429)
    }

    const { email } = await request.json()
    if (!email) return apiError('Email is required')

    await connectDB()
    const user = await User.findOne({ email: email.toLowerCase() })

    // Always return success to prevent email enumeration
    if (!user) {
      return NextResponse.json({ success: true, message: 'If that email exists, a reset link has been sent.' })
    }

    const resetToken = crypto.randomBytes(32).toString('hex')
    const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex')

    await User.findByIdAndUpdate(user._id, {
      passwordResetToken: hashedToken,
      passwordResetExpiry: new Date(Date.now() + 60 * 60 * 1000),
    })

    const resetUrl = `${process.env.NEXT_PUBLIC_APP_URL}/reset-password?token=${resetToken}&email=${encodeURIComponent(email)}`

    await sendEmail({
      to: email,
      subject: 'Reset your Elvaris password',
      html: getPasswordResetEmail(user.firstName, resetUrl),
    })

    return NextResponse.json({ success: true, message: 'If that email exists, a reset link has been sent.' })
  } catch (error) {
    console.error('Forgot password error:', error)
    return apiError('Internal server error', 500)
  }
}
