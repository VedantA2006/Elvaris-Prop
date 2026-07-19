export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import User from '@/models/User'
import { apiError } from '@/lib/api'
import crypto from 'crypto'

export async function POST(request: NextRequest) {
  try {
    const { token, email, password } = await request.json()

    if (!token || !email || !password) {
      return apiError('All fields are required')
    }

    if (password.length < 8) {
      return apiError('Password must be at least 8 characters')
    }

    await connectDB()

    const hashedToken = crypto.createHash('sha256').update(token).digest('hex')

    const user = await User.findOne({
      email: email.toLowerCase(),
      passwordResetToken: hashedToken,
      passwordResetExpiry: { $gt: new Date() },
    }).select('+passwordResetToken +passwordResetExpiry')

    if (!user) {
      return apiError('Invalid or expired reset link', 400)
    }

    user.password = password
    await user.save()

    await User.findByIdAndUpdate(user._id, {
      $unset: { passwordResetToken: 1, passwordResetExpiry: 1 },
      $set: { refreshTokens: [] }, // Revoke all sessions
    })

    return NextResponse.json({ success: true, message: 'Password reset successfully. Please log in.' })
  } catch (error) {
    console.error('Reset password error:', error)
    return apiError('Internal server error', 500)
  }
}
