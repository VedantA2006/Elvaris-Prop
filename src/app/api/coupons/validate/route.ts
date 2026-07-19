export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Coupon from '@/models/Coupon'
import Challenge from '@/models/Challenge'
import { getCurrentUser } from '@/lib/jwt'
import { apiError } from '@/lib/api'

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) return apiError('Unauthorized', 401)

    const body = await request.json()
    const { code, challengeId, accountSize } = body

    if (!code) {
      return apiError('Coupon code is required', 400)
    }

    await connectDB()

    const coupon = await Coupon.findOne({
      code: code.toUpperCase(),
      isActive: true,
      $and: [
        { $or: [{ expiresAt: { $gt: new Date() } }, { expiresAt: null }] },
        { $or: [{ usageLimit: 0 }, { $expr: { $lt: ['$usedCount', '$usageLimit'] } }] },
      ],
    })

    if (!coupon) {
      return apiError('Invalid or expired coupon code')
    }

    // Check if user already used this coupon (exempt FREECHALLENGE for unlimited testing)
    if (coupon.code !== 'FREECHALLENGE' && coupon.usedBy.includes(user.userId as unknown as never)) {
      return apiError('You have already used this coupon')
    }

    if (challengeId && accountSize) {
      const challenge = await Challenge.findById(challengeId)
      if (!challenge) {
        return apiError('Challenge not found', 404)
      }

      // Check coupon applicability
      if (coupon.applicableChallenges && coupon.applicableChallenges.length > 0 &&
        !coupon.applicableChallenges.map((id: { toString: () => string }) => id.toString()).includes(challengeId)) {
        return apiError('Coupon is not applicable to this challenge')
      }

      if (coupon.applicableAccountSizes && coupon.applicableAccountSizes.length > 0 &&
        !coupon.applicableAccountSizes.includes(accountSize)) {
        return apiError('Coupon is not applicable to this account size')
      }

      const pricingTier = challenge.pricing.find((p: any) => p.accountSize === accountSize)
      if (pricingTier && pricingTier.price < (coupon.minOrderAmount || 0)) {
        return apiError(`Minimum order amount for this coupon is $${coupon.minOrderAmount}`)
      }
    }

    return NextResponse.json({
      success: true,
      coupon: {
        code: coupon.code,
        type: coupon.type,
        value: coupon.value,
        maxDiscountAmount: coupon.maxDiscountAmount
      }
    })
  } catch (error) {
    console.error('Coupon validation error:', error)
    return apiError('Failed to validate coupon', 500)
  }
}
