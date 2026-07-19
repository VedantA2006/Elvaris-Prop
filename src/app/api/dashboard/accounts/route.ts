export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import TradingAccount from '@/models/TradingAccount'
import { getCurrentUser } from '@/lib/jwt'
import { apiError } from '@/lib/api'

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) return apiError('Unauthorized', 401)

    await connectDB()

    const accounts = await TradingAccount.find({ assignedTo: user.userId })
      .sort({ createdAt: -1 })
      .lean()

    const mappedAccounts = accounts.map((acc: any) => ({
      ...acc,
      challenge: {
        name: acc.challengeType === '1-step' ? '1-Step Evaluation' 
              : acc.challengeType === '2-step' ? '2-Step Evaluation' 
              : 'Instant Funding'
      },
      metrics: acc.metrics || {
        balance: acc.balance,
        equity: acc.balance,
        profitTarget: acc.challengeType === 'instant' ? 0 : acc.balance * 0.1,
        maxDrawdownLimit: acc.balance * 0.08
      }
    }))

    return NextResponse.json({ accounts: mappedAccounts })
  } catch (error) {
    console.error('Accounts error:', error)
    return apiError('Internal server error', 500)
  }
}
