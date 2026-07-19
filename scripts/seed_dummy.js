const mongoose = require('mongoose');

const MONGODB_URI = 'mongodb://localhost:27017/dummy';

const challengeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  type: { type: String, enum: ['1-step', '2-step', '3-step'], required: true },
  description: { type: String, required: true },
  profitSplit: { type: Number, default: 80 },
  features: [String],
  rules: [String],
  pricing: [{
    accountSize: Number,
    price: Number,
    originalPrice: Number,
    isPopular: Boolean,
  }],
  isActive: { type: Boolean, default: true },
  order: { type: Number, default: 0 }
}, { timestamps: true });

const Challenge = mongoose.models.Challenge || mongoose.model('Challenge', challengeSchema);

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB dummy');

    const challenges = [
      {
        name: '1-Step Evaluation',
        slug: '1-step-evaluation',
        type: '1-step',
        description: 'Fast-track your trading career with our streamlined 1-step evaluation. Reach the profit target without violating the drawdown limits to get funded immediately.',
        profitSplit: 80,
        features: [
          'No time limits',
          'First payout after 14 days',
          'Scale up to $2M',
          'News trading allowed',
          'Weekend holding allowed'
        ],
        rules: [
          '10% Profit Target',
          '4% Maximum Daily Drawdown',
          '6% Maximum Total Drawdown',
          'Minimum 3 Trading Days'
        ],
        pricing: [
          { accountSize: 5000, price: 49, originalPrice: 79, isPopular: false },
          { accountSize: 10000, price: 99, originalPrice: 149, isPopular: false },
          { accountSize: 25000, price: 199, originalPrice: 249, isPopular: true },
          { accountSize: 50000, price: 299, originalPrice: 399, isPopular: false },
          { accountSize: 100000, price: 499, originalPrice: 699, isPopular: false },
        ],
        isActive: true,
        order: 1
      },
      {
        name: '2-Step Evaluation',
        slug: '2-step-evaluation',
        type: '2-step',
        description: 'Our most popular evaluation program. Prove your consistency across two phases with lower targets to secure your funded account.',
        profitSplit: 80,
        features: [
          'No time limits',
          'First payout after 14 days',
          'Scale up to $2M',
          'News trading allowed',
          'Weekend holding allowed',
          'Refundable fee'
        ],
        rules: [
          'Phase 1: 8% Profit Target',
          'Phase 2: 5% Profit Target',
          '5% Maximum Daily Drawdown',
          '10% Maximum Total Drawdown',
          'Minimum 3 Trading Days per Phase'
        ],
        pricing: [
          { accountSize: 5000, price: 39, originalPrice: 69, isPopular: false },
          { accountSize: 10000, price: 89, originalPrice: 129, isPopular: false },
          { accountSize: 25000, price: 189, originalPrice: 229, isPopular: false },
          { accountSize: 50000, price: 289, originalPrice: 349, isPopular: true },
          { accountSize: 100000, price: 479, originalPrice: 599, isPopular: false },
        ],
        isActive: true,
        order: 2
      }
    ];

    for (const data of challenges) {
      const existing = await Challenge.findOne({ slug: data.slug });
      if (!existing) {
        await Challenge.create(data);
        console.log(`Created ${data.name}`);
      } else {
        await Challenge.updateOne({ slug: data.slug }, { $set: { isActive: true } });
        console.log(`${data.name} updated to active`);
      }
    }

    console.log('Seeding dummy complete');
  } catch (error) {
    console.error('Seed error:', error);
  } finally {
    mongoose.disconnect();
  }
}

seed();
