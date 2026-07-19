export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import User from '@/models/User'
import TradingAccount from '@/models/TradingAccount'
import Order from '@/models/Order'
import Payout from '@/models/Payout'
import KYC from '@/models/KYC'
import { getCurrentUser } from '@/lib/jwt'
import { apiError } from '@/lib/api'

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const admin = await getCurrentUser()
    if (!admin || admin.role !== 'admin') return apiError('Forbidden', 403)

    await connectDB()
    const { id: userId } = await params

    const [user, accounts, orders, payouts, kyc] = await Promise.all([
      User.findById(userId).select('-password').lean(),
      TradingAccount.find({ assignedTo: userId }).sort({ createdAt: -1 }).lean(),
      Order.find({ userId }).sort({ createdAt: -1 }).lean(),
      Payout.find({ userId }).sort({ createdAt: -1 }).lean(),
      KYC.findOne({ userId }).sort({ createdAt: -1 }).lean()
    ])

    if (!user) {
      return apiError('User not found', 404)
    }

    return NextResponse.json({
      user,
      accounts,
      orders,
      payouts,
      kyc
    })
  } catch (error) {
    console.error('Admin user details error:', error)
    return apiError('Internal server error', 500)
  }
}
