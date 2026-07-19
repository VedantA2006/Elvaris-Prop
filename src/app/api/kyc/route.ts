export const dynamic = 'force-dynamic'
import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import KYC from '@/models/KYC'
import User from '@/models/User'
import Notification from '@/models/Notification'
import { getCurrentUser } from '@/lib/jwt'
import { uploadToR2 } from '@/lib/r2'
import { sendEmail, getKYCStatusEmail } from '@/lib/resend'
import { apiError } from '@/lib/api'

// GET: Get user's KYC status
export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) return apiError('Unauthorized', 401)

    await connectDB()

    const kyc = await KYC.findOne({ userId: user.userId })
    return NextResponse.json({ success: true, kyc: kyc || { status: 'not_submitted', documents: [] } })
  } catch (error) {
    return apiError('Internal server error', 500)
  }
}

// POST: Submit KYC documents
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) return apiError('Unauthorized', 401)

    await connectDB()

    // Check existing KYC
    const existingKYC = await KYC.findOne({ userId: user.userId })
    if (existingKYC?.status === 'approved') {
      return apiError('Your KYC is already approved')
    }

    const formData = await request.formData()
    const documents: Array<{ type: string; url: string; key: string; uploadedAt: Date }> = []

    const docTypes = ['passport', 'driving_license', 'national_id', 'selfie', 'proof_of_address']

    for (const docType of docTypes) {
      const file = formData.get(docType) as File | null
      if (file) {
        const buffer = Buffer.from(await file.arrayBuffer())
        const { key, url } = await uploadToR2(
          buffer,
          file.name,
          file.type,
          `kyc/${user.userId}`
        )
        documents.push({
          type: docType as 'passport' | 'driving_license' | 'national_id' | 'selfie' | 'proof_of_address',
          url,
          key,
          uploadedAt: new Date(),
        })
      }
    }

    if (documents.length === 0) {
      return apiError('Please upload at least one document')
    }

    // Require at minimum: one ID + selfie
    const hasId = documents.some(d =>
      ['passport', 'driving_license', 'national_id'].includes(d.type)
    )
    const hasSelfie = documents.some(d => d.type === 'selfie')

    if (!hasId || !hasSelfie) {
      return apiError('Please upload an ID document and a selfie')
    }

    const kycData = {
      documents: documents as any[],
      status: 'pending' as const,
      submittedAt: new Date(),
    }

    if (existingKYC) {
      await KYC.findByIdAndUpdate(existingKYC._id, kycData)
    } else {
      await KYC.create({ userId: user.userId, ...kycData })
    }

    // Update user KYC status
    await User.findByIdAndUpdate(user.userId, { kycStatus: 'pending' })

    // Notification
    await Notification.create({
      userId: user.userId,
      title: 'KYC Submitted',
      message: 'Your KYC documents have been submitted for review. We\'ll notify you within 24 hours.',
      type: 'info',
      category: 'kyc',
      link: '/dashboard/kyc',
    })

    return NextResponse.json({ success: true, message: 'KYC submitted successfully. Review takes up to 24 hours.' })
  } catch (error) {
    console.error('KYC submit error:', error)
    return apiError('Failed to submit KYC', 500)
  }
}
