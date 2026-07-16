import mongoose, { Schema, Document, Model } from 'mongoose'

export interface ITradingAccount extends Document {
  _id: mongoose.Types.ObjectId
  accountNumber: string
  password: string
  investorPassword: string
  server: string
  platform: 'cTrader' | 'MT4' | 'MT5'
  balance: number
  currency: string
  challengeType: '1-step' | '2-step' | 'instant'
  accountSize: number
  status: 'available' | 'assigned' | 'active' | 'funded' | 'expired' | 'failed' | 'breached'
  assignedTo?: mongoose.Types.ObjectId
  assignedAt?: Date
  orderId?: mongoose.Types.ObjectId
  ctraderAccountId?: string
  ctraderAccessToken?: string
  notes?: string
  breachReason?: string
  addedBy: mongoose.Types.ObjectId
  phase: number
  equity: number
  metrics?: {
    profit: number
    dailyDrawdown: number
    maxDrawdown: number
    winRate: number
    tradingDays: number
    lastSync: Date
  }
  createdAt: Date
  updatedAt: Date
}

const TradingAccountSchema = new Schema<ITradingAccount>(
  {
    accountNumber: { type: String, required: true, unique: true, trim: true },
    password: { type: String, required: true },
    investorPassword: { type: String, required: true },
    server: { type: String, required: true },
    platform: { type: String, enum: ['cTrader', 'MT4', 'MT5'], default: 'cTrader' },
    balance: { type: Number, required: true },
    currency: { type: String, default: 'USD' },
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
    ctraderAccountId: { type: String },
    ctraderAccessToken: { type: String, select: false },
    notes: { type: String },
    breachReason: { type: String },
    addedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    phase: { type: Number, default: 1 },
    equity: { type: Number },
    metrics: {
      profit: Number,
      dailyDrawdown: Number,
      maxDrawdown: Number,
      winRate: Number,
      tradingDays: Number,
      lastSync: Date
    }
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
