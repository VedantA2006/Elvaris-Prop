export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Order from '@/models/Order'
import TradingAccount from '@/models/TradingAccount'
import User from '@/models/User'
import Notification from '@/models/Notification'
import { verifyWebhookSignature, PAYMENT_STATUSES } from '@/lib/nowpayments'
import { sendEmail, getChallengePurchasedEmail } from '@/lib/resend'
import { generateId } from '@/lib/api'

export async function POST(request: NextRequest) {
  try {
    const signature = request.headers.get('x-nowpayments-sig') || ''
    const rawBody = await request.text()

    if (!verifyWebhookSignature(rawBody, signature)) {
      console.error('Invalid NOWPayments webhook signature')
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
    }

    const payload = JSON.parse(rawBody)
    const { payment_id, payment_status, order_id } = payload

    await connectDB()

    const order = await Order.findOne({ orderId: order_id }).populate('challengeId userId')
    if (!order) {
      console.error('Order not found:', order_id)
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    order.paymentStatus = payment_status
    order.paymentId = payment_id

    if (payment_status === PAYMENT_STATUSES.FINISHED || payment_status === PAYMENT_STATUSES.CONFIRMED) {
      order.status = 'paid'
      await order.save()
      await assignPoolAccount(order)
    } else if (payment_status === PAYMENT_STATUSES.FAILED || payment_status === PAYMENT_STATUSES.EXPIRED) {
      order.status = 'failed'
      await order.save()

      const user = await User.findById(order.userId)
      if (user) {
        await Notification.create({
          userId: user._id,
          title: 'Payment Failed',
          message: 'Your payment for the challenge has failed. Please try again.',
          type: 'error',
          category: 'payment',
          link: '/dashboard/challenges',
        })
      }
    } else {
      await order.save()
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Webhook error:', error)
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 })
  }
}

export async function assignPoolAccount(order: InstanceType<typeof Order>) {
  const user = await User.findById(order.userId)
  if (!user) return

  const availableAccount = await TradingAccount.findOneAndUpdate(
    {
      status: 'available',
      challengeType: order.challengeType,
      accountSize: order.accountSize,
    },
    {
      $set: {
        status: 'assigned',
        assignedTo: order.userId,
        assignedAt: new Date(),
        orderId: order._id,
      },
    },
    { new: true }
  )

  if (availableAccount) {
    await Order.findByIdAndUpdate(order._id, {
      status: 'completed',
      accountId: availableAccount._id,
      accountAssigned: true,
      accountAssignedAt: new Date(),
      // credentialsSent: false, // will be sent after contract signature
    })

    // Email user that their account is assigned and they need to sign the contract
    await sendEmail({
      to: user.email,
      subject: '🎯 Your Account is Ready — Sign Contract to Start!',
      html: `
        <div style="font-family: sans-serif; padding: 20px;">
          <h2>Hello ${user.firstName},</h2>
          <p>Your ${order.challengeType} challenge ($${order.accountSize.toLocaleString()}) has been successfully assigned!</p>
          <p>Please log in to your dashboard to <b>Sign the Trading Contract</b>. Once signed, your trading credentials will be revealed instantly.</p>
          <a href="${process.env.NEXT_PUBLIC_SITE_URL}/dashboard/challenges/${availableAccount._id}" style="background: #D4AF37; color: #000; padding: 10px 20px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">Go to Dashboard</a>
        </div>
      `,
    })

    await Notification.create({
      userId: user._id,
      title: '📝 Action Required: Sign Contract',
      message: `Your ${order.challengeType} challenge ($${order.accountSize.toLocaleString()}) is assigned. Sign the contract in your dashboard to access credentials.`,
      type: 'info',
      category: 'challenge',
      link: `/dashboard/challenges/${availableAccount._id}`,
    })
  } else {
    // Fallback if no account is available in the pool
    await Order.findByIdAndUpdate(order._id, { status: 'processing' })

    await Notification.create({
      userId: user._id,
      title: 'Account Being Prepared',
      message: 'Your account is being prepared and will be delivered shortly. We are provisioning a new account.',
      type: 'info',
      category: 'challenge',
      link: '/dashboard/challenges',
    })

    await sendEmail({
      to: user.email,
      subject: '✅ Purchase Confirmed - Account Being Prepared',
      html: getChallengePurchasedEmail(user.firstName, {
        challengeName: `${order.challengeType.toUpperCase()} Challenge`,
        accountSize: order.accountSize.toLocaleString(),
        orderId: order.orderId,
        amount: `$${order.finalAmount}`,
      }),
    })

    const adminEmail = process.env.ADMIN_EMAIL
    if (adminEmail) {
      await sendEmail({
        to: adminEmail,
        subject: `⚠️ URGENT: No account available for Order ${order.orderId}`,
        html: `<p>Order ${order.orderId} paid but no ${order.challengeType} $${order.accountSize} account available. Please add an account to the inventory and assign manually.</p>`,
      })
    }
  }
}

