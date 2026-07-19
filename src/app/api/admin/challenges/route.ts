export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Challenge from '@/models/Challenge'

export async function GET() {
  try {
    await connectDB()
    const challenges = await Challenge.find().sort({ order: 1, createdAt: -1 })
    return NextResponse.json({ challenges })
  } catch (error) {
    console.error('Error fetching challenges:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
