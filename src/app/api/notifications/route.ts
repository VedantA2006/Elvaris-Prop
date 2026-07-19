export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Notification from '@/models/Notification'
import { getCurrentUser } from '@/lib/jwt'
import { apiError } from '@/lib/api'

// GET: User's notifications
export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) return apiError('Unauthorized', 401)

    await connectDB()
    const { searchParams } = new URL(request.url)
    const unreadOnly = searchParams.get('unread') === 'true'
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')

    const query: Record<string, unknown> = { userId: user.userId }
    if (unreadOnly) query.isRead = false

    const [notifications, total, unreadCount] = await Promise.all([
      Notification.find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Notification.countDocuments(query),
      Notification.countDocuments({ userId: user.userId, isRead: false }),
    ])

    return NextResponse.json({ success: true, notifications, total, unreadCount })
  } catch (error) {
    return apiError('Internal server error', 500)
  }
}

// PATCH: Mark notifications as read
export async function PATCH(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) return apiError('Unauthorized', 401)

    const { id, markAllRead } = await request.json()

    await connectDB()

    if (markAllRead) {
      await Notification.updateMany({ userId: user.userId, isRead: false }, { isRead: true })
    } else if (id) {
      await Notification.findOneAndUpdate(
        { _id: id, userId: user.userId },
        { isRead: true }
      )
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    return apiError('Internal server error', 500)
  }
}

// DELETE: Delete notification
export async function DELETE(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) return apiError('Unauthorized', 401)

    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    await connectDB()

    if (id) {
      await Notification.findOneAndDelete({ _id: id, userId: user.userId })
    } else {
      // Clear all read notifications
      await Notification.deleteMany({ userId: user.userId, isRead: true })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    return apiError('Internal server error', 500)
  }
}
