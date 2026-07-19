import mongoose from 'mongoose'
import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'
import Coupon from '../src/models/Coupon'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
dotenv.config({ path: path.resolve(__dirname, '../.env.local') })

const MONGODB_URI = process.env.MONGODB_URI

async function checkCoupon() {
  await mongoose.connect(MONGODB_URI!)
  const coupon = await Coupon.findOne({ code: 'FREECHALLENGE' })
  console.log('Coupon:', JSON.stringify(coupon, null, 2))
  process.exit(0)
}

checkCoupon()
