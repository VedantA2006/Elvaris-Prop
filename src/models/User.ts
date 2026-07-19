import mongoose, { Schema, Document, Model } from 'mongoose'
import bcrypt from 'bcryptjs'

export interface IUser extends Document {
  _id: mongoose.Types.ObjectId
  firstName: string
  lastName: string
  email: string
  password: string
  role: 'user' | 'admin'
  isEmailVerified: boolean
  emailVerificationToken?: string
  emailVerificationExpiry?: Date
  passwordResetToken?: string
  passwordResetExpiry?: Date
  refreshTokens: string[]
  loginAttempts: number
  lockUntil?: Date
  isActive: boolean
  country?: string
  phone?: string
  dateOfBirth?: Date
  avatar?: string
  kycStatus: 'not_submitted' | 'pending' | 'approved' | 'rejected'
  referralCode: string
  referredBy?: mongoose.Types.ObjectId
  totalReferrals: number
  totalEarnings: number
  twoFactorEnabled: boolean
  twoFactorSecret?: string
  ipAddress?: string
  lastLogin?: Date
  createdAt: Date
  updatedAt: Date
  comparePassword(password: string): Promise<boolean>
  isLocked(): boolean
  incrementLoginAttempts(): Promise<void>
}

const UserSchema = new Schema<IUser>(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 8, select: false },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    isEmailVerified: { type: Boolean, default: false },
    emailVerificationToken: { type: String, select: false },
    emailVerificationExpiry: { type: Date, select: false },
    passwordResetToken: { type: String, select: false },
    passwordResetExpiry: { type: Date, select: false },
    refreshTokens: { type: [String], default: [], select: false },
    loginAttempts: { type: Number, default: 0 },
    lockUntil: { type: Date },
    isActive: { type: Boolean, default: true },
    country: { type: String },
    phone: { type: String },
    dateOfBirth: { type: Date },
    avatar: { type: String },
    kycStatus: {
      type: String,
      enum: ['not_submitted', 'pending', 'approved', 'rejected'],
      default: 'not_submitted',
    },
    referralCode: { type: String, unique: true },
    referredBy: { type: Schema.Types.ObjectId, ref: 'User' },
    totalReferrals: { type: Number, default: 0 },
    totalEarnings: { type: Number, default: 0 },
    twoFactorEnabled: { type: Boolean, default: false },
    twoFactorSecret: { type: String, select: false },
    ipAddress: { type: String },
    lastLogin: { type: Date },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_, ret) {
        const r = ret as Record<string, unknown>
        delete r.password
        delete r.refreshTokens
        delete r.emailVerificationToken
        delete r.passwordResetToken
        delete r.twoFactorSecret
        return ret
      },
    },
  }
)

// Generate referral code before save
UserSchema.pre('save', async function () {
  if (this.isModified('password')) {
    this.password = await bcrypt.hash(this.password, 12)
  }
  if (!this.referralCode) {
    this.referralCode = generateReferralCode()
  }
})

function generateReferralCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let code = ''
  for (let i = 0; i < 8; i++) {
    code += chars[Math.floor(Math.random() * chars.length)]
  }
  return code
}

UserSchema.methods.comparePassword = async function (password: string): Promise<boolean> {
  return bcrypt.compare(password, this.password)
}

UserSchema.methods.isLocked = function (): boolean {
  return !!(this.lockUntil && this.lockUntil > new Date())
}

UserSchema.methods.incrementLoginAttempts = async function (): Promise<void> {
  if (this.lockUntil && this.lockUntil < new Date()) {
    await this.updateOne({ $set: { loginAttempts: 1 }, $unset: { lockUntil: 1 } })
    return
  }
  const updates: Record<string, unknown> = { $inc: { loginAttempts: 1 } }
  if (this.loginAttempts + 1 >= 5 && !this.isLocked()) {
    updates.$set = { lockUntil: new Date(Date.now() + 30 * 60 * 1000) }
  }
  await this.updateOne(updates)
}

UserSchema.index({ role: 1 })
UserSchema.index({ createdAt: -1 })

const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>('User', UserSchema)
export default User
