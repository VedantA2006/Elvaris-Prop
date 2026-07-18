import mongoose from 'mongoose'
import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'
import Coupon from '../src/models/Coupon'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
dotenv.config({ path: path.resolve(__dirname, '../.env.local') })

const MONGODB_URI = process.env.MONGODB_URI

async function clearCoupon() {
  await mongoose.connect(MONGODB_URI!)
  const coupon = await Coupon.findOne({ code: 'FREECHALLENGE' })
  if (coupon) {
    coupon.usedBy = []
    coupon.usedCount = 0
    await coupon.save()
    console.log('Coupon usedBy array cleared!')
  }
  process.exit(0)
}

clearCoupon()
