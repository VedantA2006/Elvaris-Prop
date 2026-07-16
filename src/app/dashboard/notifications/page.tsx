'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Bell, ShieldCheck, DollarSign, Target, Gift } from 'lucide-react'
import { formatDate } from '@/lib/utils'

export default function NotificationsPage() {
  const [notifications] = useState([
    { id: '1', title: 'KYC Approved', message: 'Your identity verification has been successful. You are now eligible for funded accounts.', type: 'security', date: '2026-07-16T15:20:00Z', read: false },
    { id: '2', title: 'Phase 1 Passed', message: 'Congratulations! You have successfully passed Phase 1 of your $100k Evaluation.', type: 'achievement', date: '2026-07-15T12:05:00Z', read: false },
    { id: '3', title: 'Payout Processed', message: 'Your payout of $4,250 has been processed and sent to your Crypto wallet.', type: 'finance', date: '2026-07-10T09:00:00Z', read: true },
    { id: '4', title: 'New Referral Sign Up', message: 'Someone just signed up using your affiliate link.', type: 'marketing', date: '2026-07-08T14:30:00Z', read: true },
  ])

  const getIcon = (type: string) => {
    switch(type) {
      case 'security': return <ShieldCheck size={20} color="#3B82F6" />
      case 'achievement': return <Target size={20} color="#00C853" />
      case 'finance': return <DollarSign size={20} color="#D4AF37" />
      case 'marketing': return <Gift size={20} color="#FF5252" />
      default: return <Bell size={20} color="#A1A1AA" />
    }
  }

  const getBg = (type: string) => {
    switch(type) {
      case 'security': return 'rgba(59,130,246,0.1)'
      case 'achievement': return 'rgba(0,200,83,0.1)'
      case 'finance': return 'rgba(212,175,55,0.1)'
      case 'marketing': return 'rgba(255,82,82,0.1)'
      default: return 'rgba(255,255,255,0.05)'
    }
  }

  return (
    <div style={{ paddingBottom: '64px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#fff', marginBottom: '8px', letterSpacing: '-0.5px' }}>Notifications</h1>
          <p style={{ color: '#A1A1AA', fontSize: '1rem' }}>Stay updated on your account progress and payouts.</p>
        </div>
        <button style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '10px 16px', borderRadius: '8px', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' }}>
          Mark All as Read
        </button>
      </div>

      <div style={{ background: '#111', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.05)', overflow: 'hidden' }}>
        {notifications.map((notif, index) => (
          <div key={notif.id} style={{ padding: '24px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', gap: '20px', alignItems: 'flex-start', background: notif.read ? 'transparent' : 'rgba(212,175,55,0.03)', transition: 'background 0.2s' }}>
            <div style={{ width: 48, height: 48, borderRadius: '12px', background: getBg(notif.type), display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              {getIcon(notif.type)}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                <h3 style={{ color: '#fff', fontSize: '1.1rem', fontWeight: 700 }}>{notif.title}</h3>
                <span style={{ color: '#6B7280', fontSize: '0.8rem' }}>{formatDate(notif.date, 'short')}</span>
              </div>
              <p style={{ color: '#A1A1AA', fontSize: '0.9rem', lineHeight: 1.5 }}>{notif.message}</p>
            </div>
            {!notif.read && (
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#D4AF37', marginTop: '19px' }} />
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
