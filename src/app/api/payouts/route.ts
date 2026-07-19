export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Payout from '@/models/Payout'
import User from '@/models/User'
import TradingAccount from '@/models/TradingAccount'
import Notification from '@/models/Notification'
import { getCurrentUser } from '@/lib/jwt'
import { generateId, apiError } from '@/lib/api'

// GET: User's payouts
export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) return apiError('Unauthorized', 401)

    await connectDB()
    const payouts = await Payout.find({ userId: user.userId })
      .sort({ createdAt: -1 })
      .populate('accountId', 'accountNumber challengeType accountSize')
      .lean()

    return NextResponse.json({ success: true, payouts })
  } catch (error) {
    return apiError('Internal server error', 500)
  }
}

// POST: Submit payout request
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) return apiError('Unauthorized', 401)

    const { accountId, amount, walletAddress, network } = await request.json()

    if (!accountId || !amount || !walletAddress || !network) {
      return apiError('All fields are required')
    }

    if (amount < 10) {
      return apiError('Minimum payout amount is $10')
    }

    await connectDB()

    // Verify KYC
    const userDoc = await User.findById(user.userId)
    if (!userDoc) return apiError('User not found', 404)

    if (userDoc.kycStatus !== 'approved') {
      return apiError('KYC verification is required before requesting payouts', 403)
    }

    // Verify account belongs to user
    const account = await TradingAccount.findOne({
      _id: accountId,
      assignedTo: user.userId,
      status: 'assigned',
    })

    if (!account) {
      return apiError('Trading account not found or not eligible for payout', 404)
    }

    // Check no pending payout for this account
    const existingPayout = await Payout.findOne({
      userId: user.userId,
      accountId,
      status: { $in: ['pending', 'approved', 'processing'] },
    })

    if (existingPayout) {
      return apiError('You already have a pending payout for this account')
    }

    const payoutId = generateId('PAY-')

    const payout = await Payout.create({
      payoutId,
      userId: user.userId,
      accountId,
      amount,
      currency: 'USDT',
      walletAddress,
      network,
      status: 'pending',
      isPublic: true,
    })

    // Notification
    await Notification.create({
      userId: user.userId,
      title: 'Payout Requested',
      message: `Your payout request of $${amount} has been submitted and is under review.`,
      type: 'info',
      category: 'payout',
      link: '/dashboard/payouts',
    })

    // Alert admin
    const adminEmail = process.env.ADMIN_EMAIL
    if (adminEmail) {
      const { sendEmail } = await import('@/lib/resend')
      await sendEmail({
        to: adminEmail,
        subject: `New Payout Request: $${amount} - ${payoutId}`,
        html: `<p>New payout request from ${userDoc.firstName} ${userDoc.lastName}. Amount: $${amount}. Wallet: ${walletAddress} (${network})</p>`,
      })
    }

    return NextResponse.json({ success: true, payout })
  } catch (error) {
    console.error('Payout request error:', error)
    return apiError('Failed to submit payout request', 500)
  }
}
