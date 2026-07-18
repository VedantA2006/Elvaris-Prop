import mongoose from 'mongoose'
import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'
import User from '../src/models/User'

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

    const users = [
      {
        firstName: 'Sameet',
        lastName: 'Admin',
        email: 'sameetpisal@gmail.com',
        password: 'Password123!',
        role: 'admin',
        isEmailVerified: true,
        kycStatus: 'approved'
      },
      {
        firstName: 'Sameet',
        lastName: 'User',
        email: 'sameetpisal728@gmail.com',
        password: 'Password123!',
        role: 'user',
        isEmailVerified: true,
        kycStatus: 'approved'
      }
    ]

    for (const userData of users) {
      let user = await User.findOne({ email: userData.email })
      if (!user) {
        user = new User(userData)
        await user.save()
        console.log(`Created user: ${userData.email} (${userData.role})`)
      } else {
        user.role = userData.role as any
        user.password = userData.password // Triggers the pre-save hook to hash
        user.isEmailVerified = true
        user.kycStatus = 'approved'
        await user.save()
        console.log(`Updated user: ${userData.email} (${userData.role})`)
      }
    }

    console.log('User seeding completed!')
    process.exit(0)
  } catch (error) {
    console.error('Error seeding users:', error)
    process.exit(1)
  }
}

seed()
