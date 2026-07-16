import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import TradingAccount from '@/models/TradingAccount'
import Notification from '@/models/Notification'
import Challenge from '@/models/Challenge'
import { computeAccountAnalytics } from '@/lib/ctrader'
import { sendEmail } from '@/lib/resend'

// This endpoint should be triggered by Vercel Cron or an external service every X minutes
export async function GET(request: NextRequest) {
  try {
    // Verify cron secret if used (Optional but recommended for security)
    const authHeader = request.headers.get('authorization')
    if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await connectDB()

    // Find all active accounts that need syncing
    const activeAccounts = await TradingAccount.find({ status: 'active' }).populate('assignedTo')
    const challengesCache: Record<string, any> = {}

    for (const account of activeAccounts) {
      try {
        if (!account.ctraderAccessToken) continue

        // Cache challenge configs to avoid DB hits per account
        if (!challengesCache[account.challengeType]) {
          challengesCache[account.challengeType] = await Challenge.findOne({ type: account.challengeType })
        }
        
        const challengeConfig = challengesCache[account.challengeType]
        if (!challengeConfig) continue

        // Get step configuration for current phase
        const stepConfig = challengeConfig.steps.find((s: any) => s.phase === account.phase) || {
          profitTarget: 0, maxDailyLoss: 5, maxTotalLoss: 10, minTradingDays: 0
        }

        // Sync metrics from cTrader REST API
        const analytics = await computeAccountAnalytics(
          account.accountNumber,
          account.ctraderAccessToken,
          {
            startingBalance: account.accountSize,
            profitTarget: stepConfig.profitTarget,
            dailyDrawdown: stepConfig.maxDailyLoss,
            maxDrawdown: stepConfig.maxTotalLoss,
            phase: account.phase
          }
        )

        const { challengeStatus, balance, equity } = analytics

        // Update Account in DB
        account.balance = balance
        account.equity = equity
        account.metrics = {
          profit: analytics.profitLoss,
          dailyDrawdown: analytics.dailyDrawdown,
          maxDrawdown: analytics.maxDrawdown,
          winRate: analytics.winRate,
          tradingDays: analytics.tradingDays,
          lastSync: new Date()
        }

        if (challengeStatus.failed) {
          account.status = 'breached'
          account.breachReason = challengeStatus.failReason
          
          await Notification.create({
            userId: account.assignedTo,
            title: 'Account Breached',
            message: `Your account #${account.accountNumber} has breached the rules: ${challengeStatus.failReason}.`,
            type: 'error',
            category: 'account',
            link: `/dashboard/metrics/${account._id}`,
          })
          
          // Send Breach Email
          const user = account.assignedTo as any
          await sendEmail({
            to: user.email,
            subject: `Account Breached - ${account.accountNumber}`,
            html: `<p>Hello ${user.firstName},</p><p>Unfortunately, your account #${account.accountNumber} has breached the rules: <strong>${challengeStatus.failReason}</strong>.</p>`
          })
        } 
        else if (challengeStatus.passed && analytics.tradingDays >= stepConfig.minTradingDays) {
          account.status = 'passed'
          account.passedAt = new Date()

          await Notification.create({
            userId: account.assignedTo,
            title: 'Phase Passed! 🎉',
            message: `Congratulations! You have passed Phase ${account.phase} on account #${account.accountNumber}.`,
            type: 'success',
            category: 'account',
            link: `/dashboard/metrics/${account._id}`,
          })

          // Send Pass Email
          const user = account.assignedTo as any
          await sendEmail({
            to: user.email,
            subject: `🎉 Phase ${account.phase} Passed - Elvaris`,
            html: `<p>Congratulations ${user.firstName},</p><p>You have successfully passed Phase ${account.phase} on account #${account.accountNumber}! Our team is preparing your next account.</p>`
          })
        }

        await account.save()
      } catch (err) {
        console.error(`Failed to sync account ${account.accountNumber}:`, err)
      }
    }

    return NextResponse.json({ success: true, synced: activeAccounts.length })
  } catch (error) {
    console.error('Cron job error:', error)
    return NextResponse.json({ error: 'Sync failed' }, { status: 500 })
  }
}
