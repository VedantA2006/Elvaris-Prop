export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import User from '@/models/User'
import { getCurrentUser } from '@/lib/jwt'
import { apiError } from '@/lib/api'

export async function GET(request: NextRequest) {
  try {
    const tokenUser = await getCurrentUser()
    if (!tokenUser) {
      return apiError('Unauthorized', 401)
    }

    await connectDB()
    const user = await User.findById(tokenUser.userId).select(
      'firstName lastName email role isEmailVerified kycStatus avatar country phone referralCode totalReferrals totalEarnings createdAt lastLogin'
    )

    if (!user) {
      return apiError('User not found', 404)
    }

    return NextResponse.json({ success: true, user })
  } catch (error) {
    console.error('Get me error:', error)
    return apiError('Internal server error', 500)
  }
}
