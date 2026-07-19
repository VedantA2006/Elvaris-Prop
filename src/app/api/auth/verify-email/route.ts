export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import User from '@/models/User'
import { apiError } from '@/lib/api'
import crypto from 'crypto'

export async function POST(request: NextRequest) {
  try {
    const { token, email } = await request.json()

    if (!token || !email) {
      return apiError('Invalid verification link')
    }

    await connectDB()

    const hashedToken = crypto.createHash('sha256').update(token).digest('hex')

    const user = await User.findOne({
      email: email.toLowerCase(),
      emailVerificationToken: hashedToken,
      emailVerificationExpiry: { $gt: new Date() },
    }).select('+emailVerificationToken +emailVerificationExpiry')

    if (!user) {
      return apiError('Invalid or expired verification link', 400)
    }

    if (user.isEmailVerified) {
      return NextResponse.json({ success: true, message: 'Email already verified' })
    }

    await User.findByIdAndUpdate(user._id, {
      $set: { isEmailVerified: true },
      $unset: { emailVerificationToken: 1, emailVerificationExpiry: 1 },
    })

    // Create notification
    const { default: Notification } = await import('@/models/Notification')
    await Notification.create({
      userId: user._id,
      title: 'Email Verified',
      message: 'Your email address has been successfully verified. Welcome to Elvaris!',
      type: 'success',
      category: 'system',
      link: '/dashboard',
    })

    return NextResponse.json({ success: true, message: 'Email verified successfully' })
  } catch (error) {
    console.error('Verify email error:', error)
    return apiError('Internal server error', 500)
  }
}
