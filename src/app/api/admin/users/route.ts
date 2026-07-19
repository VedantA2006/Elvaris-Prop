export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import User from '@/models/User'
import { getCurrentUser } from '@/lib/jwt'
import { apiError } from '@/lib/api'

// GET: List users (admin)
export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user || user.role !== 'admin') return apiError('Forbidden', 403)

    await connectDB()
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const search = searchParams.get('search') || ''
    const role = searchParams.get('role') || ''

    const query: Record<string, unknown> = {}
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ]
    }
    if (role) query.role = role

    const [users, total] = await Promise.all([
      User.find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .select('-password -refreshTokens -emailVerificationToken -passwordResetToken')
        .lean(),
      User.countDocuments(query),
    ])

    return NextResponse.json({ success: true, users, total, pages: Math.ceil(total / limit) })
  } catch (error) {
    return apiError('Internal server error', 500)
  }
}

// PATCH: Update user (admin) - ban, unban, change role
export async function PATCH(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user || user.role !== 'admin') return apiError('Forbidden', 403)

    const { userId, action, ...updates } = await request.json()
    if (!userId) return apiError('User ID required')

    await connectDB()

    const allowedActions = ['ban', 'unban', 'verify', 'change_role']
    if (action && !allowedActions.includes(action)) {
      return apiError('Invalid action')
    }

    let updateData: Record<string, unknown> = {}

    if (action === 'ban') updateData = { isActive: false }
    else if (action === 'unban') updateData = { isActive: true, loginAttempts: 0, lockUntil: null }
    else if (action === 'verify') updateData = { isEmailVerified: true }
    else if (action === 'change_role') {
      if (!['user', 'admin'].includes(updates.role)) return apiError('Invalid role')
      updateData = { role: updates.role }
    } else {
      // Generic update
      const allowedFields = ['isActive', 'kycStatus', 'country', 'phone']
      allowedFields.forEach(field => {
        if (updates[field] !== undefined) updateData[field] = updates[field]
      })
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      updateData,
      { new: true, select: '-password -refreshTokens' }
    )

    if (!updatedUser) return apiError('User not found', 404)

    const { default: AuditLog } = await import('@/models/AuditLog')
    await AuditLog.create({
      userId: user.userId,
      action: `USER_${(action || 'UPDATED').toUpperCase()}`,
      resource: 'User',
      resourceId: userId,
      details: { action, changes: updateData },
      status: 'success',
    })

    return NextResponse.json({ success: true, user: updatedUser })
  } catch (error) {
    return apiError('Failed to update user', 500)
  }
}
