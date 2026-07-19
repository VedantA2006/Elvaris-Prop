export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import TradingAccount from '@/models/TradingAccount'
import Challenge from '@/models/Challenge'
import { computeAccountAnalytics } from '@/lib/ctrader'
import { getCurrentUser } from '@/lib/jwt'
import { apiError } from '@/lib/api'

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  
  try {
    const user = await getCurrentUser()
    if (!user) return apiError('Unauthorized', 401)

    await connectDB()

    const account = await TradingAccount.findById(id)
    if (!account) return apiError('Account not found', 404)

    // Ensure user owns account or is admin
    if (account.assignedTo?.toString() !== user.userId && user.role !== 'admin') {
      return apiError('Forbidden', 403)
    }

    if (!account.ctraderAccessToken) {
      return NextResponse.json({ success: true, account, analytics: null })
    }

    const challenge = await Challenge.findOne({ type: account.challengeType })
    if (!challenge) return apiError('Challenge configuration not found', 404)

    const stepConfig = challenge.steps.find((s: any) => s.phase === account.phase) || {
      profitTarget: 0, maxDailyLoss: 5, maxTotalLoss: 10, minTradingDays: 0
    }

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

    // Opportunistically update DB metrics
    account.balance = analytics.balance
    account.equity = analytics.equity
    account.metrics = {
      balance: analytics.balance,
      equity: analytics.equity,
      availableBalance: analytics.balance,
      floatingPnl: 0,
      realizedPnl: analytics.profitLoss,
      currentDrawdown: analytics.maxDrawdown,
      maxDrawdownLimit: account.accountSize * 0.08,
      dailyDrawdownLimit: account.accountSize * 0.04,
      profitTarget: 0,
      currentProfit: analytics.profitLoss,
      winRate: analytics.winRate,
      winTrades: 0,
      lossTrades: 0,
      totalTrades: 0,
      profitFactor: '0.00',
      tradingDays: analytics.tradingDays,
      profit: analytics.profitLoss,
      dailyDrawdown: analytics.dailyDrawdown,
      maxDrawdown: analytics.maxDrawdown,
      lastSync: new Date(),
      trades: account.metrics?.trades || [],
      openPositions: account.metrics?.openPositions || [],
    }
    await account.save()

    return NextResponse.json({ success: true, account, analytics })
  } catch (error) {
    console.error('Metrics API Error:', error)
    return apiError('Failed to load metrics', 500)
  }
}
