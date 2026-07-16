import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import TradingAccount from '@/models/TradingAccount'
import { getCurrentUser } from '@/lib/jwt'
import { apiError } from '@/lib/api'

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) return apiError('Unauthorized', 401)

    await connectDB()

    const accounts = await TradingAccount.find({ user: user.userId })
      .populate('challenge', 'name type profitSplit')
      .sort({ createdAt: -1 })
      .lean()

    return NextResponse.json({ accounts })
  } catch (error) {
    console.error('Accounts error:', error)
    return apiError('Internal server error', 500)
  }
}
