export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import User from '@/models/User'
import Order from '@/models/Order'
import Payout from '@/models/Payout'
import KYC from '@/models/KYC'
import Ticket from '@/models/Ticket'
import { getCurrentUser } from '@/lib/jwt'
import { apiError } from '@/lib/api'
import { subDays, format, startOfDay, endOfDay } from 'date-fns'

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user || user.role !== 'admin') return apiError('Forbidden', 403)

    await connectDB()

    const [
      totalUsers,
      totalOrders,
      pendingPayouts,
      pendingKYC,
      pendingTickets,
      revenueData,
      recentOrders,
    ] = await Promise.all([
      User.countDocuments(),
      Order.countDocuments(),
      Payout.countDocuments({ status: 'pending' }),
      KYC.countDocuments({ status: 'pending' }),
      Ticket.countDocuments({ status: 'open' }),

      // Revenue aggregation for last 30 days
      Order.aggregate([
        {
          $match: {
            status: { $in: ['paid', 'completed'] },
            createdAt: { $gte: subDays(new Date(), 30) },
          },
        },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            revenue: { $sum: '$finalAmount' },
            orders: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),

      // Recent orders with user info
      Order.find()
        .sort({ createdAt: -1 })
        .limit(10)
        .populate('userId', 'firstName lastName email')
        .lean(),
    ])

    // Aggregate totals
    const [revenueAgg, payoutsAgg] = await Promise.all([
      Order.aggregate([
        { $match: { status: { $in: ['paid', 'completed'] } } },
        { $group: { _id: null, total: { $sum: '$finalAmount' } } },
      ]),
      Payout.aggregate([
        { $match: { status: 'paid' } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
    ])

    const revenueChart = revenueData.map(d => ({
      date: d._id,
      revenue: d.revenue,
      orders: d.orders,
    }))

    const formattedOrders = recentOrders.map(order => ({
      id: order._id.toString(),
      orderId: order.orderId,
      userName: order.userId
        ? `${(order.userId as unknown as { firstName: string }).firstName} ${(order.userId as unknown as { lastName: string }).lastName}`
        : 'Unknown',
      challengeType: order.challengeType,
      accountSize: order.accountSize,
      amount: order.finalAmount,
      status: order.status,
      createdAt: order.createdAt,
    }))

    return NextResponse.json({
      totalUsers,
      totalOrders,
      totalRevenue: revenueAgg[0]?.total || 0,
      totalPayouts: payoutsAgg[0]?.total || 0,
      pendingPayouts,
      pendingKYC,
      pendingTickets,
      revenueChart,
      recentOrders: formattedOrders,
    })
  } catch (error) {
    console.error('Admin stats error:', error)
    return apiError('Internal server error', 500)
  }
}
