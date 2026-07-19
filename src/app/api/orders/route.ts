export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Order from '@/models/Order'
import Challenge from '@/models/Challenge'
import Coupon from '@/models/Coupon'
import { getCurrentUser } from '@/lib/jwt'
import { createInvoice } from '@/lib/nowpayments'
import { generateId, apiError } from '@/lib/api'
import AuditLog from '@/models/AuditLog'
import Notification from '@/models/Notification'

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) return apiError('Unauthorized', 401)

    const { challengeId, accountSize, couponCode } = await request.json()

    if (!challengeId || !accountSize) {
      return apiError('Challenge ID and account size are required')
    }

    await connectDB()

    // Validate challenge
    const challenge = await Challenge.findById(challengeId)
    if (!challenge || !challenge.isActive) {
      return apiError('Challenge not found or unavailable', 404)
    }

    // Find pricing for the requested account size
    const pricingTier = challenge.pricing.find(p => p.accountSize === accountSize)
    if (!pricingTier) {
      return apiError('Invalid account size for this challenge')
    }

    let originalAmount = pricingTier.price
    let discountAmount = 0
    let couponId = undefined

    // Validate and apply coupon
    if (couponCode) {
      const coupon = await Coupon.findOne({
        code: couponCode.toUpperCase(),
        isActive: true,
        $and: [
          { $or: [{ expiresAt: { $gt: new Date() } }, { expiresAt: null }] },
          { $or: [{ usageLimit: 0 }, { $expr: { $lt: ['$usedCount', '$usageLimit'] } }] },
        ],
      })

      if (!coupon) {
        return apiError('Invalid or expired coupon code')
      }

      // Check if user already used this coupon (exempt FREECHALLENGE for unlimited testing)
      if (coupon.code !== 'FREECHALLENGE' && coupon.usedBy.includes(user.userId as unknown as never)) {
        return apiError('You have already used this coupon')
      }

      // Check coupon applicability
      if (coupon.applicableChallenges.length > 0 &&
        !coupon.applicableChallenges.map((id: { toString: () => string }) => id.toString()).includes(challengeId)) {
        return apiError('Coupon is not applicable to this challenge')
      }

      if (coupon.applicableAccountSizes.length > 0 &&
        !coupon.applicableAccountSizes.includes(accountSize)) {
        return apiError('Coupon is not applicable to this account size')
      }

      if (originalAmount < (coupon.minOrderAmount || 0)) {
        return apiError(`Minimum order amount for this coupon is $${coupon.minOrderAmount}`)
      }

      // Calculate discount
      if (coupon.type === 'percentage') {
        discountAmount = (originalAmount * coupon.value) / 100
        if (coupon.maxDiscountAmount) {
          discountAmount = Math.min(discountAmount, coupon.maxDiscountAmount)
        }
      } else {
        discountAmount = Math.min(coupon.value, originalAmount)
      }

      couponId = coupon._id
    }

    const finalAmount = Math.max(originalAmount - discountAmount, 0)
    const orderId = generateId('ORD-')

    // Create order
    const order = await Order.create({
      orderId,
      userId: user.userId,
      challengeId,
      challengeType: challenge.type,
      accountSize,
      originalAmount,
      discountAmount,
      finalAmount,
      currency: 'USD',
      couponCode: couponCode?.toUpperCase(),
      couponId,
      status: 'awaiting_payment',
      paymentProvider: 'nowpayments',
    })

    let invoiceUrl = null

    // If amount is 0 (100% coupon), complete immediately
    if (finalAmount === 0) {
      order.status = 'paid'
      await order.save()

      // Import webhook logic
      const { assignTradingAccount } = await import('@/app/api/webhooks/nowpayments/route')
      await assignTradingAccount(order)
    } else {
      // Create NOWPayments invoice
      const invoice = await createInvoice({
        priceAmount: finalAmount,
        priceCurrency: 'usd',
        orderId,
        orderDescription: `Elvaris ${challenge.type} Challenge - $${accountSize.toLocaleString()}`,
      })

      invoiceUrl = invoice.invoice_url

      // Update order with invoice details
      await Order.findByIdAndUpdate(order._id, {
        invoiceUrl,
        paymentId: invoice.id,
      })
    }

    // Mark coupon as used
    if (couponId) {
      await Coupon.findByIdAndUpdate(couponId, {
        $inc: { usedCount: 1 },
        $push: { usedBy: user.userId },
      })
    }

    // Notification
    await Notification.create({
      userId: user.userId,
      title: 'Order Created',
      message: `Your order for the ${challenge.type} challenge has been created. Please complete payment.`,
      type: 'info',
      category: 'payment',
      link: `/dashboard/challenges`,
    })

    // Audit log
    await AuditLog.create({
      userId: user.userId,
      action: 'ORDER_CREATED',
      resource: 'Order',
      resourceId: order._id.toString(),
      details: { orderId, challengeType: challenge.type, accountSize, finalAmount },
      status: 'success',
    })

    return NextResponse.json({
      success: true,
      orderId,
      invoiceUrl,
      amount: finalAmount,
      originalAmount,
      discountAmount,
    })
  } catch (error: any) {
    console.error('Create order error:', error?.message || error)
    return apiError(error?.message || 'Failed to create order', 500)
  }
}

// GET: Fetch user's orders
export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) return apiError('Unauthorized', 401)

    await connectDB()

    const orders = await Order.find({ userId: user.userId })
      .sort({ createdAt: -1 })
      .populate('challengeId', 'name type')
      .populate('accountId', 'accountNumber server platform balance')
      .lean()

    return NextResponse.json({ success: true, orders })
  } catch (error) {
    return apiError('Internal server error', 500)
  }
}
