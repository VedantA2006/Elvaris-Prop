'use client'

import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { ShieldCheck, Upload, FileText, Camera, CheckCircle2, Loader2, AlertCircle } from 'lucide-react'
import axios from 'axios'
import { toast } from '@/components/ui/toaster'

export default function KYCVerificationPage() {
  const [status, setStatus] = useState('loading') // 'loading', 'not_submitted', 'pending', 'approved', 'rejected'
  const [kycData, setKycData] = useState<any>(null)
  
  const [idFile, setIdFile] = useState<File | null>(null)
  const [selfieFile, setSelfieFile] = useState<File | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const fetchKycStatus = async () => {
    try {
      const res = await axios.get('/api/kyc')
      setStatus(res.data.kyc.status)
      setKycData(res.data.kyc)
    } catch (err) {
      console.error(err)
      setStatus('not_submitted')
    }
  }

  useEffect(() => {
    fetchKycStatus()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!idFile || !selfieFile) {
      return toast({ title: 'Missing files', description: 'Please upload both an ID and a selfie.', variant: 'destructive' })
    }
    
    setIsSubmitting(true)
    const formData = new FormData()
    formData.append('passport', idFile)
    formData.append('selfie', selfieFile)

    try {
      await axios.post('/api/kyc', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      toast({ title: 'KYC Submitted', description: 'Your documents are under review.', variant: 'success' })
      fetchKycStatus()
    } catch (err: any) {
      toast({ title: 'Submission Failed', description: err.response?.data?.error || err.message, variant: 'destructive' })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div style={{ paddingBottom: '64px' }}>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#fff', marginBottom: '8px', letterSpacing: '-0.5px' }}>Identity Verification</h1>
        <p style={{ color: '#A1A1AA', fontSize: '1rem' }}>Complete KYC to unlock funded accounts and payouts.</p>
      </div>

      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        {status === 'loading' && (
          <div style={{ textAlign: 'center', padding: '64px', color: '#A1A1AA' }}>
            <Loader2 className="animate-spin mx-auto" size={32} />
            <p style={{ marginTop: '16px' }}>Checking verification status...</p>
          </div>
        )}

        {(status === 'not_submitted' || status === 'rejected') && (
          <form onSubmit={handleSubmit} style={{ background: '#111', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.05)', padding: '48px', textAlign: 'center' }}>
            {status === 'rejected' && (
              <div style={{ background: 'rgba(255,82,82,0.1)', border: '1px solid rgba(255,82,82,0.3)', padding: '16px', borderRadius: '12px', marginBottom: '32px', textAlign: 'left', display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                <AlertCircle color="#FF5252" style={{ flexShrink: 0 }} />
                <div>
                  <h4 style={{ color: '#FF5252', fontWeight: 700, margin: '0 0 4px' }}>Verification Rejected</h4>
                  <p style={{ color: '#FFB3B3', fontSize: '0.9rem', margin: 0 }}>{kycData?.rejectionReason || 'Please resubmit valid documents.'}</p>
                </div>
              </div>
            )}
            
            <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'rgba(212,175,55,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 32px' }}>
              <ShieldCheck size={40} color="#D4AF37" />
            </div>
            <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#fff', marginBottom: '16px' }}>Verify Your Identity</h2>
            <p style={{ color: '#A1A1AA', fontSize: '1rem', marginBottom: '40px', lineHeight: 1.6 }}>
              To comply with global AML regulations and issue your live funded account, we need to verify your identity.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 text-left">
              <div style={{ background: 'rgba(255,255,255,0.03)', padding: '24px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)' }}>
                <FileText size={24} color="#3B82F6" style={{ marginBottom: '16px' }} />
                <h3 style={{ color: '#fff', fontSize: '1.1rem', fontWeight: 700, marginBottom: '8px' }}>1. Government ID</h3>
                <p style={{ color: '#6B7280', fontSize: '0.85rem', marginBottom: '16px' }}>Upload a valid Passport or National ID.</p>
                <input type="file" accept="image/*,.pdf" onChange={e => setIdFile(e.target.files?.[0] || null)} style={{ color: '#fff', fontSize: '0.85rem', width: '100%' }} />
              </div>
              <div style={{ background: 'rgba(255,255,255,0.03)', padding: '24px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)' }}>
                <Camera size={24} color="#D4AF37" style={{ marginBottom: '16px' }} />
                <h3 style={{ color: '#fff', fontSize: '1.1rem', fontWeight: 700, marginBottom: '8px' }}>2. Selfie Verification</h3>
                <p style={{ color: '#6B7280', fontSize: '0.85rem', marginBottom: '16px' }}>Take a clear selfie showing your face.</p>
                <input type="file" accept="image/*" onChange={e => setSelfieFile(e.target.files?.[0] || null)} style={{ color: '#fff', fontSize: '0.85rem', width: '100%' }} />
              </div>
            </div>

            <button disabled={isSubmitting || !idFile || !selfieFile} type="submit" style={{ width: '100%', background: '#D4AF37', border: 'none', color: '#050505', padding: '16px', borderRadius: '12px', fontSize: '1rem', fontWeight: 800, cursor: (isSubmitting || !idFile || !selfieFile) ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', opacity: (!idFile || !selfieFile) ? 0.5 : 1 }}>
              {isSubmitting ? <Loader2 className="animate-spin" /> : <Upload />}
              {isSubmitting ? 'Uploading securely...' : 'Submit Documents'}
            </button>
            <p style={{ color: '#6B7280', fontSize: '0.75rem', marginTop: '16px' }}>
              Your data is encrypted and securely processed.
            </p>
          </form>
        )}

        {status === 'pending' && (
          <div style={{ background: '#111', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.05)', padding: '48px', textAlign: 'center' }}>
             <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'rgba(59,130,246,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 32px' }}>
              <Loader2 size={40} color="#3B82F6" className="animate-spin" />
            </div>
            <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#fff', marginBottom: '16px' }}>Under Review</h2>
            <p style={{ color: '#A1A1AA', fontSize: '1rem', lineHeight: 1.6 }}>
              Your identity documents have been submitted and are currently being reviewed by our compliance team. This typically takes up to 24 hours. We will email you once complete.
            </p>
          </div>
        )}

        {status === 'approved' && (
          <div style={{ background: '#111', borderRadius: '20px', border: '1px solid rgba(0,200,83,0.1)', padding: '48px', textAlign: 'center' }}>
             <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'rgba(0,200,83,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 32px' }}>
              <CheckCircle2 size={40} color="#00C853" />
            </div>
            <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#00C853', marginBottom: '16px' }}>Identity Verified</h2>
            <p style={{ color: '#A1A1AA', fontSize: '1rem', lineHeight: 1.6 }}>
              Your KYC has been approved. Your account is fully verified and you are eligible to request payouts from funded accounts.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
