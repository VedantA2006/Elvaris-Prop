'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Award, Download, Share2 } from 'lucide-react'
import { formatDate } from '@/lib/utils'

export default function CertificatesPage() {
  const [certs] = useState([
    { id: '1', title: 'Phase 1 Passed', account: '#948210', size: 100000, date: '2026-07-01T10:00:00Z', type: 'evaluation' },
    { id: '2', title: 'Funded Status Achieved', account: '#F-92810', size: 100000, date: '2026-07-10T10:00:00Z', type: 'funded' },
    { id: '3', title: 'First Payout', account: '#F-92810', amount: 1500, date: '2026-07-25T10:00:00Z', type: 'payout' },
  ])

  return (
    <div style={{ paddingBottom: '64px' }}>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#fff', marginBottom: '8px', letterSpacing: '-0.5px' }}>My Certificates</h1>
        <p style={{ color: '#A1A1AA', fontSize: '1rem' }}>Download and share your verified Elvaris trading achievements.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {certs.map((cert, index) => (
          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }}
            key={cert.id} 
            style={{ background: '#111', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.05)', overflow: 'hidden' }}
          >
            {/* Cert Preview Banner */}
            <div style={{ height: '160px', background: cert.type === 'funded' ? 'linear-gradient(135deg, rgba(0,200,83,0.1) 0%, rgba(0,200,83,0.02) 100%)' : cert.type === 'payout' ? 'linear-gradient(135deg, rgba(212,175,55,0.1) 0%, rgba(212,175,55,0.02) 100%)' : 'linear-gradient(135deg, rgba(59,130,246,0.1) 0%, rgba(59,130,246,0.02) 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', borderBottom: '1px solid rgba(255,255,255,0.05)', position: 'relative' }}>
              <div style={{ position: 'absolute', inset: 0, opacity: 0.1, backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '24px 24px' }} />
              <div style={{ textAlign: 'center', position: 'relative', zIndex: 1 }}>
                <Award size={48} color={cert.type === 'funded' ? '#00C853' : cert.type === 'payout' ? '#D4AF37' : '#3B82F6'} style={{ margin: '0 auto 12px' }} />
                <h3 style={{ color: '#fff', fontSize: '1.4rem', fontWeight: 800, fontFamily: 'serif' }}>ELVARIS</h3>
              </div>
            </div>

            <div style={{ padding: '24px' }}>
              <h3 style={{ color: '#fff', fontSize: '1.2rem', fontWeight: 700, marginBottom: '8px' }}>{cert.title}</h3>
              <p style={{ color: '#A1A1AA', fontSize: '0.85rem', marginBottom: '20px' }}>Awarded on {formatDate(cert.date, 'short')} for Account {cert.account}</p>
              
              <div className="grid grid-cols-2 gap-3">
                <button style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '10px', borderRadius: '8px', fontSize: '0.85rem', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', cursor: 'pointer' }} onMouseEnter={e => e.currentTarget.style.background='rgba(255,255,255,0.1)'} onMouseLeave={e => e.currentTarget.style.background='rgba(255,255,255,0.05)'}>
                  <Download size={14} /> Download
                </button>
                <button style={{ background: 'transparent', border: '1px solid #3B82F6', color: '#3B82F6', padding: '10px', borderRadius: '8px', fontSize: '0.85rem', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', cursor: 'pointer' }}>
                  <Share2 size={14} /> Share
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
