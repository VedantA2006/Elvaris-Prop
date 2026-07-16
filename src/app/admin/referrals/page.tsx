'use client'

import { motion } from 'framer-motion'
import { Rocket } from 'lucide-react'

export default function PremiumPlaceholderPage() {
  return (
    <div style={{ height: 'calc(100vh - 140px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} style={{ textAlign: 'center', background: '#111', padding: '64px 48px', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.06)', boxShadow: '0 20px 40px rgba(0,0,0,0.5)' }}>
        <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'rgba(212,175,55,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', border: '1px solid rgba(212,175,55,0.2)' }}>
          <Rocket size={36} color="#D4AF37" />
        </div>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 700, color: '#fff', marginBottom: '12px' }}>Enterprise Module Pending</h1>
        <p style={{ color: '#A1A1AA', fontSize: '0.95rem', maxWidth: '400px', lineHeight: 1.6 }}>This section is currently being upgraded to match the new Elvaris Enterprise architecture. Stay tuned.</p>
        
        <button style={{ marginTop: '32px', padding: '12px 24px', borderRadius: '8px', background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'} onClick={() => window.history.back()}>
          Go Back
        </button>
      </motion.div>
    </div>
  )
}
