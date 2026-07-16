import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IPayout extends Document {
  _id: mongoose.Types.ObjectId
  payoutId: string
  userId: mongoose.Types.ObjectId
  accountId: mongoose.Types.ObjectId
  amount: number
  currency: string
  walletAddress: string
  network: string
  status: 'pending' | 'approved' | 'processing' | 'paid' | 'rejected'
  txHash?: string
  certificateId?: mongoose.Types.ObjectId
  certificateUrl?: string
  rejectionReason?: string
  reviewedBy?: mongoose.Types.ObjectId
  reviewedAt?: Date
  notes?: string
  isPublic: boolean
  createdAt: Date
  updatedAt: Date
}

const PayoutSchema = new Schema<IPayout>(
  {
    payoutId: { type: String, required: true, unique: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    accountId: { type: Schema.Types.ObjectId, ref: 'TradingAccount', required: true },
    amount: { type: Number, required: true, min: 1 },
    currency: { type: String, default: 'USDT' },
    walletAddress: { type: String, required: true },
    network: { type: String, required: true },
    status: {
      type: String,
      enum: ['pending', 'approved', 'processing', 'paid', 'rejected'],
      default: 'pending',
    },
    txHash: { type: String },
    certificateId: { type: Schema.Types.ObjectId, ref: 'Certificate' },
    certificateUrl: { type: String },
    rejectionReason: { type: String },
    reviewedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    reviewedAt: { type: Date },
    notes: { type: String },
    isPublic: { type: Boolean, default: true },
  },
  { timestamps: true }
)

PayoutSchema.index({ userId: 1, createdAt: -1 })
PayoutSchema.index({ status: 1 })
PayoutSchema.index({ isPublic: 1, status: 1 })

const Payout: Model<IPayout> =
  mongoose.models.Payout || mongoose.model<IPayout>('Payout', PayoutSchema)
export default Payout
