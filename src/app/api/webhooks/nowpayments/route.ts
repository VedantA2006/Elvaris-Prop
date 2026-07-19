export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Order from '@/models/Order'
import TradingAccount from '@/models/TradingAccount'
import User from '@/models/User'
import Notification from '@/models/Notification'
import { verifyWebhookSignature, PAYMENT_STATUSES } from '@/lib/nowpayments'
import { sendEmail, getChallengeCredentialsEmail, getChallengePurchasedEmail } from '@/lib/resend'
import { generateId } from '@/lib/api'
import { createDemoMember } from '@/lib/bybit'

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
    const { payment_id, payment_status, order_id } = payload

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
      await assignTradingAccount(order)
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

export async function assignTradingAccount(order: InstanceType<typeof Order>) {
  const user = await User.findById(order.userId)
  if (!user) return

  const bybitEnabled = !!(process.env.BYBIT_API_KEY && process.env.BYBIT_API_SECRET)

  if (bybitEnabled) {
    await assignBybitDemoAccount(order, user)
  } else {
    await assignPoolAccount(order, user)
  }
}

// ── Bybit Auto-Create Flow ────────────────────────────────────────────────────

async function assignBybitDemoAccount(order: InstanceType<typeof Order>, user: any) {
  try {
    // 1. Create a Bybit demo sub-member under our master account
    const bybitUid = await createDemoMember()

    // 2. Generate a unique account identifier
    const accountNumber = `BYB-${generateId('').toUpperCase().slice(0, 8)}`

    // 3. Create TradingAccount record in DB
    const account = await TradingAccount.create({
      accountNumber,
      password: `Elvaris@${Math.random().toString(36).slice(2, 10)}`,
      investorPassword: `Inv@${Math.random().toString(36).slice(2, 10)}`,
      server: 'Bybit Demo',
      platform: 'Bybit',
      balance: order.accountSize,
      currency: 'USDT',
      challengeType: order.challengeType,
      accountSize: order.accountSize,
      status: 'active',
      assignedTo: order.userId,
      assignedAt: new Date(),
      orderId: order._id,
      bybitUid,
      bybitSyncStatus: 'pending',
      addedBy: order.userId,
      metrics: {
        balance: order.accountSize,
        equity: order.accountSize,
        availableBalance: order.accountSize,
        floatingPnl: 0,
        realizedPnl: 0,
        currentDrawdown: 0,
        maxDrawdownLimit: order.accountSize * 0.08,
        dailyDrawdownLimit: order.accountSize * 0.04,
        profitTarget: order.challengeType === 'instant' ? 0 : order.accountSize * 0.1,
        currentProfit: 0,
        winRate: 0,
        winTrades: 0,
        lossTrades: 0,
        totalTrades: 0,
        profitFactor: '0.00',
        tradingDays: 0,
        profit: 0,
        dailyDrawdown: 0,
        maxDrawdown: 0,
        lastSync: new Date(),
      }
    })

    // 4. Update order
    await Order.findByIdAndUpdate(order._id, {
      status: 'completed',
      accountId: account._id,
      accountAssigned: true,
      accountAssignedAt: new Date(),
      credentialsSent: true,
      credentialsSentAt: new Date(),
    })

    // 5. Email user their Bybit demo UID + dashboard link
    await sendEmail({
      to: user.email,
      subject: '🎯 Your Elvaris Trading Account Is Ready!',
      html: getChallengeCredentialsEmail(user.firstName, {
        accountNumber: accountNumber,
        password: account.password,
        investorPassword: account.investorPassword,
        server: 'Bybit Demo',
        platform: 'Bybit',
        balance: order.accountSize.toLocaleString(),
        challengeName: `${order.challengeType.toUpperCase()} Challenge - $${order.accountSize.toLocaleString()}`,
      }),
    })

    // 6. Dashboard notification
    await Notification.create({
      userId: user._id,
      title: '🎯 Trading Account Ready!',
      message: `Your ${order.challengeType} challenge ($${order.accountSize.toLocaleString()}) is live on Bybit Demo. Check your dashboard!`,
      type: 'success',
      category: 'challenge',
      link: '/dashboard/challenges',
    })

    console.log(`[Bybit] Created demo account ${accountNumber} (UID: ${bybitUid}) for user ${user.email}`)
  } catch (err: any) {
    console.error('[Bybit] Failed to create demo account:', err.message)

    // Rollback: mark order as processing, alert admin
    await Order.findByIdAndUpdate(order._id, { status: 'processing' })

    await Notification.create({
      userId: user._id,
      title: 'Account Being Prepared',
      message: 'Your purchase was successful! Your trading account is being set up and will be ready within 4 hours.',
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
        subject: `⚠️ Bybit Account Creation Failed — Order ${order.orderId}`,
        html: `<p>Order ${order.orderId} paid but Bybit account creation failed.<br>Error: ${err.message}<br>Please create manually.</p>`,
      })
    }
  }
}

// ── Legacy Pool Assignment Flow (fallback when no Bybit keys) ─────────────────

async function assignPoolAccount(order: InstanceType<typeof Order>, user: any) {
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
      credentialsSent: true,
      credentialsSentAt: new Date(),
    })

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

    await Notification.create({
      userId: user._id,
      title: '🎯 Trading Account Ready!',
      message: `Your ${order.challengeType} challenge account ($${order.accountSize.toLocaleString()}) has been assigned. Check your email for credentials.`,
      type: 'success',
      category: 'challenge',
      link: '/dashboard/challenges',
    })
  } else {
    await Order.findByIdAndUpdate(order._id, { status: 'processing' })

    await Notification.create({
      userId: user._id,
      title: 'Account Being Prepared',
      message: 'Your account is being prepared and will be delivered within 4 hours.',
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
        html: `<p>Order ${order.orderId} paid but no ${order.challengeType} $${order.accountSize} account available. Please assign manually.</p>`,
      })
    }
  }
}
