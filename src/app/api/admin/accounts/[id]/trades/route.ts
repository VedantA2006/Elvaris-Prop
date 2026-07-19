import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import TradingAccount from '@/models/TradingAccount'
import { getCurrentUser } from '@/lib/jwt'
import { apiError } from '@/lib/api'
import { generateId } from '@/lib/api'

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser()
    if (!user || user.role !== 'admin') return apiError('Forbidden', 403)

    const { id: accountId } = await params
    if (!accountId) return apiError('Account ID required', 400)

    const body = await request.json()
    const { action, trade } = body

    await connectDB()

    const account = await TradingAccount.findById(accountId)
    if (!account) return apiError('Account not found', 404)

    if (!account.metrics) {
      account.metrics = {} as any
    }
    if (!account.metrics!.trades) {
      account.metrics!.trades = []
    }

    if (action === 'clear') {
      account.metrics!.trades = []
      // Reset metrics
      account.metrics!.balance = account.accountSize
      account.metrics!.equity = account.accountSize
      account.metrics!.realizedPnl = 0
      account.metrics!.currentProfit = 0
      account.metrics!.totalTrades = 0
      account.metrics!.winTrades = 0
      account.metrics!.lossTrades = 0
      account.metrics!.winRate = 0
      account.metrics!.profitFactor = '0.00'
      account.metrics!.currentDrawdown = 0
    } else if (action === 'add' && trade) {
      // Append trade
      const newTrade = {
        id: generateId('TRD-'),
        symbol: trade.symbol || 'EURUSD',
        type: trade.type || 'BUY',
        volume: Number(trade.volume) || 0.1,
        openPrice: Number(trade.openPrice) || 0,
        closePrice: Number(trade.closePrice) || 0,
        pnl: Number(trade.pnl) || 0,
        closeTime: trade.closeTime ? new Date(trade.closeTime) : new Date(),
      }
      
      account.metrics!.trades.push(newTrade)

      // Recalculate metrics
      const trades = account.metrics!.trades
      
      let grossProfit = 0
      let grossLoss = 0
      let winTrades = 0
      let lossTrades = 0
      let realizedPnl = 0
      let maxPeak = account.accountSize

      trades.forEach((t: any) => {
        const pnl = Number(t.pnl)
        realizedPnl += pnl
        if (pnl > 0) {
          grossProfit += pnl
          winTrades++
        } else if (pnl < 0) {
          grossLoss += Math.abs(pnl)
          lossTrades++
        }
        const currentBal = account.accountSize + realizedPnl
        if (currentBal > maxPeak) maxPeak = currentBal
      })

      const totalTrades = trades.length
      const winRate = totalTrades > 0 ? (winTrades / totalTrades) * 100 : 0
      const profitFactor = grossLoss > 0 ? (grossProfit / grossLoss).toFixed(2) : grossProfit > 0 ? '999.00' : '0.00'
      const currentBalance = account.accountSize + realizedPnl
      
      const currentDrawdown = maxPeak - currentBalance

      account.metrics!.balance = currentBalance
      account.metrics!.equity = currentBalance + (account.metrics!.floatingPnl || 0)
      account.metrics!.realizedPnl = realizedPnl
      account.metrics!.currentProfit = currentBalance - account.accountSize
      account.metrics!.totalTrades = totalTrades
      account.metrics!.winTrades = winTrades
      account.metrics!.lossTrades = lossTrades
      account.metrics!.winRate = winRate
      account.metrics!.profitFactor = profitFactor
      account.metrics!.currentDrawdown = currentDrawdown > 0 ? currentDrawdown : 0
    } else {
      return apiError('Invalid action', 400)
    }
    
    account.metrics!.lastSync = new Date()
    await account.save()

    return NextResponse.json({ success: true, account })
  } catch (error) {
    console.error('Trade update error:', error)
    return apiError('Failed to update trades', 500)
  }
}
