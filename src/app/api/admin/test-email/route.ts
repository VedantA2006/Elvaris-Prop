import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/jwt'
import { apiError } from '@/lib/api'
import { sendEmail } from '@/lib/resend'
import User from '@/models/User'
import connectDB from '@/lib/mongodb'

export async function POST(request: NextRequest) {
  try {
    const adminUser = await getCurrentUser()
    if (!adminUser || adminUser.role !== 'admin') {
      return apiError('Forbidden', 403)
    }

    await connectDB()
    const dbUser = await User.findById(adminUser.userId)
    if (!dbUser) return apiError('Admin user not found in DB', 404)

    const response = await sendEmail({
      to: dbUser.email,
      subject: 'Elvaris Mail Service Test',
      html: `
        <div style="font-family: sans-serif; padding: 20px; background: #0A0A0A; color: #fff; max-width: 600px; margin: 0 auto; border-radius: 12px; border: 1px solid #333;">
          <h2 style="color: #D4AF37;">✅ Mail Services Working!</h2>
          <p>Hello ${dbUser.firstName},</p>
          <p>This is a test email sent from the Elvaris Admin Dashboard to verify that your Resend API integration is functioning correctly.</p>
          <p>If you are reading this, your email configuration is completely perfect.</p>
          <br />
          <p style="color: #A1A1AA; font-size: 12px;">Sent at: ${new Date().toISOString()}</p>
        </div>
      `,
    })

    if (!response.success) {
      console.error('Test email failed:', response.error)
      return apiError('Failed to send test email (Check Resend API key)', 500)
    }

    return NextResponse.json({ success: true, message: 'Test email sent successfully' })
  } catch (error) {
    console.error('Test email route error:', error)
    return apiError('Internal server error', 500)
  }
}
