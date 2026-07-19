import mongoose from 'mongoose'
import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'
import User from '../src/models/User'
import Challenge from '../src/models/Challenge'
import Coupon from '../src/models/Coupon'
import Order from '../src/models/Order'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
dotenv.config({ path: path.resolve(__dirname, '../.env.local') })

const MONGODB_URI = process.env.MONGODB_URI

async function testOrder() {
  await mongoose.connect(MONGODB_URI!)
  
  const user = await User.findOne({ email: 'sameetpisal728@gmail.com' })
  const challenge = await Challenge.findOne({ type: 'instant' })
  const coupon = await Coupon.findOne({ code: 'FREECHALLENGE' })
  
  const accountSize = 5000
  const originalAmount = challenge!.pricing.find(p => p.accountSize === accountSize)!.price
  
  console.log('Testing order creation...')
  
  try {
    const finalAmount = 0
    const orderId = `ORD-TEST-${Date.now()}`
    
    console.log('Creating order in DB...')
    const order = await Order.create({
      orderId,
      userId: user!._id,
      challengeId: challenge!._id,
      challengeType: challenge!.type,
      accountSize,
      originalAmount,
      discountAmount: originalAmount,
      finalAmount,
      currency: 'USD',
      couponCode: coupon!.code,
      couponId: coupon!._id,
      status: 'awaiting_payment',
      paymentProvider: 'nowpayments',
    })
    
    console.log('Order created. Simulating webhook assignTradingAccount...')
    order.status = 'paid'
    await order.save()
    
    const { assignTradingAccount } = await import('../src/app/api/webhooks/nowpayments/route')
    await assignTradingAccount(order)
    
    console.log('Order simulation successful.')
  } catch (err) {
    console.error('Error during test:', err)
  }
  
  process.exit(0)
}

testOrder()
