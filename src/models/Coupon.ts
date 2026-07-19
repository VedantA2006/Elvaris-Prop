import mongoose, { Schema, Document, Model } from 'mongoose'

export interface ICoupon extends Document {
  _id: mongoose.Types.ObjectId
  code: string
  type: 'percentage' | 'fixed'
  value: number
  minOrderAmount?: number
  maxDiscountAmount?: number
  usageLimit: number
  usedCount: number
  expiresAt?: Date
  isActive: boolean
  applicableChallenges: mongoose.Types.ObjectId[]
  applicableAccountSizes: number[]
  usedBy: mongoose.Types.ObjectId[]
  description?: string
  createdBy: mongoose.Types.ObjectId
  createdAt: Date
  updatedAt: Date
}

const CouponSchema = new Schema<ICoupon>(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    type: { type: String, enum: ['percentage', 'fixed'], required: true },
    value: { type: Number, required: true, min: 0 },
    minOrderAmount: { type: Number, default: 0 },
    maxDiscountAmount: { type: Number },
    usageLimit: { type: Number, default: 0 },
    usedCount: { type: Number, default: 0 },
    expiresAt: { type: Date },
    isActive: { type: Boolean, default: true },
    applicableChallenges: { type: [Schema.Types.ObjectId], ref: 'Challenge', default: [] },
    applicableAccountSizes: { type: [Number], default: [] },
    usedBy: { type: [Schema.Types.ObjectId], ref: 'User', default: [] },
    description: { type: String },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
)

CouponSchema.index({ code: 1 })
CouponSchema.index({ isActive: 1 })

const Coupon: Model<ICoupon> =
  mongoose.models.Coupon || mongoose.model<ICoupon>('Coupon', CouponSchema)
export default Coupon
