'use client'

import { motion } from 'framer-motion'
import { Rocket, Mail, Loader2 } from 'lucide-react'
import { useState } from 'react'
import axios from 'axios'
import { toast } from '@/components/ui/toaster'

export default function PremiumPlaceholderPage() {
  const [isSending, setIsSending] = useState(false)

  const handleTestEmail = async () => {
    setIsSending(true)
    try {
      const res = await axios.post('/api/admin/test-email')
      toast({ title: 'Success', description: res.data.message, variant: 'success' })
    } catch (err: any) {
      toast({ title: 'Failed to send', description: err.response?.data?.error || err.message, variant: 'destructive' })
    } finally {
      setIsSending(false)
    }
  }
  return (
    <div style={{ height: 'calc(100vh - 140px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} style={{ textAlign: 'center', background: '#111', padding: '64px 48px', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.06)', boxShadow: '0 20px 40px rgba(0,0,0,0.5)' }}>
        <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'rgba(212,175,55,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', border: '1px solid rgba(212,175,55,0.2)' }}>
          <Rocket size={36} color="#D4AF37" />
        </div>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 700, color: '#fff', marginBottom: '12px' }}>Enterprise Module Pending</h1>
        <p style={{ color: '#A1A1AA', fontSize: '0.95rem', maxWidth: '400px', lineHeight: 1.6 }}>This section is currently being upgraded to match the new Elvaris Enterprise architecture. Stay tuned.</p>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '32px' }}>
          <button 
            onClick={handleTestEmail}
            disabled={isSending}
            style={{ padding: '12px 24px', borderRadius: '8px', background: '#D4AF37', border: 'none', color: '#000', fontSize: '0.875rem', fontWeight: 600, cursor: isSending ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
          >
            {isSending ? <Loader2 size={16} className="animate-spin" /> : <Mail size={16} />}
            {isSending ? 'Sending...' : 'Test Mail Server Configuration'}
          </button>
          
          <button style={{ padding: '12px 24px', borderRadius: '8px', background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'} onClick={() => window.history.back()}>
            Go Back
          </button>
        </div>
      </motion.div>
    </div>
  )
}
