'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { ShieldCheck, Upload, FileText, Camera, CheckCircle2 } from 'lucide-react'

export default function KYCVerificationPage() {
  const [status] = useState('unverified') // 'unverified', 'pending', 'verified'

  return (
    <div style={{ paddingBottom: '64px' }}>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#fff', marginBottom: '8px', letterSpacing: '-0.5px' }}>Identity Verification</h1>
        <p style={{ color: '#A1A1AA', fontSize: '1rem' }}>Complete KYC to unlock funded accounts and payouts.</p>
      </div>

      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        {status === 'unverified' && (
          <div style={{ background: '#111', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.05)', padding: '48px', textAlign: 'center' }}>
            <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'rgba(212,175,55,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 32px' }}>
              <ShieldCheck size={40} color="#D4AF37" />
            </div>
            <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#fff', marginBottom: '16px' }}>Verify Your Identity</h2>
            <p style={{ color: '#A1A1AA', fontSize: '1rem', marginBottom: '40px', lineHeight: 1.6 }}>
              To comply with global AML regulations and issue your live funded account, we need to verify your identity. This process takes less than 2 minutes.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-40 text-left">
              <div style={{ background: 'rgba(255,255,255,0.03)', padding: '24px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)' }}>
                <FileText size={24} color="#3B82F6" style={{ marginBottom: '16px' }} />
                <h3 style={{ color: '#fff', fontSize: '1.1rem', fontWeight: 700, marginBottom: '8px' }}>1. Government ID</h3>
                <p style={{ color: '#6B7280', fontSize: '0.85rem' }}>Upload a valid Passport, National ID card, or Driver's License.</p>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.03)', padding: '24px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)' }}>
                <Camera size={24} color="#D4AF37" style={{ marginBottom: '16px' }} />
                <h3 style={{ color: '#fff', fontSize: '1.1rem', fontWeight: 700, marginBottom: '8px' }}>2. Selfie Verification</h3>
                <p style={{ color: '#6B7280', fontSize: '0.85rem' }}>Take a live selfie to prove you are the owner of the document.</p>
              </div>
            </div>

            <button style={{ width: '100%', background: '#D4AF37', border: 'none', color: '#050505', padding: '16px', borderRadius: '12px', fontSize: '1rem', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
              Start Verification Process
            </button>
            <p style={{ color: '#6B7280', fontSize: '0.75rem', marginTop: '16px' }}>
              Your data is encrypted and securely processed by SumSub.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
