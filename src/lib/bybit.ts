import crypto from 'crypto'
import axios, { AxiosInstance } from 'axios'

// ============================================================
// BYBIT V5 REST API CLIENT
// Uses HMAC-SHA256 signing — required for all private endpoints
// ============================================================

const BYBIT_BASE = process.env.BYBIT_BASE_URL || 'https://api.bybit.com'
const RECV_WINDOW = '5000'

function sign(apiSecret: string, params: string): string {
  return crypto.createHmac('sha256', apiSecret).update(params).digest('hex')
}

function buildHeaders(apiKey: string, apiSecret: string, body: string = '') {
  const timestamp = Date.now().toString()
  const toSign = timestamp + apiKey + RECV_WINDOW + body
  const signature = sign(apiSecret, toSign)
  return {
    'X-BAPI-API-KEY': apiKey,
    'X-BAPI-SIGN': signature,
    'X-BAPI-SIGN-TYPE': '2',
    'X-BAPI-TIMESTAMP': timestamp,
    'X-BAPI-RECV-WINDOW': RECV_WINDOW,
    'Content-Type': 'application/json',
  }
}

function buildQueryString(params: Record<string, string | number | undefined>): string {
  return Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== '')
    .map(([k, v]) => `${k}=${v}`)
    .join('&')
}

function getMasterKeys() {
  const apiKey = process.env.BYBIT_API_KEY
  const apiSecret = process.env.BYBIT_API_SECRET
  if (!apiKey || !apiSecret) {
    throw new Error('BYBIT_API_KEY and BYBIT_API_SECRET are not configured in .env.local')
  }
  return { apiKey, apiSecret }
}

// ============================================================
// PRIVATE GET REQUEST (authenticated)
// ============================================================
async function bybitGet<T = any>(
  endpoint: string,
  params: Record<string, string | number | undefined> = {},
  apiKey?: string,
  apiSecret?: string
): Promise<T> {
  const keys = apiKey && apiSecret ? { apiKey, apiSecret } : getMasterKeys()
  const qs = buildQueryString(params)
  const url = `${BYBIT_BASE}${endpoint}${qs ? '?' + qs : ''}`
  const headers = buildHeaders(keys.apiKey, keys.apiSecret, qs)

  const res = await axios.get(url, { headers })
  if (res.data.retCode !== 0) {
    throw new Error(`Bybit API Error [${res.data.retCode}]: ${res.data.retMsg}`)
  }
  return res.data.result
}

// ============================================================
// PRIVATE POST REQUEST (authenticated)
// ============================================================
async function bybitPost<T = any>(
  endpoint: string,
  body: Record<string, any> = {},
  apiKey?: string,
  apiSecret?: string
): Promise<T> {
  const keys = apiKey && apiSecret ? { apiKey, apiSecret } : getMasterKeys()
  const bodyStr = JSON.stringify(body)
  const url = `${BYBIT_BASE}${endpoint}`
  const headers = buildHeaders(keys.apiKey, keys.apiSecret, bodyStr)

  const res = await axios.post(url, bodyStr, { headers })
  if (res.data.retCode !== 0) {
    throw new Error(`Bybit API Error [${res.data.retCode}]: ${res.data.retMsg}`)
  }
  return res.data.result
}

// ============================================================
// INTERFACES
// ============================================================

export interface BybitDemoMember {
  uid: string
  subMemberId?: string
}

export interface BybitWalletBalance {
  balance: number
  equity: number
  availableBalance: number
  totalMarginBalance: number
  totalPerpUPL: number          // Unrealized PnL
  totalWalletBalance: number
  totalInitialMargin: number
  totalMaintenanceMargin: number
}

export interface BybitPosition {
  symbol: string
  side: 'Buy' | 'Sell'
  size: string
  avgPrice: string
  markPrice: string
  unrealisedPnl: string
  cumRealisedPnl: string
  liqPrice: string
  leverage: string
  stopLoss: string
  takeProfit: string
  createdTime: string
}

export interface BybitTrade {
  symbol: string
  orderId: string
  side: 'Buy' | 'Sell'
  orderType: string
  execPrice: string
  execQty: string
  execFee: string
  execTime: string
  closedSize: string
  execId: string
}

export interface BybitClosedPnl {
  symbol: string
  side: string
  qty: string
  entryPrice: string
  exitPrice: string
  closedSize: string
  closedPnl: string
  fillCount: string
  leverage: string
  createdTime: string
  updatedTime: string
}

// ============================================================
// API METHODS
// ============================================================

/**
 * Create a Bybit demo sub-member under the master account.
 * If one already exists for these keys, it returns the existing UID.
 */
export async function createDemoMember(): Promise<string> {
  const result = await bybitPost<{ uid: string }>('/v5/user/create-demo-member', {})
  return result.uid
}

/**
 * Get wallet balance for a specific UID using master API keys.
 * accountType: UNIFIED (default for most accounts)
 */
export async function getWalletBalance(uid: string): Promise<BybitWalletBalance> {
  const result = await bybitGet<{ list: any[] }>('/v5/account/wallet-balance', {
    accountType: 'UNIFIED',
    memberId: uid,
  })

  const account = result.list?.[0]
  if (!account) {
    return {
      balance: 0, equity: 0, availableBalance: 0, totalMarginBalance: 0,
      totalPerpUPL: 0, totalWalletBalance: 0, totalInitialMargin: 0, totalMaintenanceMargin: 0
    }
  }

  return {
    balance: parseFloat(account.totalWalletBalance || '0'),
    equity: parseFloat(account.totalEquity || account.totalMarginBalance || '0'),
    availableBalance: parseFloat(account.totalAvailableBalance || '0'),
    totalMarginBalance: parseFloat(account.totalMarginBalance || '0'),
    totalPerpUPL: parseFloat(account.totalPerpUPL || '0'),
    totalWalletBalance: parseFloat(account.totalWalletBalance || '0'),
    totalInitialMargin: parseFloat(account.totalInitialMargin || '0'),
    totalMaintenanceMargin: parseFloat(account.totalMaintenanceMargin || '0'),
  }
}

/**
 * Get open positions for a specific UID.
 */
export async function getPositions(uid: string): Promise<BybitPosition[]> {
  const result = await bybitGet<{ list: any[] }>('/v5/position/list', {
    category: 'linear',
    settleCoin: 'USDT',
    memberId: uid,
  })
  return result.list || []
}

/**
 * Get closed trade executions for a specific UID.
 */
export async function getTradeHistory(uid: string, limit = 50): Promise<BybitTrade[]> {
  const result = await bybitGet<{ list: any[] }>('/v5/execution/list', {
    category: 'linear',
    limit,
    memberId: uid,
  })
  return result.list || []
}

/**
 * Get closed PnL history for a specific UID.
 */
export async function getClosedPnL(uid: string, limit = 50): Promise<BybitClosedPnl[]> {
  const result = await bybitGet<{ list: any[] }>('/v5/position/closed-pnl', {
    category: 'linear',
    limit,
    memberId: uid,
  })
  return result.list || []
}

/**
 * Transfer funds (USDT) into a demo sub-member's account from master.
 * Used to set the initial challenge balance.
 */
export async function transferFundsToMember(uid: string, amountUSDT: number): Promise<void> {
  const transferId = `elvaris-${uid}-${Date.now()}`
  await bybitPost('/v5/asset/transfer/inter-transfer', {
    transferId,
    coin: 'USDT',
    amount: amountUSDT.toString(),
    fromAccountType: 'UNIFIED',
    toAccountType: 'UNIFIED',
    toMemberId: uid,
  })
}

/**
 * Compute aggregated analytics from closed PnL and positions.
 * Returns everything the dashboard needs.
 */
export async function computeBybitAnalytics(uid: string, accountSize: number, challengeType: string) {
  try {
    const [walletBalance, positions, closedPnl] = await Promise.all([
      getWalletBalance(uid),
      getPositions(uid),
      getClosedPnL(uid, 100),
    ])

    const totalClosedPnl = closedPnl.reduce((sum, t) => sum + parseFloat(t.closedPnl || '0'), 0)
    const winTrades = closedPnl.filter(t => parseFloat(t.closedPnl) > 0).length
    const lossTrades = closedPnl.filter(t => parseFloat(t.closedPnl) < 0).length
    const winRate = closedPnl.length > 0 ? Math.round((winTrades / closedPnl.length) * 100) : 0

    const totalWins = closedPnl.filter(t => parseFloat(t.closedPnl) > 0).reduce((sum, t) => sum + parseFloat(t.closedPnl), 0)
    const totalLosses = Math.abs(closedPnl.filter(t => parseFloat(t.closedPnl) < 0).reduce((sum, t) => sum + parseFloat(t.closedPnl), 0))
    const profitFactor = totalLosses > 0 ? (totalWins / totalLosses).toFixed(2) : totalWins > 0 ? '∞' : '0.00'

    const balance = walletBalance.balance || accountSize
    const equity = walletBalance.equity || balance
    const startBalance = accountSize
    const drawdown = Math.max(0, startBalance - Math.min(balance, equity))
    const maxDrawdownLimit = accountSize * 0.08
    const dailyDrawdownLimit = accountSize * 0.04
    const profitTarget = challengeType === 'instant' ? 0 : accountSize * 0.1
    const currentProfit = balance - startBalance

    // Count unique trading days
    const tradingDays = new Set(
      closedPnl.map(t => new Date(parseInt(t.updatedTime)).toDateString())
    ).size

    // Build trades list for dashboard
    const trades = closedPnl.slice(0, 50).map(t => ({
      id: `${t.symbol}-${t.updatedTime}`,
      symbol: t.symbol,
      type: t.side === 'Buy' ? 'BUY' : 'SELL',
      volume: t.closedSize,
      openPrice: t.entryPrice,
      closePrice: t.exitPrice,
      openTime: new Date(parseInt(t.createdTime)).toISOString(),
      closeTime: new Date(parseInt(t.updatedTime)).toISOString(),
      pnl: parseFloat(parseFloat(t.closedPnl).toFixed(2)),
    }))

    // Build open positions list
    const openPositions = positions.map(p => ({
      symbol: p.symbol,
      side: p.side,
      size: p.size,
      avgPrice: p.avgPrice,
      markPrice: p.markPrice,
      unrealisedPnl: parseFloat(p.unrealisedPnl),
      leverage: p.leverage,
      stopLoss: p.stopLoss,
      takeProfit: p.takeProfit,
    }))

    return {
      balance,
      equity,
      availableBalance: walletBalance.availableBalance,
      floatingPnl: walletBalance.totalPerpUPL,
      realizedPnl: totalClosedPnl,
      currentDrawdown: drawdown,
      maxDrawdownLimit,
      dailyDrawdownLimit,
      profitTarget,
      currentProfit,
      winRate,
      winTrades,
      lossTrades,
      totalTrades: closedPnl.length,
      profitFactor,
      tradingDays,
      trades,
      openPositions,
    }
  } catch (err: any) {
    console.error(`Bybit analytics error for UID ${uid}:`, err.message)
    throw err
  }
}

/**
 * Test the connection using master API keys.
 * Returns account info if successful.
 */
export async function testConnection(): Promise<{ uid: string; email: string }> {
  const result = await bybitGet<{ uid: string; email: string }>('/v5/user/query-api')
  return result
}
