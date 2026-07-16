import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Order from '@/models/Order'
import TradingAccount from '@/models/TradingAccount'
import User from '@/models/User'
import Notification from '@/models/Notification'
import { verifyWebhookSignature, PAYMENT_STATUSES } from '@/lib/nowpayments'
import { sendEmail, getChallengeCredentialsEmail, getChallengePurchasedEmail } from '@/lib/resend'
import { generateId } from '@/lib/api'

export async function POST(request: NextRequest) {
  try {
    const signature = request.headers.get('x-nowpayments-sig') || ''
    const rawBody = await request.text()

    // Verify webhook signature
    if (!verifyWebhookSignature(rawBody, signature)) {
      console.error('Invalid NOWPayments webhook signature')
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
    }

    const payload = JSON.parse(rawBody)
    const { payment_id, payment_status, order_id, price_amount, actually_paid } = payload

    await connectDB()

    const order = await Order.findOne({ orderId: order_id }).populate('challengeId userId')
    if (!order) {
      console.error('Order not found:', order_id)
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    // Update payment status
    order.paymentStatus = payment_status
    order.paymentId = payment_id

    if (payment_status === PAYMENT_STATUSES.FINISHED || payment_status === PAYMENT_STATUSES.CONFIRMED) {
      order.status = 'paid'
      await order.save()

      // Try to assign available trading account
      await assignTradingAccount(order)
    } else if (payment_status === PAYMENT_STATUSES.FAILED || payment_status === PAYMENT_STATUSES.EXPIRED) {
      order.status = 'failed'
      await order.save()

      // Notify user
      const user = await User.findById(order.userId)
      if (user) {
        await Notification.create({
          userId: user._id,
          title: 'Payment Failed',
          message: `Your payment for the challenge has failed. Please try again.`,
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

async function assignTradingAccount(order: InstanceType<typeof Order>) {
  const user = await User.findById(order.userId)
  if (!user) return

  // Find available account matching challenge type and size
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
    // Update order
    await Order.findByIdAndUpdate(order._id, {
      status: 'completed',
      accountId: availableAccount._id,
      accountAssigned: true,
      accountAssignedAt: new Date(),
      credentialsSent: true,
      credentialsSentAt: new Date(),
    })

    // Send credentials email
    await sendEmail({
      to: user.email,
      subject: '🎯 Your Elvaris Trading Credentials Are Ready!',
      html: getChallengeCredentialsEmail(user.firstName, {
        accountNumber: availableAccount.accountNumber,
        password: availableAccount.password,
        investorPassword: availableAccount.investorPassword,
        server: availableAccount.server,
        platform: availableAccount.platform,
        balance: availableAccount.balance.toLocaleString(),
        challengeName: `${order.challengeType.toUpperCase()} Challenge - $${order.accountSize.toLocaleString()}`,
      }),
    })

    // In-app notification
    await Notification.create({
      userId: user._id,
      title: '🎯 Trading Account Ready!',
      message: `Your ${order.challengeType} challenge account ($${order.accountSize.toLocaleString()}) has been assigned. Check your email for credentials.`,
      type: 'success',
      category: 'challenge',
      link: '/dashboard/challenges',
    })
  } else {
    // No account available - notify admin
    await Order.findByIdAndUpdate(order._id, { status: 'processing' })

    // Notify user
    await Notification.create({
      userId: user._id,
      title: 'Account Being Prepared',
      message: 'Your account is being prepared and will be delivered within 4 hours. We apologize for the delay.',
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

    // Alert admin
    const adminEmail = process.env.ADMIN_EMAIL
    if (adminEmail) {
      await sendEmail({
        to: adminEmail,
        subject: `⚠️ URGENT: No account available for Order ${order.orderId}`,
        html: `<p>Order ${order.orderId} paid but no ${order.challengeType} $${order.accountSize} account available. Please assign manually.</p>`,
      })
    }
  }
}
