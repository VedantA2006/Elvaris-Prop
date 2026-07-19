export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Ticket from '@/models/Ticket'
import Notification from '@/models/Notification'
import { getCurrentUser } from '@/lib/jwt'
import { generateId, apiError } from '@/lib/api'

// GET: User's tickets or all tickets (admin)
export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) return apiError('Unauthorized', 401)

    await connectDB()
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')

    const query = user.role === 'admin' ? {} : { userId: user.userId }

    const [tickets, total] = await Promise.all([
      Ticket.find(query)
        .sort({ lastActivityAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('userId', 'firstName lastName email avatar')
        .lean(),
      Ticket.countDocuments(query),
    ])

    return NextResponse.json({ success: true, tickets, total })
  } catch (error) {
    return apiError('Internal server error', 500)
  }
}

// POST: Create new ticket
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) return apiError('Unauthorized', 401)

    const { subject, category, priority, message } = await request.json()
    if (!subject || !message) return apiError('Subject and message are required')

    await connectDB()

    const ticketId = generateId('TKT-')
    const ticket = await Ticket.create({
      ticketId,
      userId: user.userId,
      subject,
      category: category || 'other',
      priority: priority || 'medium',
      status: 'open',
      messages: [{
        senderId: user.userId,
        senderRole: user.role,
        message,
        attachments: [],
        isRead: true,
        createdAt: new Date(),
      }],
      lastActivityAt: new Date(),
    })

    // Alert admin
    const adminEmail = process.env.ADMIN_EMAIL
    if (adminEmail) {
      const { sendEmail } = await import('@/lib/resend')
      await sendEmail({
        to: adminEmail,
        subject: `New Support Ticket [${priority?.toUpperCase() || 'MEDIUM'}] - ${ticketId}`,
        html: `<p>New ticket from ${user.email}. Subject: ${subject}. Category: ${category}.</p>`,
      })
    }

    return NextResponse.json({ success: true, ticket }, { status: 201 })
  } catch (error) {
    return apiError('Failed to create ticket', 500)
  }
}

// PATCH: Reply to ticket or update status
export async function PATCH(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) return apiError('Unauthorized', 401)

    const { ticketId, message, status, action } = await request.json()
    if (!ticketId) return apiError('Ticket ID required')

    await connectDB()

    const query = user.role === 'admin'
      ? { _id: ticketId }
      : { _id: ticketId, userId: user.userId }

    const ticket = await Ticket.findOne(query)
    if (!ticket) return apiError('Ticket not found', 404)

    const updates: Record<string, unknown> = { lastActivityAt: new Date() }

    if (message) {
      ticket.messages.push({
        senderId: user.userId as unknown as (typeof ticket.messages)[0]['senderId'],
        senderRole: user.role as 'user' | 'admin',
        message,
        attachments: [],
        isRead: user.role === 'admin',
        createdAt: new Date(),
      })

      // Notify the other party
      const notifyUserId = user.role === 'admin' ? ticket.userId : null
      if (notifyUserId) {
        await Notification.create({
          userId: notifyUserId,
          title: 'Support Reply',
          message: `You have a new reply on ticket ${ticket.ticketId}`,
          type: 'info',
          category: 'support',
          link: `/dashboard/support/${ticketId}`,
        })
      }
    }

    if (status && user.role === 'admin') {
      ticket.status = status
      if (status === 'resolved') ticket.resolvedAt = new Date()
      if (status === 'closed') ticket.closedAt = new Date()
    }

    await ticket.save()
    return NextResponse.json({ success: true, ticket })
  } catch (error) {
    return apiError('Failed to update ticket', 500)
  }
}
