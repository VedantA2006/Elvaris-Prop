import mongoose from 'mongoose'
import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'
import Order from '../src/models/Order'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
dotenv.config({ path: path.resolve(__dirname, '../.env.local') })

const MONGODB_URI = process.env.MONGODB_URI

async function dropIndex() {
  await mongoose.connect(MONGODB_URI!)
  console.log('Connected to DB')
  
  try {
    await Order.collection.dropIndex('orderNumber_1')
    console.log('Successfully dropped old orderNumber_1 index')
  } catch (err: any) {
    console.log('Error dropping index (may not exist):', err.message)
  }
  
  process.exit(0)
}

dropIndex()
