import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IOrder extends Document {
  _id: mongoose.Types.ObjectId
  orderId: string
  userId: mongoose.Types.ObjectId
  challengeId: mongoose.Types.ObjectId
  accountId?: mongoose.Types.ObjectId
  challengeType: '1-step' | '2-step' | 'instant'
  accountSize: number
  originalAmount: number
  discountAmount: number
  finalAmount: number
  currency: string
  couponCode?: string
  couponId?: mongoose.Types.ObjectId
  status: 'pending' | 'awaiting_payment' | 'paid' | 'processing' | 'completed' | 'failed' | 'refunded' | 'cancelled'
  paymentId?: string
  paymentProvider: 'nowpayments'
  paymentStatus?: string
  invoiceUrl?: string
  accountAssigned: boolean
  accountAssignedAt?: Date
  credentialsSent: boolean
  credentialsSentAt?: Date
  metadata?: Record<string, unknown>
  notes?: string
  createdAt: Date
  updatedAt: Date
}

const OrderSchema = new Schema<IOrder>(
  {
    orderId: { type: String, required: true, unique: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    challengeId: { type: Schema.Types.ObjectId, ref: 'Challenge', required: true },
    accountId: { type: Schema.Types.ObjectId, ref: 'TradingAccount' },
    challengeType: { type: String, enum: ['1-step', '2-step', 'instant'], required: true },
    accountSize: { type: Number, required: true },
    originalAmount: { type: Number, required: true },
    discountAmount: { type: Number, default: 0 },
    finalAmount: { type: Number, required: true },
    currency: { type: String, default: 'USD' },
    couponCode: { type: String },
    couponId: { type: Schema.Types.ObjectId, ref: 'Coupon' },
    status: {
      type: String,
      enum: ['pending', 'awaiting_payment', 'paid', 'processing', 'completed', 'failed', 'refunded', 'cancelled'],
      default: 'pending',
    },
    paymentId: { type: String },
    paymentProvider: { type: String, default: 'nowpayments' },
    paymentStatus: { type: String },
    invoiceUrl: { type: String },
    accountAssigned: { type: Boolean, default: false },
    accountAssignedAt: { type: Date },
    credentialsSent: { type: Boolean, default: false },
    credentialsSentAt: { type: Date },
    metadata: { type: Schema.Types.Mixed },
    notes: { type: String },
  },
  { timestamps: true }
)

OrderSchema.index({ userId: 1, createdAt: -1 })
OrderSchema.index({ orderId: 1 })
OrderSchema.index({ paymentId: 1 })
OrderSchema.index({ status: 1 })

const Order: Model<IOrder> =
  mongoose.models.Order || mongoose.model<IOrder>('Order', OrderSchema)
export default Order
