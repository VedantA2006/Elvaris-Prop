export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Referral from '@/models/Referral'
import User from '@/models/User'
import { getCurrentUser } from '@/lib/jwt'
import { apiError } from '@/lib/api'

// GET: User's referral stats and referred users
export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) return apiError('Unauthorized', 401)

    await connectDB()

    const userDoc = await User.findById(user.userId).select('referralCode referralEarnings').lean()
    if (!userDoc) return apiError('User not found', 404)

    const [referrals, stats] = await Promise.all([
      Referral.find({ referrerId: user.userId })
        .sort({ createdAt: -1 })
        .populate('referredId', 'firstName lastName email createdAt')
        .lean(),
      Referral.aggregate([
        { $match: { referrerId: user.userId } },
        {
          $group: {
            _id: null,
            totalReferrals: { $sum: 1 },
            activeReferrals: { $sum: { $cond: [{ $eq: ['$status', 'converted'] }, 1, 0] } },
            totalCommission: { $sum: '$commissionAmount' },
            paidCommission: { $sum: { $cond: [{ $eq: ['$commissionStatus', 'paid'] }, '$commissionAmount', 0] } },
            pendingCommission: { $sum: { $cond: [{ $eq: ['$commissionStatus', 'pending'] }, '$commissionAmount', 0] } },
          },
        },
      ]),
    ])

    const referralStats = stats[0] || {
      totalReferrals: 0,
      activeReferrals: 0,
      totalCommission: 0,
      paidCommission: 0,
      pendingCommission: 0,
    }

    return NextResponse.json({
      success: true,
      referralCode: (userDoc as { referralCode?: string }).referralCode || '',
      referralLink: `${process.env.NEXT_PUBLIC_APP_URL}/register?ref=${(userDoc as { referralCode?: string }).referralCode || ''}`,
      commissionRate: 10, // 10% commission rate
      stats: referralStats,
      referrals: referrals.map(r => {
        const ref = r as any
        return {
          id: r._id.toString(),
          user: ref.referredId || ref.referrerId,
          status: r.status,
          commission: r.commissionAmount,
          commissionStatus: ref.commissionStatus || r.status,
          orderAmount: ref.orderAmount || 0,
          createdAt: r.createdAt,
        }
      }),
    })
  } catch (error) {
    return apiError('Internal server error', 500)
  }
}
