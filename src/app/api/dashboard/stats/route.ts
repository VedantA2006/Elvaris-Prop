export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Order from '@/models/Order'
import Payout from '@/models/Payout'
import { getCurrentUser } from '@/lib/jwt'
import { apiError } from '@/lib/api'

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) return apiError('Unauthorized', 401)

    await connectDB()

    const [orders, payouts] = await Promise.all([
      Order.find({ userId: user.userId }).sort({ createdAt: -1 }).lean(),
      Payout.find({ userId: user.userId }).sort({ createdAt: -1 }).lean(),
    ])

    const activeChallenges = orders.filter(o =>
      ['completed', 'processing'].includes(o.status) && o.accountId
    ).length

    const fundedAccounts = orders.filter(o =>
      o.status === 'completed' && o.accountAssigned
    ).length

    const totalPayouts = payouts
      .filter(p => p.status === 'paid')
      .reduce((sum, p) => sum + p.amount, 0)

    const pendingPayouts = payouts.filter(p => p.status === 'pending').length

    // Map challenges for display
    const challenges = orders
      .filter(o => o.accountAssigned)
      .slice(0, 5)
      .map(o => ({
        id: o._id.toString(),
        type: o.challengeType,
        accountSize: o.accountSize,
        phase: 1,
        profitPercent: 0, // Will be fetched from cTrader
        profitTarget: 10,
        status: o.status,
        createdAt: o.createdAt,
      }))

    return NextResponse.json({
      activeChallenges,
      fundedAccounts,
      totalPayouts,
      pendingPayouts,
      challenges,
    })
  } catch (error) {
    console.error('Dashboard stats error:', error)
    return apiError('Internal server error', 500)
  }
}
