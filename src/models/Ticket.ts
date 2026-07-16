import mongoose, { Schema, Document, Model } from 'mongoose'

export interface ITicketMessage {
  senderId: mongoose.Types.ObjectId
  senderRole: 'user' | 'admin'
  message: string
  attachments: string[]
  isRead: boolean
  createdAt: Date
}

export interface ITicket extends Document {
  _id: mongoose.Types.ObjectId
  ticketId: string
  userId: mongoose.Types.ObjectId
  subject: string
  category: 'billing' | 'technical' | 'account' | 'payout' | 'kyc' | 'challenge' | 'other'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  status: 'open' | 'pending' | 'in_progress' | 'resolved' | 'closed'
  messages: ITicketMessage[]
  assignedTo?: mongoose.Types.ObjectId
  resolvedAt?: Date
  closedAt?: Date
  lastActivityAt: Date
  createdAt: Date
  updatedAt: Date
}

const TicketMessageSchema = new Schema<ITicketMessage>({
  senderId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  senderRole: { type: String, enum: ['user', 'admin'], required: true },
  message: { type: String, required: true },
  attachments: { type: [String], default: [] },
  isRead: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
}, { _id: true })

const TicketSchema = new Schema<ITicket>(
  {
    ticketId: { type: String, required: true, unique: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    subject: { type: String, required: true },
    category: {
      type: String,
      enum: ['billing', 'technical', 'account', 'payout', 'kyc', 'challenge', 'other'],
      default: 'other',
    },
    priority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },
    status: {
      type: String,
      enum: ['open', 'pending', 'in_progress', 'resolved', 'closed'],
      default: 'open',
    },
    messages: [TicketMessageSchema],
    assignedTo: { type: Schema.Types.ObjectId, ref: 'User' },
    resolvedAt: { type: Date },
    closedAt: { type: Date },
    lastActivityAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
)

TicketSchema.index({ userId: 1, createdAt: -1 })
TicketSchema.index({ status: 1 })
TicketSchema.index({ priority: 1, status: 1 })

const Ticket: Model<ITicket> =
  mongoose.models.Ticket || mongoose.model<ITicket>('Ticket', TicketSchema)
export default Ticket
