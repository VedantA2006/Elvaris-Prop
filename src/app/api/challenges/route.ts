export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Challenge from '@/models/Challenge'
import { apiError } from '@/lib/api'
import { getCurrentUser } from '@/lib/jwt'

// GET: All active challenges (public)
export async function GET(request: NextRequest) {
  try {
    await connectDB()
    const challenges = await Challenge.find({ isActive: true }).sort({ order: 1 }).lean()
    return NextResponse.json({ success: true, challenges })
  } catch (error) {
    return apiError('Internal server error', 500)
  }
}

// POST: Create challenge (admin only)
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user || user.role !== 'admin') return apiError('Forbidden', 403)

    await connectDB()
    const body = await request.json()
    const challenge = await Challenge.create(body)
    return NextResponse.json({ success: true, challenge }, { status: 201 })
  } catch (error) {
    return apiError('Failed to create challenge', 500)
  }
}

// PATCH: Update challenge (admin only)
export async function PATCH(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user || user.role !== 'admin') return apiError('Forbidden', 403)

    const { id, ...updates } = await request.json()
    if (!id) return apiError('Challenge ID required')

    await connectDB()
    const challenge = await Challenge.findByIdAndUpdate(id, updates, { new: true })
    if (!challenge) return apiError('Challenge not found', 404)

    return NextResponse.json({ success: true, challenge })
  } catch (error) {
    return apiError('Failed to update challenge', 500)
  }
}
