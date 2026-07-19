/**
 * cTrader Open API Client
 * Uses cTrader's REST Web API endpoints for account data
 * Full WebSocket integration requires a persistent server (use with caution on Vercel)
 */

const CTRADER_API_BASE = 'https://api.spotware.com'

interface CTraderTokens {
  accessToken: string
  refreshToken?: string
}

interface AccountInfo {
  accountId: number
  balance: number
  equity: number
  usedMargin: number
  freeMargin: number
  marginLevel: number
  unrealizedPnl: number
  deposit: number
  currency: string
}

interface TradeRecord {
  orderId: number
  positionId: number
  symbol: string
  direction: 'BUY' | 'SELL'
  volume: number
  openPrice: number
  closePrice?: number
  openTime: string
  closeTime?: string
  grossProfit?: number
  swap?: number
  commission?: number
  netProfit?: number
  status: 'OPEN' | 'CLOSED'
}

interface DealRecord {
  dealId: number
  positionId: number
  orderId: number
  symbol: string
  direction: 'BUY' | 'SELL'
  volume: number
  filledVolume: number
  price: number
  commission: number
  swap: number
  pnl: number
  time: string
  status: 'FILLED' | 'PARTIALLY_FILLED' | 'REJECTED'
}

export async function getCTraderAccountInfo(
  accountId: string,
  accessToken: string
): Promise<AccountInfo> {
  const res = await fetch(
    `${CTRADER_API_BASE}/connect/tradingaccounts/${accountId}?access_token=${accessToken}`,
    { next: { revalidate: 30 } }
  )

  if (!res.ok) throw new Error(`cTrader API error: ${res.status}`)
  const data = await res.json()

  return {
    accountId: data.ctidTraderAccountId || parseInt(accountId),
    balance: (data.balance || 0) / 100,
    equity: (data.equity || 0) / 100,
    usedMargin: (data.usedMargin || 0) / 100,
    freeMargin: (data.freeMargin || 0) / 100,
    marginLevel: data.marginLevel || 0,
    unrealizedPnl: (data.unrealizedGrossProfit || 0) / 100,
    deposit: (data.balance || 0) / 100,
    currency: data.depositCurrency || 'USD',
  }
}

export async function getCTraderDeals(
  accountId: string,
  accessToken: string,
  fromTimestamp: number,
  toTimestamp: number
): Promise<DealRecord[]> {
  const res = await fetch(
    `${CTRADER_API_BASE}/connect/tradingaccounts/${accountId}/deals?from=${fromTimestamp}&to=${toTimestamp}&access_token=${accessToken}`,
    { next: { revalidate: 60 } }
  )

  if (!res.ok) throw new Error(`cTrader deals API error: ${res.status}`)
  const data = await res.json()

  return (data.deal || []).map((deal: Record<string, unknown>) => ({
    dealId: deal.dealId,
    positionId: deal.positionId,
    orderId: deal.orderId,
    symbol: deal.symbolName || 'UNKNOWN',
    direction: deal.tradeSide === 'BUY' ? 'BUY' : 'SELL',
    volume: (deal.volume as number || 0) / 100,
    filledVolume: (deal.filledVolume as number || 0) / 100,
    price: (deal.executionPrice as number || 0) / 100000,
    commission: (deal.commission as number || 0) / 100,
    swap: (deal.swap as number || 0) / 100,
    pnl: (deal.grossProfit as number || 0) / 100,
    time: new Date(deal.createTimestamp as number).toISOString(),
    status: deal.dealStatus as string || 'FILLED',
  }))
}

export async function getCTraderOpenPositions(
  accountId: string,
  accessToken: string
): Promise<TradeRecord[]> {
  const res = await fetch(
    `${CTRADER_API_BASE}/connect/tradingaccounts/${accountId}/openPositions?access_token=${accessToken}`,
    { next: { revalidate: 10 } }
  )

  if (!res.ok) throw new Error(`cTrader positions API error: ${res.status}`)
  const data = await res.json()

  return (data.position || []).map((pos: Record<string, unknown>) => ({
    orderId: pos.tradeData ? (pos.tradeData as Record<string, unknown>).orderId : 0,
    positionId: pos.positionId,
    symbol: pos.tradeData ? (pos.tradeData as Record<string, unknown>).symbolName : 'UNKNOWN',
    direction: pos.tradeData ? (pos.tradeData as Record<string, unknown>).tradeSide : 'BUY',
    volume: pos.tradeData ? (pos.tradeData as Record<string, unknown>).volume as number / 100 : 0,
    openPrice: (pos.price as number || 0) / 100000,
    openTime: new Date(pos.tradeData ? (pos.tradeData as Record<string, unknown>).openTimestamp as number : Date.now()).toISOString(),
    status: 'OPEN' as const,
  }))
}

export interface AccountAnalytics {
  balance: number
  equity: number
  startingBalance: number
  profitLoss: number
  profitLossPercent: number
  dailyDrawdown: number
  maxDrawdown: number
  winRate: number
  profitFactor: number
  totalTrades: number
  winningTrades: number
  losingTrades: number
  averageWin: number
  averageLoss: number
  bestTrade: number
  worstTrade: number
  averageRR: number
  tradingDays: number
  equityCurve: Array<{ date: string; equity: number; balance: number }>
  dailyPnL: Array<{ date: string; pnl: number }>
  drawdownCurve: Array<{ date: string; drawdown: number }>
  symbolBreakdown: Array<{ symbol: string; trades: number; pnl: number; winRate: number }>
  challengeStatus: {
    phase: number
    target: number
    currentProfit: number
    currentProfitPercent: number
    dailyLossLimit: number
    maxLossLimit: number
    passed: boolean
    failed: boolean
    failReason?: string
  }
}

export async function computeAccountAnalytics(
  accountId: string,
  accessToken: string,
  challengeConfig: {
    startingBalance: number
    profitTarget: number
    dailyDrawdown: number
    maxDrawdown: number
    phase: number
  }
): Promise<AccountAnalytics> {
  const now = Date.now()
  const thirtyDaysAgo = now - 30 * 24 * 60 * 60 * 1000

  const [accountInfo, deals] = await Promise.all([
    getCTraderAccountInfo(accountId, accessToken),
    getCTraderDeals(accountId, accessToken, thirtyDaysAgo, now),
  ])

  const closedDeals = deals.filter(d => d.status === 'FILLED')
  const profitDeals = closedDeals.filter(d => d.pnl > 0)
  const lossDeals = closedDeals.filter(d => d.pnl <= 0)

  const totalPnL = closedDeals.reduce((sum, d) => sum + d.pnl, 0)
  const grossProfit = profitDeals.reduce((sum, d) => sum + d.pnl, 0)
  const grossLoss = Math.abs(lossDeals.reduce((sum, d) => sum + d.pnl, 0))

  const winRate = closedDeals.length > 0 ? (profitDeals.length / closedDeals.length) * 100 : 0
  const profitFactor = grossLoss > 0 ? grossProfit / grossLoss : grossProfit > 0 ? 999 : 0

  const avgWin = profitDeals.length > 0 ? grossProfit / profitDeals.length : 0
  const avgLoss = lossDeals.length > 0 ? grossLoss / lossDeals.length : 0
  const avgRR = avgLoss > 0 ? avgWin / avgLoss : 0

  const bestTrade = closedDeals.length > 0 ? Math.max(...closedDeals.map(d => d.pnl)) : 0
  const worstTrade = closedDeals.length > 0 ? Math.min(...closedDeals.map(d => d.pnl)) : 0

  // Group by day for equity curve
  const dailyPnLMap: Record<string, number> = {}
  closedDeals.forEach(deal => {
    const day = deal.time.split('T')[0]
    dailyPnLMap[day] = (dailyPnLMap[day] || 0) + deal.pnl
  })

  const sortedDays = Object.keys(dailyPnLMap).sort()
  let runningBalance = challengeConfig.startingBalance
  const equityCurve = sortedDays.map(day => {
    runningBalance += dailyPnLMap[day]
    return { date: day, equity: runningBalance, balance: runningBalance }
  })

  const dailyPnL = sortedDays.map(day => ({ date: day, pnl: dailyPnLMap[day] }))

  // Calculate max drawdown
  let peakBalance = challengeConfig.startingBalance
  let maxDrawdown = 0
  const drawdownCurve = equityCurve.map(point => {
    if (point.balance > peakBalance) peakBalance = point.balance
    const dd = peakBalance > 0 ? ((peakBalance - point.balance) / peakBalance) * 100 : 0
    if (dd > maxDrawdown) maxDrawdown = dd
    return { date: point.date, drawdown: -dd }
  })

  // Daily drawdown (today)
  const todayKey = new Date().toISOString().split('T')[0]
  const todayPnL = dailyPnLMap[todayKey] || 0
  const dailyDrawdown = challengeConfig.startingBalance > 0
    ? (Math.abs(Math.min(0, todayPnL)) / challengeConfig.startingBalance) * 100
    : 0

  // Symbol breakdown
  const symbolMap: Record<string, { trades: number; pnl: number; wins: number }> = {}
  closedDeals.forEach(deal => {
    if (!symbolMap[deal.symbol]) symbolMap[deal.symbol] = { trades: 0, pnl: 0, wins: 0 }
    symbolMap[deal.symbol].trades++
    symbolMap[deal.symbol].pnl += deal.pnl
    if (deal.pnl > 0) symbolMap[deal.symbol].wins++
  })

  const symbolBreakdown = Object.entries(symbolMap).map(([symbol, data]) => ({
    symbol,
    trades: data.trades,
    pnl: data.pnl,
    winRate: (data.wins / data.trades) * 100,
  }))

  // Challenge status
  const profitPercent = challengeConfig.startingBalance > 0
    ? (totalPnL / challengeConfig.startingBalance) * 100
    : 0
  const passed = profitPercent >= challengeConfig.profitTarget
  const failedMaxDD = maxDrawdown >= challengeConfig.maxDrawdown
  const failedDailyDD = dailyDrawdown >= challengeConfig.dailyDrawdown

  return {
    balance: accountInfo.balance,
    equity: accountInfo.equity,
    startingBalance: challengeConfig.startingBalance,
    profitLoss: totalPnL,
    profitLossPercent: profitPercent,
    dailyDrawdown,
    maxDrawdown,
    winRate,
    profitFactor,
    totalTrades: closedDeals.length,
    winningTrades: profitDeals.length,
    losingTrades: lossDeals.length,
    averageWin: avgWin,
    averageLoss: avgLoss,
    bestTrade,
    worstTrade,
    averageRR: avgRR,
    tradingDays: sortedDays.length,
    equityCurve,
    dailyPnL,
    drawdownCurve,
    symbolBreakdown,
    challengeStatus: {
      phase: challengeConfig.phase,
      target: challengeConfig.profitTarget,
      currentProfit: totalPnL,
      currentProfitPercent: profitPercent,
      dailyLossLimit: challengeConfig.dailyDrawdown,
      maxLossLimit: challengeConfig.maxDrawdown,
      passed,
      failed: failedMaxDD || failedDailyDD,
      failReason: failedMaxDD
        ? 'Maximum drawdown limit exceeded'
        : failedDailyDD
        ? 'Daily loss limit exceeded'
        : undefined,
    },
  }
}
