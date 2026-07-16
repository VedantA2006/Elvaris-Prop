import mongoose, { Schema, Document, Model } from 'mongoose'

export interface ICertificate extends Document {
  _id: mongoose.Types.ObjectId
  certificateId: string
  userId: mongoose.Types.ObjectId
  payoutId?: mongoose.Types.ObjectId
  type: 'payout' | 'challenge_passed' | 'funded'
  imageUrl: string
  pdfUrl?: string
  amount?: number
  currency?: string
  traderName: string
  isPublic: boolean
  viewCount: number
  createdAt: Date
  updatedAt: Date
}

const CertificateSchema = new Schema<ICertificate>(
  {
    certificateId: { type: String, required: true, unique: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    payoutId: { type: Schema.Types.ObjectId, ref: 'Payout' },
    type: {
      type: String,
      enum: ['payout', 'challenge_passed', 'funded'],
      required: true,
    },
    imageUrl: { type: String, required: true },
    pdfUrl: { type: String },
    amount: { type: Number },
    currency: { type: String, default: 'USD' },
    traderName: { type: String, required: true },
    isPublic: { type: Boolean, default: true },
    viewCount: { type: Number, default: 0 },
  },
  { timestamps: true }
)

CertificateSchema.index({ userId: 1 })
CertificateSchema.index({ isPublic: 1, createdAt: -1 })
CertificateSchema.index({ certificateId: 1 })

const Certificate: Model<ICertificate> =
  mongoose.models.Certificate || mongoose.model<ICertificate>('Certificate', CertificateSchema)
export default Certificate
