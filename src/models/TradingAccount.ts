import mongoose, { Schema, Document, Model } from 'mongoose'

export interface ITradingAccount extends Document {
  _id: mongoose.Types.ObjectId
  // ── Core account fields ──────────────────────────────
  accountNumber: string
  password: string
  investorPassword: string
  server: string
  platform: 'cTrader' | 'MT4' | 'MT5' | 'Bybit'
  balance: number
  currency: string
  challengeType: '1-step' | '2-step' | 'instant'
  accountSize: number
  status: 'available' | 'assigned' | 'active' | 'funded' | 'expired' | 'failed' | 'breached'
  assignedTo?: mongoose.Types.ObjectId
  assignedAt?: Date
  orderId?: mongoose.Types.ObjectId
  notes?: string
  breachReason?: string
  addedBy: mongoose.Types.ObjectId
  phase: number
  equity: number
  contractSigned: boolean
  contractSignedAt?: Date
  // ── Legacy cTrader fields ─────────────────────────────
  ctraderAccountId?: string
  ctraderAccessToken?: string
  // ── Bybit Demo Trading fields ─────────────────────────
  bybitUid?: string            // Sub-member UID in Bybit
  bybitAccountId?: string      // Bybit account ID
  bybitSyncStatus?: 'pending' | 'syncing' | 'synced' | 'error'
  bybitSyncError?: string
  lastBybitSync?: Date
  // ── Live Metrics (synced from Bybit or cTrader) ───────
  metrics?: {
    balance: number
    equity: number
    availableBalance: number
    floatingPnl: number
    realizedPnl: number
    currentDrawdown: number
    maxDrawdownLimit: number
    dailyDrawdownLimit: number
    profitTarget: number
    currentProfit: number
    winRate: number
    winTrades: number
    lossTrades: number
    totalTrades: number
    profitFactor: string
    tradingDays: number
    // Legacy fields
    profit: number
    dailyDrawdown: number
    maxDrawdown: number
    lastSync: Date
    trades: any[]
    openPositions: any[]
  }
  createdAt: Date
  updatedAt: Date
}

const TradingAccountSchema = new Schema<ITradingAccount>(
  {
    // ── Core fields ──────────────────────────────────────
    accountNumber: { type: String, required: true, unique: true, trim: true },
    password: { type: String, required: true },
    investorPassword: { type: String, required: true },
    server: { type: String, required: true },
    platform: { type: String, enum: ['cTrader', 'MT4', 'MT5', 'Bybit'], default: 'Bybit' },
    balance: { type: Number, required: true },
    currency: { type: String, default: 'USDT' },
    challengeType: { type: String, enum: ['1-step', '2-step', 'instant'], required: true },
    accountSize: { type: Number, required: true },
    status: {
      type: String,
      enum: ['available', 'assigned', 'active', 'funded', 'expired', 'failed', 'breached'],
      default: 'available',
    },
    assignedTo: { type: Schema.Types.ObjectId, ref: 'User' },
    assignedAt: { type: Date },
    orderId: { type: Schema.Types.ObjectId, ref: 'Order' },
    notes: { type: String },
    breachReason: { type: String },
    addedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    phase: { type: Number, default: 1 },
    equity: { type: Number, default: 0 },
    contractSigned: { type: Boolean, default: false },
    contractSignedAt: { type: Date },
    // ── Legacy cTrader ───────────────────────────────────
    ctraderAccountId: { type: String },
    ctraderAccessToken: { type: String, select: false },
    // ── Bybit Demo ───────────────────────────────────────
    bybitUid: { type: String, index: true },
    bybitAccountId: { type: String },
    bybitSyncStatus: { type: String, enum: ['pending', 'syncing', 'synced', 'error'], default: 'pending' },
    bybitSyncError: { type: String },
    lastBybitSync: { type: Date },
    // ── Live Metrics ─────────────────────────────────────
    metrics: {
      balance: { type: Number, default: 0 },
      equity: { type: Number, default: 0 },
      availableBalance: { type: Number, default: 0 },
      floatingPnl: { type: Number, default: 0 },
      realizedPnl: { type: Number, default: 0 },
      currentDrawdown: { type: Number, default: 0 },
      maxDrawdownLimit: { type: Number, default: 0 },
      dailyDrawdownLimit: { type: Number, default: 0 },
      profitTarget: { type: Number, default: 0 },
      currentProfit: { type: Number, default: 0 },
      winRate: { type: Number, default: 0 },
      winTrades: { type: Number, default: 0 },
      lossTrades: { type: Number, default: 0 },
      totalTrades: { type: Number, default: 0 },
      profitFactor: { type: String, default: '0.00' },
      tradingDays: { type: Number, default: 0 },
      // Legacy
      profit: { type: Number, default: 0 },
      dailyDrawdown: { type: Number, default: 0 },
      maxDrawdown: { type: Number, default: 0 },
      lastSync: { type: Date },
      trades: { type: [Schema.Types.Mixed], default: [] },
      openPositions: { type: [Schema.Types.Mixed], default: [] },
    },
  },
  { timestamps: true }
)

TradingAccountSchema.index({ status: 1, challengeType: 1, accountSize: 1 })
TradingAccountSchema.index({ assignedTo: 1 })
TradingAccountSchema.index({ accountNumber: 1 })

const TradingAccount: Model<ITradingAccount> =
  mongoose.models.TradingAccount ||
  mongoose.model<ITradingAccount>('TradingAccount', TradingAccountSchema)
export default TradingAccount
