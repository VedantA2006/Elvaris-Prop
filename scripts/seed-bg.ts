import mongoose from 'mongoose'
import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'
import Challenge from '../src/models/Challenge'
import Coupon from '../src/models/Coupon'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
dotenv.config({ path: path.resolve(__dirname, '../.env.local') })

const MONGODB_URI = process.env.MONGODB_URI

if (!MONGODB_URI) {
  throw new Error('Please define the MONGODB_URI environment variable inside .env.local')
}

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI!)
    console.log('Connected to MongoDB')

    // Delete existing challenges to avoid duplicates
    await Challenge.deleteMany({})
    console.log('Cleared existing challenges')

    const plans = [
      {
        name: '1-Step Evaluation',
        slug: '1-step-evaluation',
        description: 'Pass one phase and get funded instantly with a 10% target.',
        type: '1-step',
        profitSplit: 80,
        leverage: '1:100',
        maxLeverage: 100,
        tradingPeriod: null,
        newsTrading: true,
        weekendHolding: true,
        eaAllowed: true,
        steps: [
          { phase: 1, profitTarget: 10, maxDailyLoss: 4, maxTotalLoss: 6, minTradingDays: 0 }
        ],
        rules: [
          '4% Max Daily Loss',
          '6% Static Drawdown',
          'Unlimited Trading Days',
          'Up to 90% Profit Split',
          'News Trading Allowed',
          'Weekend Holding Allowed'
        ],
        features: [
          'No Time Limit',
          'Instant Payouts Available',
          'Trade with EAs'
        ],
        pricing: [
          { accountSize: 5000, price: 49, originalPrice: 79, isPopular: false },
          { accountSize: 10000, price: 89, originalPrice: 129, isPopular: false },
          { accountSize: 25000, price: 179, originalPrice: 249, isPopular: false },
          { accountSize: 50000, price: 299, originalPrice: 399, isPopular: false },
          { accountSize: 100000, price: 499, originalPrice: 699, isPopular: false },
          { accountSize: 200000, price: 899, originalPrice: 1199, isPopular: false },
        ],
        isActive: true,
        order: 1,
      },
      {
        name: '2-Step Evaluation',
        slug: '2-step-evaluation',
        description: 'Prove consistency through two phases for maximum funding.',
        type: '2-step',
        profitSplit: 80,
        leverage: '1:100',
        maxLeverage: 100,
        tradingPeriod: null,
        newsTrading: true,
        weekendHolding: true,
        eaAllowed: true,
        steps: [
          { phase: 1, profitTarget: 8, maxDailyLoss: 4, maxTotalLoss: 8, minTradingDays: 0 },
          { phase: 2, profitTarget: 4, maxDailyLoss: 4, maxTotalLoss: 8, minTradingDays: 0 }
        ],
        rules: [
          '4% Max Daily Loss',
          '8% Static Drawdown',
          'Unlimited Trading Days',
          'Up to 90% Profit Split',
          'News Trading Allowed',
          'Weekend Holding Allowed'
        ],
        features: [
          'Maximum Drawdown Allowance',
          'Lowest Entry Cost',
          'Flexible Trading Style'
        ],
        pricing: [
          { accountSize: 5000, price: 39, originalPrice: 69, isPopular: false },
          { accountSize: 10000, price: 69, originalPrice: 109, isPopular: false },
          { accountSize: 25000, price: 149, originalPrice: 219, isPopular: false },
          { accountSize: 50000, price: 249, originalPrice: 349, isPopular: true },
          { accountSize: 100000, price: 399, originalPrice: 599, isPopular: false },
          { accountSize: 200000, price: 699, originalPrice: 999, isPopular: false },
        ],
        isActive: true,
        order: 2,
      },
      {
        name: 'Instant Funding',
        slug: 'instant-funding',
        description: 'Skip the challenge and get funded immediately.',
        type: 'instant',
        profitSplit: 80,
        leverage: '1:50',
        maxLeverage: 50,
        tradingPeriod: null,
        newsTrading: true,
        weekendHolding: true,
        eaAllowed: true,
        steps: [
          { phase: 1, profitTarget: 0, maxDailyLoss: 4, maxTotalLoss: 8, minTradingDays: 0 }
        ],
        rules: [
          'No Profit Target',
          '4% Max Daily Loss',
          '8% Static Drawdown',
          'Up to 90% Profit Split',
          'News Trading Allowed',
          'Weekend Holding Allowed'
        ],
        features: [
          'No Evaluation Required',
          'Immediate Real Account',
          'Start Earning from Day 1'
        ],
        pricing: [
          { accountSize: 5000, price: 99, originalPrice: 149, isPopular: false },
          { accountSize: 10000, price: 179, originalPrice: 249, isPopular: false },
          { accountSize: 25000, price: 399, originalPrice: 499, isPopular: false },
          { accountSize: 50000, price: 699, originalPrice: 899, isPopular: false },
          { accountSize: 100000, price: 999, originalPrice: 1299, isPopular: false },
          { accountSize: 200000, price: 1799, originalPrice: 2199, isPopular: false },
        ],
        isActive: true,
        order: 3,
      }
    ]

    await Challenge.insertMany(plans)
    console.log('Inserted Blue Guardian-style plans successfully')

    // Create free challenge coupon
    const couponCode = 'FREECHALLENGE'
    let coupon = await Coupon.findOne({ code: couponCode })
    
    if (!coupon) {
      await Coupon.create({
        code: couponCode,
        type: 'percentage',
        value: 100,
        usageLimit: 0,
        usedCount: 0,
        isActive: true,
        description: '100% OFF Free Challenge',
      })
      console.log(`Created 100% off coupon: ${couponCode}`)
    } else {
      coupon.value = 100
      coupon.type = 'percentage'
      await coupon.save()
      console.log(`Coupon ${couponCode} already exists, updated to 100% off.`)
    }

    console.log('Seeding completed!')
    process.exit(0)
  } catch (error) {
    console.error('Error seeding data:', error)
    process.exit(1)
  }
}

seed()
