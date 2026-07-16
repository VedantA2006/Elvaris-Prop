import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IAuditLog extends Document {
  _id: mongoose.Types.ObjectId
  userId?: mongoose.Types.ObjectId
  action: string
  resource: string
  resourceId?: string
  details?: Record<string, unknown>
  ipAddress?: string
  userAgent?: string
  status: 'success' | 'failure'
  createdAt: Date
}

const AuditLogSchema = new Schema<IAuditLog>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    action: { type: String, required: true },
    resource: { type: String, required: true },
    resourceId: { type: String },
    details: { type: Schema.Types.Mixed },
    ipAddress: { type: String },
    userAgent: { type: String },
    status: { type: String, enum: ['success', 'failure'], default: 'success' },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
)

AuditLogSchema.index({ userId: 1, createdAt: -1 })
AuditLogSchema.index({ action: 1 })
AuditLogSchema.index({ resource: 1 })
AuditLogSchema.index({ createdAt: -1 })

// TTL: Auto delete logs older than 90 days
AuditLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: 90 * 24 * 60 * 60 })

const AuditLog: Model<IAuditLog> =
  mongoose.models.AuditLog || mongoose.model<IAuditLog>('AuditLog', AuditLogSchema)
export default AuditLog
