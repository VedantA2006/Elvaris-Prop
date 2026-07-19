export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import TradingAccount from '@/models/TradingAccount'
import Notification from '@/models/Notification'
import { computeBybitAnalytics } from '@/lib/bybit'
import { sendEmail } from '@/lib/resend'
import User from '@/models/User'

// Triggered by Vercel Cron (vercel.json) every 1 minute or by external cron service
export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization')
    if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const bybitEnabled = !!(process.env.BYBIT_API_KEY && process.env.BYBIT_API_SECRET)
    if (!bybitEnabled) {
      return NextResponse.json({ success: true, message: 'Bybit not configured — skipping sync' })
    }

    await connectDB()

    // Find all Bybit-powered accounts that are active or assigned
    const accounts = await TradingAccount.find({
      bybitUid: { $exists: true, $ne: null },
      status: { $in: ['assigned', 'active'] },
    }).lean() as any[]

    const results = { synced: 0, failed: 0, breached: 0, passed: 0 }

    for (const account of accounts) {
      try {
        // Mark as syncing
        await TradingAccount.findByIdAndUpdate(account._id, { bybitSyncStatus: 'syncing' })

        const analytics = await computeBybitAnalytics(
          account.bybitUid,
          account.accountSize,
          account.challengeType
        )

        const user = await User.findById(account.assignedTo)

        // Check challenge rules
        let newStatus = account.status
        let breachReason = ''
        let passed = false

        if (analytics.currentDrawdown >= analytics.maxDrawdownLimit) {
          newStatus = 'breached'
          breachReason = `Maximum drawdown limit exceeded: $${analytics.currentDrawdown.toFixed(2)} / $${analytics.maxDrawdownLimit.toFixed(2)}`
          results.breached++
        } else if (analytics.floatingPnl < 0 && Math.abs(analytics.floatingPnl) >= analytics.dailyDrawdownLimit) {
          newStatus = 'breached'
          breachReason = `Daily drawdown limit exceeded: $${Math.abs(analytics.floatingPnl).toFixed(2)} / $${analytics.dailyDrawdownLimit.toFixed(2)}`
          results.breached++
        } else if (analytics.profitTarget > 0 && analytics.currentProfit >= analytics.profitTarget && analytics.tradingDays >= 1) {
          passed = true
          results.passed++
        }

        // Save updated metrics to DB
        await TradingAccount.findByIdAndUpdate(account._id, {
          balance: analytics.balance,
          equity: analytics.equity,
          status: newStatus,
          breachReason: breachReason || undefined,
          bybitSyncStatus: 'synced',
          bybitSyncError: undefined,
          lastBybitSync: new Date(),
          metrics: {
            balance: analytics.balance,
            equity: analytics.equity,
            availableBalance: analytics.availableBalance,
            floatingPnl: analytics.floatingPnl,
            realizedPnl: analytics.realizedPnl,
            currentDrawdown: analytics.currentDrawdown,
            maxDrawdownLimit: analytics.maxDrawdownLimit,
            dailyDrawdownLimit: analytics.dailyDrawdownLimit,
            profitTarget: analytics.profitTarget,
            currentProfit: analytics.currentProfit,
            winRate: analytics.winRate,
            winTrades: analytics.winTrades,
            lossTrades: analytics.lossTrades,
            totalTrades: analytics.totalTrades,
            profitFactor: analytics.profitFactor,
            tradingDays: analytics.tradingDays,
            profit: analytics.realizedPnl,
            dailyDrawdown: Math.abs(analytics.floatingPnl < 0 ? analytics.floatingPnl : 0),
            maxDrawdown: analytics.currentDrawdown,
            lastSync: new Date(),
          }
        })

        // Handle breach
        if (newStatus === 'breached' && account.status !== 'breached') {
          if (user) {
            await Notification.create({
              userId: account.assignedTo,
              title: '⚠️ Account Breached',
              message: `Your account #${account.accountNumber} has been breached: ${breachReason}`,
              type: 'error',
              category: 'challenge',
              link: `/dashboard/challenges/${account._id}`,
            })

            await sendEmail({
              to: user.email,
              subject: `Account Breached — ${account.accountNumber}`,
              html: `<p>Hello ${user.firstName},</p><p>Your account <strong>#${account.accountNumber}</strong> has been breached.<br>Reason: <strong>${breachReason}</strong></p><p>Contact support if you have any questions.</p>`,
            })
          }
        }

        // Handle phase pass
        if (passed && account.status !== 'funded') {
          if (user) {
            await Notification.create({
              userId: account.assignedTo,
              title: '🎉 Challenge Passed!',
              message: `Congratulations! You passed the ${account.challengeType} challenge on account #${account.accountNumber}. Our team will contact you shortly.`,
              type: 'success',
              category: 'challenge',
              link: `/dashboard/challenges/${account._id}`,
            })

            await sendEmail({
              to: user.email,
              subject: `🎉 Challenge Passed — ${account.accountNumber}`,
              html: `<p>Hello ${user.firstName},</p><p>Congratulations! You have passed the <strong>${account.challengeType.toUpperCase()} Challenge</strong> on account <strong>#${account.accountNumber}</strong>! Our team will be in touch shortly to process your funding.</p>`,
            })
          }
        }

        results.synced++
      } catch (err: any) {
        console.error(`[Bybit Sync] Failed for account ${account.accountNumber}:`, err.message)
        await TradingAccount.findByIdAndUpdate(account._id, {
          bybitSyncStatus: 'error',
          bybitSyncError: err.message,
        })
        results.failed++
      }
    }

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      ...results,
      total: accounts.length,
    })
  } catch (error: any) {
    console.error('[Bybit Sync] Cron job error:', error)
    return NextResponse.json({ error: 'Sync failed', details: error.message }, { status: 500 })
  }
}
