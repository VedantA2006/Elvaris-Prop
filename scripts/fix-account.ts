import mongoose from 'mongoose'
import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'
import TradingAccount from '../src/models/TradingAccount'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
dotenv.config({ path: path.resolve(__dirname, '../.env.local') })

const MONGODB_URI = process.env.MONGODB_URI

if (!MONGODB_URI) {
  throw new Error('Please define the MONGODB_URI environment variable inside .env.local')
}

async function fixAccount() {
  try {
    await mongoose.connect(MONGODB_URI!)
    console.log('Connected to MongoDB')

    const account = await TradingAccount.findOne({ accountNumber: 'sameetpisal' })
    if (account) {
      account.challengeType = 'instant'
      await account.save()
      console.log('Account sameetpisal successfully updated to instant!')
    } else {
      console.log('Account sameetpisal not found in the database.')
    }

    process.exit(0)
  } catch (error) {
    console.error('Error updating account:', error)
    process.exit(1)
  }
}

fixAccount()
