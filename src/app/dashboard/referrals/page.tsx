'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Users, Link as LinkIcon, Copy, TrendingUp, DollarSign, Gift } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

export default function ReferralsPage() {
  const [stats] = useState({ clicks: 124, signups: 12, active: 4, earned: 420.50 })
  const referralLink = 'https://elvaris.com/r/sam-trader'

  return (
    <div style={{ paddingBottom: '64px' }}>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#fff', marginBottom: '8px', letterSpacing: '-0.5px' }}>Affiliate Program</h1>
        <p style={{ color: '#A1A1AA', fontSize: '1rem' }}>Earn up to 15% commission on every trader you refer.</p>
      </div>

      <div style={{ background: 'linear-gradient(135deg, rgba(212,175,55,0.1) 0%, rgba(212,175,55,0.02) 100%)', borderRadius: '20px', border: '1px solid rgba(212,175,55,0.3)', padding: '32px', marginBottom: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '24px' }}>
        <div>
          <h3 style={{ color: '#fff', fontSize: '1.2rem', fontWeight: 700, marginBottom: '8px' }}>Your Personal Invite Link</h3>
          <p style={{ color: '#A1A1AA', fontSize: '0.9rem' }}>Share this link across your socials. You receive 10% on their first purchase.</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', background: '#050505', border: '1px solid rgba(255,255,255,0.1)', padding: '12px 16px', borderRadius: '12px', minWidth: '300px' }}>
          <LinkIcon size={16} color="#A1A1AA" />
          <span style={{ color: '#fff', fontFamily: 'monospace', fontSize: '0.9rem', flex: 1 }}>{referralLink}</span>
          <button style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff', padding: '6px 12px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Copy size={12} /> Copy
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
        <div style={{ background: '#111', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)', padding: '24px' }}>
          <div style={{ width: 40, height: 40, borderRadius: '10px', background: 'rgba(59,130,246,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
            <TrendingUp size={20} color="#3B82F6" />
          </div>
          <p style={{ color: '#A1A1AA', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', marginBottom: '4px' }}>Total Clicks</p>
          <h3 style={{ color: '#fff', fontSize: '1.8rem', fontWeight: 800 }}>{stats.clicks}</h3>
        </div>
        <div style={{ background: '#111', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)', padding: '24px' }}>
          <div style={{ width: 40, height: 40, borderRadius: '10px', background: 'rgba(255,179,0,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
            <Users size={20} color="#FFB300" />
          </div>
          <p style={{ color: '#A1A1AA', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', marginBottom: '4px' }}>Registrations</p>
          <h3 style={{ color: '#fff', fontSize: '1.8rem', fontWeight: 800 }}>{stats.signups}</h3>
        </div>
        <div style={{ background: '#111', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)', padding: '24px' }}>
          <div style={{ width: 40, height: 40, borderRadius: '10px', background: 'rgba(0,200,83,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
            <Gift size={20} color="#00C853" />
          </div>
          <p style={{ color: '#A1A1AA', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', marginBottom: '4px' }}>Purchases</p>
          <h3 style={{ color: '#fff', fontSize: '1.8rem', fontWeight: 800 }}>{stats.active}</h3>
        </div>
        <div style={{ background: '#111', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)', padding: '24px' }}>
          <div style={{ width: 40, height: 40, borderRadius: '10px', background: 'rgba(212,175,55,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
            <DollarSign size={20} color="#D4AF37" />
          </div>
          <p style={{ color: '#A1A1AA', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', marginBottom: '4px' }}>Total Earned</p>
          <h3 style={{ color: '#D4AF37', fontSize: '1.8rem', fontWeight: 800 }}>{formatCurrency(stats.earned)}</h3>
        </div>
      </div>
    </div>
  )
}
