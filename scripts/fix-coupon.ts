import mongoose from 'mongoose'
import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'
import Coupon from '../src/models/Coupon'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
dotenv.config({ path: path.resolve(__dirname, '../.env.local') })

const MONGODB_URI = process.env.MONGODB_URI

if (!MONGODB_URI) {
  throw new Error('Please define the MONGODB_URI environment variable inside .env.local')
}

async function fixCoupon() {
  try {
    await mongoose.connect(MONGODB_URI!)
    console.log('Connected to MongoDB')

    const couponCode = 'FREECHALLENGE'
    
    // Check if it exists and delete it to recreate clean
    await Coupon.deleteOne({ code: couponCode })
    
    // Create new coupon
    const newCoupon = new Coupon({
      code: couponCode,
      type: 'percentage',
      value: 100,
      usageLimit: 0,
      usedCount: 0,
      isActive: true,
      description: '100% OFF Free Challenge',
      createdBy: new mongoose.Types.ObjectId()
    })
    
    await newCoupon.save()
    console.log('Successfully created FREECHALLENGE coupon!')

    process.exit(0)
  } catch (error) {
    console.error('Error fixing coupon:', error)
    process.exit(1)
  }
}

fixCoupon()
