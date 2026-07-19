const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
require('dotenv').config({ path: '.env.local' })

// Note: Since this is a simple JS script running via node, we will just define the raw mongoose schemas 
// here rather than dealing with ts-node compilation issues on the existing Next.js models.

const UserSchema = new mongoose.Schema({
  firstName: String, lastName: String, email: String, passwordHash: String,
  role: { type: String, default: 'user' }, kycStatus: { type: String, default: 'unverified' },
  country: String, phone: String
}, { timestamps: true })

const ChallengeSchema = new mongoose.Schema({
  name: String, slug: String, type: String, description: String,
  steps: Array, profitSplit: Number, leverage: String,
  pricing: Array, isActive: Boolean
}, { timestamps: true })

const TradingAccountSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  challenge: { type: mongoose.Schema.Types.ObjectId, ref: 'Challenge' },
  accountNumber: String,
  loginPassword: String,
  server: String,
  accountSize: Number, platform: String,
  status: String, phase: Number,
  metrics: {
    balance: Number, equity: Number,
    highestBalance: Number, highestEquity: Number,
    dailyDrawdownLimit: Number, maxDrawdownLimit: Number,
    profitTarget: Number
  }
}, { timestamps: true })

const OrderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  challenge: { type: mongoose.Schema.Types.ObjectId, ref: 'Challenge' },
  orderId: String,
  orderNumber: String,
  amount: Number, status: String, paymentMethod: String
}, { timestamps: true })

const PayoutSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  account: { type: mongoose.Schema.Types.ObjectId, ref: 'TradingAccount' },
  payoutId: String,
  amount: Number, status: String, method: String
}, { timestamps: true })

const TicketSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  ticketId: String,
  subject: String, status: String, priority: String, category: String, messages: Array
}, { timestamps: true })

const CouponSchema = new mongoose.Schema({
  code: String, type: String, value: Number, usageLimit: Number, usedCount: Number, isActive: Boolean
}, { timestamps: true })

async function seed() {
  const uri = process.env.MONGODB_URI
  if (!uri) throw new Error('MONGODB_URI is missing in .env.local')

  console.log('Connecting to MongoDB...')
  await mongoose.connect(uri)
  console.log('Connected!')

  // Register Models
  const User = mongoose.models.User || mongoose.model('User', UserSchema)
  const Challenge = mongoose.models.Challenge || mongoose.model('Challenge', ChallengeSchema)
  const TradingAccount = mongoose.models.TradingAccount || mongoose.model('TradingAccount', TradingAccountSchema)
  const Order = mongoose.models.Order || mongoose.model('Order', OrderSchema)
  const Payout = mongoose.models.Payout || mongoose.model('Payout', PayoutSchema)
  const Ticket = mongoose.models.Ticket || mongoose.model('Ticket', TicketSchema)
  const Coupon = mongoose.models.Coupon || mongoose.model('Coupon', CouponSchema)

  console.log('Clearing existing data...')
  await Promise.all([
    User.deleteMany({ role: { $ne: 'admin' } }), // keep admins
    Challenge.deleteMany({}),
    TradingAccount.deleteMany({}),
    Order.deleteMany({}),
    Payout.deleteMany({}),
    Ticket.deleteMany({}),
    Coupon.deleteMany({})
  ])

  console.log('Seeding Challenges...')
  const challenges = await Challenge.insertMany([
    {
      name: '$100k 2-Step Evaluation', slug: '100k-2-step', type: '2-step', description: 'Industry standard 2-step evaluation',
      profitSplit: 80, leverage: '1:100', isActive: true,
      pricing: [{ accountSize: 100000, price: 499 }],
      steps: [
        { phase: 1, profitTarget: 10000, maxDailyLoss: 5000, maxTotalLoss: 10000, minTradingDays: 5 },
        { phase: 2, profitTarget: 5000, maxDailyLoss: 5000, maxTotalLoss: 10000, minTradingDays: 5 }
      ]
    },
    {
      name: '$50k 2-Step Evaluation', slug: '50k-2-step', type: '2-step', description: 'Popular mid-tier account',
      profitSplit: 80, leverage: '1:100', isActive: true,
      pricing: [{ accountSize: 50000, price: 299 }],
      steps: [
        { phase: 1, profitTarget: 5000, maxDailyLoss: 2500, maxTotalLoss: 5000, minTradingDays: 5 },
        { phase: 2, profitTarget: 2500, maxDailyLoss: 2500, maxTotalLoss: 5000, minTradingDays: 5 }
      ]
    },
    {
      name: '$10k Instant Funding', slug: '10k-instant', type: 'instant', description: 'Skip the evaluation',
      profitSplit: 70, leverage: '1:50', isActive: true,
      pricing: [{ accountSize: 10000, price: 1000 }],
      steps: []
    }
  ])

  console.log('Seeding Users...')
  const pass = await bcrypt.hash('password123', 10)
  const users = await User.insertMany([
    { firstName: 'Sam', lastName: 'Trader', email: 'sam@example.com', passwordHash: pass, kycStatus: 'verified', country: 'US' },
    { firstName: 'Alex', lastName: 'Johnson', email: 'alex.j@example.com', passwordHash: pass, kycStatus: 'pending', country: 'UK' },
    { firstName: 'Sarah', lastName: 'Williams', email: 'sarah.w@example.com', passwordHash: pass, kycStatus: 'unverified', country: 'CA' },
    { firstName: 'Mike', lastName: 'Tyson', email: 'mike.t@example.com', passwordHash: pass, kycStatus: 'verified', country: 'US' },
    { firstName: 'Emma', lastName: 'Smith', email: 'emma.s@example.com', passwordHash: pass, kycStatus: 'verified', country: 'AU' },
  ])

  console.log('Seeding Trading Accounts...')
  const accounts = await TradingAccount.insertMany([
    {
      user: users[0]._id, challenge: challenges[0]._id, accountSize: 100000, platform: 'MetaTrader 5', status: 'active', phase: 1,
      accountNumber: '948210', loginPassword: 'password123', server: 'Elvaris-Live',
      metrics: { balance: 102450.50, equity: 103200.75, highestBalance: 103000, highestEquity: 104000, dailyDrawdownLimit: 5000, maxDrawdownLimit: 10000, profitTarget: 10000 }
    },
    {
      user: users[0]._id, challenge: challenges[1]._id, accountSize: 50000, platform: 'Match-Trader', status: 'failed', phase: 2,
      accountNumber: '412993', loginPassword: 'password123', server: 'Elvaris-Demo',
      metrics: { balance: 48500, equity: 48500, highestBalance: 51000, highestEquity: 51000, dailyDrawdownLimit: 2500, maxDrawdownLimit: 5000, profitTarget: 2500 }
    },
    {
      user: users[1]._id, challenge: challenges[0]._id, accountSize: 100000, platform: 'cTrader', status: 'funded', phase: 3,
      accountNumber: 'F-92810', loginPassword: 'password123', server: 'Elvaris-Live',
      metrics: { balance: 105200.50, equity: 105200.50, highestBalance: 106000, highestEquity: 106000, dailyDrawdownLimit: 5000, maxDrawdownLimit: 10000, profitTarget: 0 }
    }
  ])

  console.log('Seeding Orders...')
  await Order.insertMany([
    { user: users[0]._id, challenge: challenges[0]._id, orderId: 'ORD-1001', orderNumber: '1001', amount: 499, status: 'completed', paymentMethod: 'Stripe' },
    { user: users[0]._id, challenge: challenges[1]._id, orderId: 'ORD-1002', orderNumber: '1002', amount: 299, status: 'completed', paymentMethod: 'Crypto' },
    { user: users[1]._id, challenge: challenges[0]._id, orderId: 'ORD-1003', orderNumber: '1003', amount: 499, status: 'completed', paymentMethod: 'Stripe' },
    { user: users[2]._id, challenge: challenges[2]._id, orderId: 'ORD-1004', orderNumber: '1004', amount: 1000, status: 'failed', paymentMethod: 'Crypto' }
  ])

  console.log('Seeding Payouts...')
  await Payout.insertMany([
    { user: users[1]._id, account: accounts[2]._id, payoutId: 'PAY-1001', amount: 4250, status: 'processing', method: 'Crypto (USDT)' },
    { user: users[0]._id, account: accounts[0]._id, payoutId: 'PAY-1002', amount: 1500, status: 'completed', method: 'Bank Transfer' }
  ])

  console.log('Seeding Tickets...')
  await Ticket.insertMany([
    { user: users[0]._id, ticketId: 'TK-1042', subject: 'Account Credentials Not Received', status: 'open', priority: 'high', category: 'Technical', messages: [{ sender: 'user', content: 'Help' }] },
    { user: users[1]._id, ticketId: 'TK-1020', subject: 'How does scaling work?', status: 'closed', priority: 'low', category: 'General', messages: [{ sender: 'user', content: 'Question' }] }
  ])

  console.log('Seeding Coupons...')
  await Coupon.insertMany([
    { code: 'ELVARIS20', type: 'percentage', value: 20, usageLimit: 100, usedCount: 45, isActive: true },
    { code: 'WELCOME50', type: 'fixed', value: 50, usageLimit: 500, usedCount: 490, isActive: true }
  ])

  console.log('Database Seeding Complete!')
  process.exit(0)
}

seed().catch(err => {
  console.error(err)
  process.exit(1)
})
