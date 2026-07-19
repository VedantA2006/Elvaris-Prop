export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import KYC from '@/models/KYC'
import User from '@/models/User'
import Notification from '@/models/Notification'
import { getCurrentUser } from '@/lib/jwt'
import { sendEmail, getKYCStatusEmail } from '@/lib/resend'
import { apiError } from '@/lib/api'
import AuditLog from '@/models/AuditLog'

// GET: All KYC submissions (admin)
export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user || user.role !== 'admin') return apiError('Forbidden', 403)

    await connectDB()
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status') || ''
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')

    const query: any = status && status !== 'all' ? { status } : {}

    const [kycs, total] = await Promise.all([
      KYC.find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('userId', 'firstName lastName email country')
        .lean(),
      KYC.countDocuments(query),
    ])

    return NextResponse.json({ success: true, kycs, total, pages: Math.ceil(total / limit) })
  } catch (error) {
    return apiError('Internal server error', 500)
  }
}

// PATCH: Approve or reject KYC (admin)
export async function PATCH(request: NextRequest) {
  try {
    const adminUser = await getCurrentUser()
    if (!adminUser || adminUser.role !== 'admin') return apiError('Forbidden', 403)

    const { kycId, action, rejectionReason } = await request.json()
    if (!kycId || !['approve', 'reject'].includes(action)) {
      return apiError('Invalid request')
    }

    await connectDB()

    const kyc = await KYC.findById(kycId).populate('userId', 'firstName lastName email')
    if (!kyc) return apiError('KYC not found', 404)

    const trader = kyc.userId as unknown as { firstName: string; lastName: string; email: string; _id: string; }
    const newStatus = action === 'approve' ? 'approved' : 'rejected'

    await KYC.findByIdAndUpdate(kycId, {
      status: newStatus,
      rejectionReason: action === 'reject' ? rejectionReason : undefined,
      reviewedBy: adminUser.userId,
      reviewedAt: new Date(),
    })

    // Update user KYC status
    await User.findByIdAndUpdate(trader._id, { kycStatus: newStatus })

    // Send email
    await sendEmail({
      to: trader.email,
      subject: `KYC ${action === 'approve' ? 'Approved' : 'Update Required'} - Elvaris`,
      html: getKYCStatusEmail(
        trader.firstName,
        action === 'approve' ? 'approved' : 'rejected',
        rejectionReason
      ),
    })

    // In-app notification
    await Notification.create({
      userId: trader._id,
      title: action === 'approve' ? '✅ KYC Approved' : '⚠️ KYC Update Required',
      message: action === 'approve'
        ? 'Your identity has been verified. You can now request payouts.'
        : `KYC rejected: ${rejectionReason || 'Please resubmit with valid documents.'}`,
      type: action === 'approve' ? 'success' : 'warning',
      category: 'kyc',
      link: '/dashboard/kyc',
    })

    await AuditLog.create({
      userId: adminUser.userId,
      action: `KYC_${action.toUpperCase()}D`,
      resource: 'KYC',
      resourceId: kycId,
      details: { action, rejectionReason },
      status: 'success',
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('KYC review error:', error)
    return apiError('Failed to process KYC review', 500)
  }
}
