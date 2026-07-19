export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Payout from '@/models/Payout'
import User from '@/models/User'
import Notification from '@/models/Notification'
import { getCurrentUser } from '@/lib/jwt'
import { sendEmail, getPayoutApprovedEmail } from '@/lib/resend'
import { apiError, generateId } from '@/lib/api'
import AuditLog from '@/models/AuditLog'

// GET: All payouts (admin)
export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user || user.role !== 'admin') return apiError('Forbidden', 403)

    await connectDB()
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')

    const query: any = status && status !== 'all' ? { status } : {}
    const [payouts, total] = await Promise.all([
      Payout.find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('userId', 'firstName lastName email')
        .populate('accountId', 'accountNumber challengeType accountSize')
        .lean(),
      Payout.countDocuments(query),
    ])

    return NextResponse.json({ success: true, payouts, total, pages: Math.ceil(total / limit) })
  } catch (error) {
    return apiError('Internal server error', 500)
  }
}

// PATCH: Approve or reject payout (admin)
export async function PATCH(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user || user.role !== 'admin') return apiError('Forbidden', 403)

    const { payoutId, action, txHash, rejectionReason } = await request.json()

    if (!payoutId || !['approve', 'reject'].includes(action)) {
      return apiError('Invalid request')
    }

    await connectDB()

    const payout = await Payout.findById(payoutId).populate('userId', 'firstName lastName email')
    if (!payout) return apiError('Payout not found', 404)

    const trader = payout.userId as unknown as { firstName: string; lastName: string; email: string; _id: string; }

    if (action === 'approve') {
      payout.status = 'paid'
      payout.txHash = txHash
      payout.reviewedBy = user.userId as unknown as (typeof payout)['reviewedBy']
      payout.reviewedAt = new Date()

      // Generate certificate
      const certId = generateId('CERT-')
      const { default: Certificate } = await import('@/models/Certificate')
      const cert = await Certificate.create({
        certificateId: certId,
        userId: trader._id,
        payoutId: payout._id,
        type: 'payout',
        imageUrl: `/api/certificates/${certId}/image`, // Generated on-demand
        amount: payout.amount,
        currency: 'USDT',
        traderName: `${trader.firstName} ${trader.lastName}`,
        isPublic: payout.isPublic,
      })

      payout.certificateId = cert._id as typeof payout.certificateId
      payout.certificateUrl = cert.imageUrl

      await payout.save()

      // Send email
      await sendEmail({
        to: trader.email,
        subject: '💰 Payout Approved - Elvaris',
        html: getPayoutApprovedEmail(trader.firstName, {
          amount: payout.amount.toLocaleString(),
          wallet: payout.walletAddress,
          txHash,
          certificateUrl: cert.imageUrl,
        }),
      })

      // Notification
      await Notification.create({
        userId: trader._id,
        title: '💰 Payout Approved!',
        message: `Your payout of $${payout.amount.toLocaleString()} has been approved and sent to your wallet.`,
        type: 'success',
        category: 'payout',
        link: '/dashboard/payouts',
      })
    } else {
      payout.status = 'rejected'
      payout.rejectionReason = rejectionReason
      payout.reviewedBy = user.userId as unknown as (typeof payout)['reviewedBy']
      payout.reviewedAt = new Date()
      await payout.save()

      // Send rejection email
      const { getKYCStatusEmail } = await import('@/lib/resend')
      await sendEmail({
        to: trader.email,
        subject: 'Payout Update - Elvaris',
        html: `<div style="background:#0A0A0A;color:#fff;padding:40px;font-family:sans-serif">
          <h2 style="color:#D4AF37">Payout Rejected</h2>
          <p>Hello ${trader.firstName},</p>
          <p>Your payout request of $${payout.amount} has been rejected.</p>
          <p style="color:#FF5252">Reason: ${rejectionReason || 'No reason provided'}</p>
          <p>Please contact support if you have questions.</p>
        </div>`,
      })

      // Notification
      await Notification.create({
        userId: trader._id,
        title: 'Payout Rejected',
        message: `Your payout request was rejected. Reason: ${rejectionReason || 'Contact support for details.'}`,
        type: 'error',
        category: 'payout',
        link: '/dashboard/payouts',
      })
    }

    // Audit log
    await AuditLog.create({
      userId: user.userId,
      action: action === 'approve' ? 'PAYOUT_APPROVED' : 'PAYOUT_REJECTED',
      resource: 'Payout',
      resourceId: payoutId,
      details: { action, txHash, rejectionReason },
      status: 'success',
    })

    return NextResponse.json({ success: true, payout })
  } catch (error) {
    console.error('Payout action error:', error)
    return apiError('Failed to process payout', 500)
  }
}
