import dotenv from 'dotenv'
import path from 'path'
import mongoose from 'mongoose'

// Load environment variables from .env
dotenv.config({ path: path.join(__dirname, '../.env.local') })

// Import models directly after connecting
import Challenge from '../src/models/Challenge'
import Coupon from '../src/models/Coupon'

async function seed() {
  try {
    const mongoUri = process.env.MONGODB_URI
    if (!mongoUri) throw new Error('MONGODB_URI is not defined')

    await mongoose.connect(mongoUri)
    console.log('Connected to MongoDB')

    // 1. Ensure 5k Challenge Exists (or update the 1-Step one to have a 5k tier)
    const challenge = await Challenge.findOne({ slug: '1-step-evaluation' })
    if (challenge) {
      const has5k = challenge.pricing.some(p => p.accountSize === 5000)
      if (!has5k) {
        challenge.pricing.unshift({
          accountSize: 5000,
          price: 49,
          originalPrice: 79,
          isPopular: false
        })
        await challenge.save()
        console.log('Added $5k tier to 1-Step Evaluation')
      } else {
        console.log('$5k tier already exists on 1-Step Evaluation')
      }
    } else {
      console.log('Challenge 1-step-evaluation not found, you may need to seed the main database first.')
    }

    const challenge2 = await Challenge.findOne({ slug: '2-step-evaluation' })
    if (challenge2) {
      const has5k = challenge2.pricing.some(p => p.accountSize === 5000)
      if (!has5k) {
        challenge2.pricing.unshift({
          accountSize: 5000,
          price: 39,
          originalPrice: 69,
          isPopular: false
        })
        await challenge2.save()
        console.log('Added $5k tier to 2-Step Evaluation')
      } else {
        console.log('$5k tier already exists on 2-Step Evaluation')
      }
    }

    // 2. Create 100% off Coupon
    const couponCode = 'FREECHALLENGE'
    let coupon = await Coupon.findOne({ code: couponCode })
    if (!coupon) {
      // Find admin user to assign as creator
      // We can just use a null/any object id if needed, but Mongoose requires a valid ObjectId
      const adminId = new mongoose.Types.ObjectId() // Fake ID for now if we don't look up a user
      await Coupon.create({
        code: couponCode,
        type: 'percentage',
        value: 100,
        usageLimit: 0, // unlimited
        usedCount: 0,
        isActive: true,
        description: '100% OFF Free Challenge',
        createdBy: adminId
      })
      console.log(`Created 100% off coupon: ${couponCode}`)
    } else {
      coupon.value = 100
      coupon.type = 'percentage'
      await coupon.save()
      console.log(`Coupon ${couponCode} already exists, updated to 100% off.`)
    }

  } catch (error) {
    console.error('Seeding failed:', error)
  } finally {
    await mongoose.disconnect()
    console.log('Disconnected from MongoDB')
  }
}

seed()
