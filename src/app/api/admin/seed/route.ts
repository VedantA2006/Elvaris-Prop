export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Challenge from '@/models/Challenge'
import Coupon from '@/models/Coupon'
import User from '@/models/User'
import mongoose from 'mongoose'

export async function GET() {
  try {
    await connectDB()

    const results: string[] = []

    // 1. Update 1-Step Challenge
    const challenge = await Challenge.findOne({ slug: '1-step-evaluation' })
    if (challenge) {
      const has5k = challenge.pricing.some((p: any) => p.accountSize === 5000)
      if (!has5k) {
        challenge.pricing.unshift({
          accountSize: 5000,
          price: 49,
          originalPrice: 79,
          isPopular: false
        })
        await challenge.save()
        results.push('Added $5k tier to 1-Step Evaluation')
      } else {
        results.push('$5k tier already exists on 1-Step Evaluation')
      }
    }

    // 2. Update 2-Step Challenge
    const challenge2 = await Challenge.findOne({ slug: '2-step-evaluation' })
    if (challenge2) {
      const has5k = challenge2.pricing.some((p: any) => p.accountSize === 5000)
      if (!has5k) {
        challenge2.pricing.unshift({
          accountSize: 5000,
          price: 39,
          originalPrice: 69,
          isPopular: false
        })
        await challenge2.save()
        results.push('Added $5k tier to 2-Step Evaluation')
      } else {
        results.push('$5k tier already exists on 2-Step Evaluation')
      }
    }

    // 3. Create Coupon
    const couponCode = 'FREECHALLENGE'
    let coupon = await Coupon.findOne({ code: couponCode })
    
    // get first admin user to assign as creator
    const adminUser = await User.findOne({ role: 'admin' })
    const adminId = adminUser ? adminUser._id : new mongoose.Types.ObjectId()

    if (!coupon) {
      await Coupon.create({
        code: couponCode,
        type: 'percentage',
        value: 100,
        usageLimit: 0,
        usedCount: 0,
        isActive: true,
        description: '100% OFF Free Challenge',
        createdBy: adminId
      })
      results.push(`Created 100% off coupon: ${couponCode}`)
    } else {
      coupon.value = 100
      coupon.type = 'percentage'
      await coupon.save()
      results.push(`Coupon ${couponCode} already exists, updated to 100% off.`)
    }

    return NextResponse.json({ success: true, results })
  } catch (error: any) {
    console.error('Seeding error:', error)
    return NextResponse.json({ success: false, error: error.message }, { status: 500 })
  }
}
