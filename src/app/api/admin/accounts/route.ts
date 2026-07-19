export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import TradingAccount from '@/models/TradingAccount'
import { getCurrentUser } from '@/lib/jwt'
import { apiError } from '@/lib/api'

// GET: List all accounts (admin)
export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user || user.role !== 'admin') return apiError('Forbidden', 403)

    await connectDB()
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status') || ''
    const challengeType = searchParams.get('type') || ''
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')

    const query: Record<string, unknown> = {}
    if (status) query.status = status
    if (challengeType) query.challengeType = challengeType

    const [accounts, total] = await Promise.all([
      TradingAccount.find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('assignedTo', 'firstName lastName email')
        .lean(),
      TradingAccount.countDocuments(query),
    ])

    return NextResponse.json({ success: true, accounts, total, pages: Math.ceil(total / limit) })
  } catch (error) {
    return apiError('Internal server error', 500)
  }
}

// POST: Add new trading account (admin)
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user || user.role !== 'admin') return apiError('Forbidden', 403)

    await connectDB()
    const body = await request.json()

    // Support bulk insert (array) or single account
    if (Array.isArray(body)) {
      const accounts = await TradingAccount.insertMany(
        body.map(a => ({ ...a, addedBy: user.userId })),
        { ordered: false }
      )
      return NextResponse.json({ success: true, created: accounts.length }, { status: 201 })
    }

    const account = await TradingAccount.create({ ...body, addedBy: user.userId })
    return NextResponse.json({ success: true, account }, { status: 201 })
  } catch (error: unknown) {
    if ((error as { code?: number }).code === 11000) {
      return apiError('Account number already exists', 409)
    }
    return apiError('Failed to create account', 500)
  }
}

// DELETE: Remove account (admin)
export async function DELETE(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user || user.role !== 'admin') return apiError('Forbidden', 403)

    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    if (!id) return apiError('Account ID required')

    await connectDB()
    const account = await TradingAccount.findById(id)
    if (!account) return apiError('Account not found', 404)

    if (account.status === 'assigned') {
      return apiError('Cannot delete an assigned account')
    }

    await TradingAccount.findByIdAndDelete(id)
    return NextResponse.json({ success: true })
  } catch (error) {
    return apiError('Failed to delete account', 500)
  }
}
