import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IReferral extends Document {
  _id: mongoose.Types.ObjectId
  referrerId: mongoose.Types.ObjectId
  refereeId: mongoose.Types.ObjectId
  commissionRate: number
  commissionAmount: number
  status: 'pending' | 'active' | 'paid' | 'cancelled'
  orderId?: mongoose.Types.ObjectId
  paidAt?: Date
  createdAt: Date
  updatedAt: Date
}

const ReferralSchema = new Schema<IReferral>(
  {
    referrerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    refereeId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    commissionRate: { type: Number, required: true, default: 10 },
    commissionAmount: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['pending', 'active', 'paid', 'cancelled'],
      default: 'pending',
    },
    orderId: { type: Schema.Types.ObjectId, ref: 'Order' },
    paidAt: { type: Date },
  },
  { timestamps: true }
)

ReferralSchema.index({ referrerId: 1 })
ReferralSchema.index({ refereeId: 1 })
ReferralSchema.index({ status: 1 })

const Referral: Model<IReferral> =
  mongoose.models.Referral || mongoose.model<IReferral>('Referral', ReferralSchema)
export default Referral
