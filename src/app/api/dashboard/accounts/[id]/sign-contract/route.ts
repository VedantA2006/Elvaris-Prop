import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import TradingAccount from '@/models/TradingAccount'
import Order from '@/models/Order'
import User from '@/models/User'
import { getCurrentUser } from '@/lib/jwt'
import { apiError } from '@/lib/api'
import { sendEmail, getChallengeCredentialsEmail } from '@/lib/resend'
import Notification from '@/models/Notification'

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser()
    if (!user) return apiError('Unauthorized', 401)

    const { id: accountId } = await params
    if (!accountId) return apiError('Account ID required', 400)

    await connectDB()

    const dbUser = await User.findById(user.userId)
    if (!dbUser) return apiError('User not found', 404)

    const account = await TradingAccount.findOne({ _id: accountId, assignedTo: user.userId })
    if (!account) return apiError('Account not found or unauthorized', 404)

    if (account.status !== 'assigned') {
      return apiError('Contract can only be signed for assigned accounts', 400)
    }
    
    if (account.contractSigned) {
      return apiError('Contract already signed', 400)
    }

    account.contractSigned = true
    account.contractSignedAt = new Date()
    account.status = 'active'
    
    await account.save()

    // Update order credentials sent status
    if (account.orderId) {
      await Order.findByIdAndUpdate(account.orderId, {
        credentialsSent: true,
        credentialsSentAt: new Date(),
      })
    }

    // Send credentials email
    await sendEmail({
      to: dbUser.email,
      subject: '🎯 Your Elvaris Trading Credentials Are Ready!',
      html: getChallengeCredentialsEmail(dbUser.firstName, {
        accountNumber: account.accountNumber,
        password: account.password,
        investorPassword: account.investorPassword,
        server: account.server,
        platform: account.platform,
        balance: account.balance.toLocaleString(),
        challengeName: `${account.challengeType.toUpperCase()} Challenge - $${account.accountSize.toLocaleString()}`,
      }),
    })

    // Dashboard notification
    await Notification.create({
      userId: user.userId,
      title: '✅ Contract Signed - Account Active',
      message: `Your ${account.challengeType} challenge account is now active. Check your email or dashboard for credentials.`,
      type: 'success',
      category: 'challenge',
      link: `/dashboard/challenges/${account._id}`,
    })

    return NextResponse.json({ success: true, message: 'Contract signed successfully' })
  } catch (error) {
    console.error('Sign contract error:', error)
    return apiError('Failed to sign contract', 500)
  }
}
