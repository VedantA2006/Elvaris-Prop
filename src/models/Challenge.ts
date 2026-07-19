import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IChallengeStep {
  phase: number
  profitTarget: number
  maxDailyLoss: number
  maxTotalLoss: number
  minTradingDays: number
}

export interface IChallengePricing {
  accountSize: number
  price: number
  originalPrice?: number
  isPopular?: boolean
}

export interface IChallenge extends Document {
  _id: mongoose.Types.ObjectId
  name: string
  slug: string
  type: '1-step' | '2-step' | 'instant'
  description: string
  steps: IChallengeStep[]
  profitSplit: number
  leverage: string
  maxLeverage: number
  tradingPeriod: number | null
  allowedInstruments: string[]
  prohibitedInstruments: string[]
  newsTrading: boolean
  weekendHolding: boolean
  eaAllowed: boolean
  pricing: IChallengePricing[]
  features: string[]
  rules: string[]
  isActive: boolean
  order: number
  createdAt: Date
  updatedAt: Date
}

const ChallengeStepSchema = new Schema<IChallengeStep>({
  phase: { type: Number, required: true },
  profitTarget: { type: Number, required: true },
  maxDailyLoss: { type: Number, required: true },
  maxTotalLoss: { type: Number, required: true },
  minTradingDays: { type: Number, default: 0 },
}, { _id: false })

const ChallengePricingSchema = new Schema<IChallengePricing>({
  accountSize: { type: Number, required: true },
  price: { type: Number, required: true },
  originalPrice: { type: Number },
  isPopular: { type: Boolean, default: false },
}, { _id: false })

const ChallengeSchema = new Schema<IChallenge>(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    type: { type: String, enum: ['1-step', '2-step', 'instant'], required: true },
    description: { type: String, required: true },
    steps: [ChallengeStepSchema],
    profitSplit: { type: Number, required: true, default: 80 },
    leverage: { type: String, default: '1:100' },
    maxLeverage: { type: Number, default: 100 },
    tradingPeriod: { type: Number, default: null },
    allowedInstruments: { type: [String], default: ['Forex', 'Commodities', 'Indices', 'Crypto'] },
    prohibitedInstruments: { type: [String], default: [] },
    newsTrading: { type: Boolean, default: true },
    weekendHolding: { type: Boolean, default: true },
    eaAllowed: { type: Boolean, default: true },
    pricing: [ChallengePricingSchema],
    features: { type: [String], default: [] },
    rules: { type: [String], default: [] },
    isActive: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
)

ChallengeSchema.index({ slug: 1 })
ChallengeSchema.index({ type: 1 })
ChallengeSchema.index({ isActive: 1 })

const Challenge: Model<IChallenge> =
  mongoose.models.Challenge || mongoose.model<IChallenge>('Challenge', ChallengeSchema)
export default Challenge
