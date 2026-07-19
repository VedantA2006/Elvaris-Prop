export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import User from '@/models/User'
import { getAuthFromRequest, clearTokenCookies } from '@/lib/jwt'
import { apiError } from '@/lib/api'

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthFromRequest(request)
    const refreshToken = request.cookies.get('refresh_token')?.value

    if (user && refreshToken) {
      await connectDB()
      // Revoke the specific refresh token
      await User.findByIdAndUpdate(user.userId, {
        $pull: { refreshTokens: refreshToken },
      })
    }

    const response = NextResponse.json({ success: true, message: 'Logged out successfully' })
    return clearTokenCookies(response)
  } catch (error) {
    console.error('Logout error:', error)
    const response = NextResponse.json({ success: true })
    return clearTokenCookies(response)
  }
}
