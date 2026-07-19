export const dynamic = 'force-dynamic'
import { NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Ticket from '@/models/Ticket'
import User from '@/models/User' // required for population

export async function GET() {
  try {
    await connectDB()
    const tickets = await Ticket.find().populate('user', 'firstName lastName email').sort({ createdAt: -1 })
    return NextResponse.json({ tickets })
  } catch (error) {
    console.error('Error fetching tickets:', error)
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
