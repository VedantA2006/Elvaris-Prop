#!/usr/bin/env node
/**
 * ELVARIS DATABASE SEED SCRIPT
 * Run: npx tsx scripts/seed.ts
 * 
 * Seeds:
 * - Admin user
 * - Challenge plans (1-Step, 2-Step, Instant)
 * - Sample blog posts
 * - Platform settings
 */

import { config } from 'dotenv'
import { resolve } from 'path'
config({ path: resolve(process.cwd(), '.env.local') })

import mongoose from 'mongoose'

const MONGODB_URI = process.env.MONGODB_URI
if (!MONGODB_URI) {
  console.error('❌ MONGODB_URI not found in .env.local')
  process.exit(1)
}

async function seed() {
  console.log('🌱 Starting Elvaris database seed...\n')

  try {
    await mongoose.connect(MONGODB_URI!)
    console.log('✅ Connected to MongoDB\n')

    // Dynamic imports after connection
    const { default: User } = await import('../src/models/User')
    const { default: Challenge } = await import('../src/models/Challenge')
    const { default: Blog } = await import('../src/models/Blog')

    // ============================================================
    // 1. ADMIN USER
    // ============================================================
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@elvaris.com'
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@Elvaris2024!'

    let admin = await User.findOne({ email: adminEmail })
    if (!admin) {
      admin = await User.create({
        firstName: process.env.ADMIN_FIRST_NAME || 'Admin',
        lastName: process.env.ADMIN_LAST_NAME || 'Elvaris',
        email: adminEmail,
        password: adminPassword,
        role: 'admin',
        isEmailVerified: true,
        kycStatus: 'approved',
      })
      console.log(`✅ Admin user created: ${adminEmail}`)
    } else {
      console.log(`ℹ️  Admin user already exists: ${adminEmail}`)
    }

    // ============================================================
    // 2. CHALLENGE PLANS
    // ============================================================
    const challenges = [
      {
        name: '1-Step Challenge',
        slug: '1-step-challenge',
        type: '1-step' as '1-step' | '2-step' | 'instant',
        description: 'Pass one evaluation phase and get funded. The fastest path to a funded account.',
        steps: [
          {
            phase: 1,
            profitTarget: 10,
            maxDailyLoss: 5,
            maxTotalLoss: 10,
            minTradingDays: 1,
          },
        ],
        profitSplit: 80,
        leverage: '1:100',
        maxLeverage: 100,
        tradingPeriod: null,
        allowedInstruments: ['Forex', 'Commodities', 'Indices', 'Crypto'],
        newsTrading: true,
        weekendHolding: true,
        eaAllowed: true,
        pricing: [
          { accountSize: 5000, price: 49, originalPrice: 79, isPopular: false },
          { accountSize: 10000, price: 89, originalPrice: 149, isPopular: false },
          { accountSize: 25000, price: 179, originalPrice: 249, isPopular: false },
          { accountSize: 50000, price: 299, originalPrice: 399, isPopular: true },
          { accountSize: 100000, price: 499, originalPrice: 699, isPopular: false },
          { accountSize: 200000, price: 899, originalPrice: 1199, isPopular: false },
        ],
        features: [
          '80% Profit Split',
          'No Time Limit',
          'News Trading Allowed',
          'Weekend Holding',
          'EA Allowed',
          'Real-time Dashboard',
        ],
        rules: [
          'Max 5% daily loss limit',
          'Max 10% total account drawdown',
          'Minimum 1 trading day',
          'No martingale strategies',
          'No account manipulation',
        ],
        isActive: true,
        order: 1,
      },
      {
        name: '2-Step Challenge',
        slug: '2-step-challenge',
        type: '2-step' as '1-step' | '2-step' | 'instant',
        description: 'The industry-standard two-phase evaluation. Prove your consistency and get funded.',
        steps: [
          {
            phase: 1,
            profitTarget: 8,
            maxDailyLoss: 5,
            maxTotalLoss: 10,
            minTradingDays: 3,
          },
          {
            phase: 2,
            profitTarget: 5,
            maxDailyLoss: 5,
            maxTotalLoss: 10,
            minTradingDays: 3,
          },
        ],
        profitSplit: 80,
        leverage: '1:100',
        maxLeverage: 100,
        tradingPeriod: null,
        allowedInstruments: ['Forex', 'Commodities', 'Indices', 'Crypto'],
        newsTrading: true,
        weekendHolding: true,
        eaAllowed: true,
        pricing: [
          { accountSize: 5000, price: 39, originalPrice: 59, isPopular: false },
          { accountSize: 10000, price: 69, originalPrice: 99, isPopular: false },
          { accountSize: 25000, price: 149, originalPrice: 199, isPopular: false },
          { accountSize: 50000, price: 249, originalPrice: 349, isPopular: true },
          { accountSize: 100000, price: 399, originalPrice: 549, isPopular: false },
          { accountSize: 200000, price: 699, originalPrice: 999, isPopular: false },
        ],
        features: [
          '80% Profit Split',
          'No Time Limit',
          'News Trading Allowed',
          'Weekend Holding',
          'EA Allowed',
          'Scale to $2M',
        ],
        rules: [
          'Phase 1: 8% profit target',
          'Phase 2: 5% profit target',
          'Max 5% daily loss limit',
          'Max 10% total drawdown',
          'Minimum 3 trading days per phase',
        ],
        isActive: true,
        order: 2,
      },
      {
        name: 'Instant Funding',
        slug: 'instant-funding',
        type: 'instant' as '1-step' | '2-step' | 'instant',
        description: 'Skip the challenge. Get funded immediately and start earning from day one.',
        steps: [
          {
            phase: 1,
            profitTarget: 0,
            maxDailyLoss: 4,
            maxTotalLoss: 8,
            minTradingDays: 0,
          },
        ],
        profitSplit: 80,
        leverage: '1:50',
        maxLeverage: 50,
        tradingPeriod: null,
        allowedInstruments: ['Forex', 'Commodities', 'Indices', 'Crypto'],
        newsTrading: true,
        weekendHolding: false,
        eaAllowed: true,
        pricing: [
          { accountSize: 5000, price: 99, originalPrice: 149, isPopular: false },
          { accountSize: 10000, price: 179, originalPrice: 249, isPopular: false },
          { accountSize: 25000, price: 399, originalPrice: 549, isPopular: false },
          { accountSize: 50000, price: 699, originalPrice: 899, isPopular: true },
          { accountSize: 100000, price: 999, originalPrice: 1299, isPopular: false },
          { accountSize: 200000, price: 1799, originalPrice: 2299, isPopular: false },
        ],
        features: [
          'No Evaluation',
          'Immediate Access',
          '80% Profit Split',
          'No Profit Target',
          'EA Allowed',
          'Start Trading Instantly',
        ],
        rules: [
          'Max 4% daily loss limit',
          'Max 8% total account drawdown',
          'No weekend holding',
          'No martingale strategies',
        ],
        isActive: true,
        order: 3,
      },
    ]

    for (const challengeData of challenges) {
      const existing = await Challenge.findOne({ slug: challengeData.slug })
      if (!existing) {
        await Challenge.create(challengeData)
        console.log(`✅ Challenge created: ${challengeData.name}`)
      } else {
        console.log(`ℹ️  Challenge already exists: ${challengeData.name}`)
      }
    }

    // ============================================================
    // 3. SAMPLE BLOG POSTS
    // ============================================================
    const samplePosts = [
      {
        title: 'How to Pass Your First Prop Firm Challenge',
        slug: 'how-to-pass-prop-firm-challenge',
        excerpt: 'A comprehensive guide to passing your first prop trading challenge, from risk management to psychological preparation.',
        content: `
# How to Pass Your First Prop Firm Challenge

Passing a prop firm challenge is a milestone that separates serious traders from the rest. This guide will walk you through everything you need to know.

## 1. Understand the Rules Completely

Before placing a single trade, read the challenge rules thoroughly. Know your:
- Daily loss limit (5% for Elvaris)
- Maximum drawdown (10% for Elvaris)
- Profit target (8-10% depending on challenge type)
- Minimum trading days

## 2. Risk Management is Everything

The number one reason traders fail challenges is poor risk management. Follow these guidelines:

**Risk no more than 0.5-1% per trade** to ensure you have enough buffer to reach your profit target without hitting your drawdown limits.

## 3. Trade Your Edge, Not for the Target

Many traders change their strategy when doing a challenge. Don't. Trade exactly as you would with your own money. The challenge is designed to identify traders with genuine edges.

## 4. Psychological Preparation

Treat the challenge like it's real money. The psychological aspect is often underestimated. Set daily goals and stick to your process.

## Conclusion

With discipline, proper risk management, and patience, passing your challenge is very achievable. Good luck on your Elvaris journey!
        `.trim(),
        coverImage: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=800',
        category: 'prop-firm' as 'trading' | 'forex' | 'risk-management' | 'prop-firm' | 'crypto' | 'news' | 'education' | 'gold',
        tags: ['challenge', 'risk management', 'trading psychology'],
        status: 'published' as 'draft' | 'published' | 'archived',
        publishedAt: new Date(),
        seo: {
          metaTitle: 'How to Pass Your First Prop Firm Challenge | Elvaris',
          metaDescription: 'Learn how to pass your prop firm trading challenge with our expert guide on risk management and trading psychology.',
          keywords: ['prop firm challenge', 'funded trader', 'trading challenge tips'],
        },
        readTime: 5,
        isAIGenerated: false,
      },
    ]

    for (const post of samplePosts) {
      const existing = await Blog.findOne({ slug: post.slug })
      if (!existing) {
        await Blog.create({ ...post, author: admin!._id })
        console.log(`✅ Blog post created: ${post.title}`)
      } else {
        console.log(`ℹ️  Blog post already exists: ${post.title}`)
      }
    }

    console.log('\n✅ Seed complete!\n')
    console.log('Admin credentials:')
    console.log(`  Email: ${adminEmail}`)
    console.log(`  Password: ${adminPassword}`)
    console.log('\nNext steps:')
    console.log('  1. Copy .env.example to .env.local and fill in your keys')
    console.log('  2. Run: npm run dev')
    console.log('  3. Visit: http://localhost:3000\n')

    await mongoose.disconnect()
    process.exit(0)
  } catch (error) {
    console.error('❌ Seed failed:', error)
    process.exit(1)
  }
}

seed()
