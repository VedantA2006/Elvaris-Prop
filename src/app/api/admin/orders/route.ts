export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Order from '@/models/Order'
import User from '@/models/User'
import Challenge from '@/models/Challenge'

export async function GET() {
  try {
    await connectDB()
    const orders = await Order.find()
      .populate('user', 'firstName lastName email')
      .populate('challenge', 'name type')
      .sort({ createdAt: -1 })
    return NextResponse.json({ orders })
  } catch (error) {
    console.error('Error fetching orders:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
