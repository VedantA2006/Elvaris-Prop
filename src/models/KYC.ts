import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IKYCDocument {
  type: 'passport' | 'driving_license' | 'national_id' | 'selfie' | 'proof_of_address'
  url: string
  key: string
  uploadedAt: Date
}

export interface IKYC extends Document {
  _id: mongoose.Types.ObjectId
  userId: mongoose.Types.ObjectId
  documents: IKYCDocument[]
  status: 'not_submitted' | 'pending' | 'approved' | 'rejected'
  rejectionReason?: string
  reviewedBy?: mongoose.Types.ObjectId
  reviewedAt?: Date
  submittedAt?: Date
  notes?: string
  createdAt: Date
  updatedAt: Date
}

const KYCDocumentSchema = new Schema<IKYCDocument>({
  type: {
    type: String,
    enum: ['passport', 'driving_license', 'national_id', 'selfie', 'proof_of_address'],
    required: true,
  },
  url: { type: String, required: true },
  key: { type: String, required: true },
  uploadedAt: { type: Date, default: Date.now },
}, { _id: false })

const KYCSchema = new Schema<IKYC>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    documents: [KYCDocumentSchema],
    status: {
      type: String,
      enum: ['not_submitted', 'pending', 'approved', 'rejected'],
      default: 'not_submitted',
    },
    rejectionReason: { type: String },
    reviewedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    reviewedAt: { type: Date },
    submittedAt: { type: Date },
    notes: { type: String },
  },
  { timestamps: true }
)

KYCSchema.index({ userId: 1 })
KYCSchema.index({ status: 1 })

const KYC: Model<IKYC> =
  mongoose.models.KYC || mongoose.model<IKYC>('KYC', KYCSchema)
export default KYC
