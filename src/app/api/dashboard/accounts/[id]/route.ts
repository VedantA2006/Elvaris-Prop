export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import TradingAccount from '@/models/TradingAccount'
import { getCurrentUser } from '@/lib/jwt'
import { apiError } from '@/lib/api'
import { computeBybitAnalytics } from '@/lib/bybit'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const user = await getCurrentUser()
    if (!user) return apiError('Unauthorized', 401)

    await connectDB()

    const account = await TradingAccount.findOne({
      _id: id,
      assignedTo: user.userId,
    }).lean() as any

    if (!account) {
      return apiError('Account not found', 404)
    }

    const challengeName = account.challengeType === '1-step' ? '1-Step Evaluation'
      : account.challengeType === '2-step' ? '2-Step Evaluation'
      : 'Instant Funding'

    // ── If this is a Bybit account, fetch live data ───────────────────────────
    if (account.bybitUid && process.env.BYBIT_API_KEY) {
      try {
        const liveMetrics = await computeBybitAnalytics(
          account.bybitUid,
          account.accountSize,
          account.challengeType
        )

        return NextResponse.json({
          success: true,
          account: {
            ...account,
            challengeName,
            dataSource: 'bybit_live',
            metrics: liveMetrics,
          }
        })
      } catch (bybitErr: any) {
        console.error('[Bybit] Failed to fetch live data, using cached DB metrics:', bybitErr.message)
        // Fall through to return cached metrics from DB
      }
    }

    // ── Fallback: return saved metrics from DB ────────────────────────────────
    const dbMetrics = account.metrics || {}
    const metrics = {
      balance: dbMetrics.balance || account.balance || account.accountSize,
      equity: dbMetrics.equity || account.equity || account.accountSize,
      availableBalance: dbMetrics.availableBalance || account.accountSize,
      floatingPnl: dbMetrics.floatingPnl || 0,
      realizedPnl: dbMetrics.realizedPnl || 0,
      currentDrawdown: dbMetrics.currentDrawdown || 0,
      maxDrawdownLimit: dbMetrics.maxDrawdownLimit || account.accountSize * 0.08,
      dailyDrawdownLimit: dbMetrics.dailyDrawdownLimit || account.accountSize * 0.04,
      profitTarget: dbMetrics.profitTarget ?? (account.challengeType === 'instant' ? 0 : account.accountSize * 0.1),
      currentProfit: dbMetrics.currentProfit || 0,
      winRate: dbMetrics.winRate || 0,
      winTrades: dbMetrics.winTrades || 0,
      lossTrades: dbMetrics.lossTrades || 0,
      totalTrades: dbMetrics.totalTrades || 0,
      profitFactor: dbMetrics.profitFactor || '0.00',
      tradingDays: dbMetrics.tradingDays || 0,
      trades: [],
      openPositions: [],
    }

    return NextResponse.json({
      success: true,
      account: {
        ...account,
        challengeName,
        dataSource: account.bybitUid ? 'bybit_cached' : 'manual',
        metrics,
      }
    })
  } catch (error: any) {
    console.error('Account detail error:', error)
    return apiError('Internal server error', 500)
  }
}
