'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { Target, Server, ChevronRight, Copy, Shield, CheckCircle2 } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { toast } from '@/components/ui/toaster'

export default function MyChallengesPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard-accounts'],
    queryFn: () => axios.get('/api/dashboard/accounts').then(r => r.data),
  })

  // Filter only active/failed challenges (not funded)
  const challenges = data?.accounts?.filter((a: any) => a.status !== 'funded') || []

  return (
    <div style={{ paddingBottom: '64px' }}>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#fff', marginBottom: '8px', letterSpacing: '-0.5px' }}>My Challenges</h1>
        <p style={{ color: '#A1A1AA', fontSize: '1rem' }}>Manage your active evaluations and view credentials.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {isLoading ? (
          <div style={{ color: '#6B7280', padding: '32px', textAlign: 'center' }}>Loading your challenges...</div>
        ) : challenges.map((challenge: any, index: number) => (
          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }}
            key={challenge._id} 
            style={{ 
              background: '#111', borderRadius: '20px', border: challenge.status === 'active' ? '1px solid rgba(212,175,55,0.3)' : '1px solid rgba(255,255,255,0.05)', 
              overflow: 'hidden', position: 'relative'
            }}
          >
            {challenge.status === 'active' && (
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '4px', background: 'linear-gradient(90deg, #D4AF37, #E6C66A)' }} />
            )}
            
            <div style={{ padding: '24px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <p style={{ color: '#A1A1AA', fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px' }}>Account #{challenge.accountNumber}</p>
                <h3 style={{ color: '#fff', fontSize: '1.4rem', fontWeight: 800 }}>{formatCurrency(challenge.accountSize)} {challenge.challenge?.name}</h3>
              </div>
              <span style={{ 
                padding: '6px 12px', borderRadius: '8px', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px',
                background: challenge.status === 'active' ? 'rgba(0,200,83,0.1)' : 'rgba(255,82,82,0.1)', 
                color: challenge.status === 'active' ? '#00C853' : '#FF5252', border: challenge.status === 'active' ? '1px solid rgba(0,200,83,0.2)' : '1px solid rgba(255,82,82,0.2)'
              }}>
                {challenge.status}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-0">
              <div style={{ padding: '20px 24px', borderRight: '1px solid rgba(255,255,255,0.05)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <p style={{ color: '#A1A1AA', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', marginBottom: '8px' }}>Balance</p>
                <h3 style={{ color: '#fff', fontSize: '1.25rem', fontWeight: 700 }}>{formatCurrency(challenge.metrics?.balance || 0)}</h3>
              </div>
              <div style={{ padding: '20px 24px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <p style={{ color: '#A1A1AA', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', marginBottom: '8px' }}>Equity</p>
                <h3 style={{ color: (challenge.metrics?.equity || 0) > (challenge.metrics?.balance || 0) ? '#00C853' : (challenge.metrics?.equity || 0) < (challenge.metrics?.balance || 0) ? '#FF5252' : '#fff', fontSize: '1.25rem', fontWeight: 700 }}>{formatCurrency(challenge.metrics?.equity || 0)}</h3>
              </div>
            </div>

            <div style={{ padding: '24px', background: 'rgba(0,0,0,0.2)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
               <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Target size={16} color="#A1A1AA" />
                    <span style={{ color: '#A1A1AA', fontSize: '0.875rem' }}>Profit Target: <span style={{ color: '#fff', fontWeight: 600 }}>{formatCurrency(challenge.metrics?.profitTarget || 0)}</span></span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Shield size={16} color="#A1A1AA" />
                    <span style={{ color: '#A1A1AA', fontSize: '0.875rem' }}>Max Drawdown: <span style={{ color: '#fff', fontWeight: 600 }}>{formatCurrency(challenge.metrics?.maxDrawdownLimit || 0)}</span></span>
                  </div>
               </div>
               
               <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#1a1a1a', padding: '12px 16px', borderRadius: '12px' }}>
                 <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                   <Server size={18} color="#D4AF37" />
                   <div>
                     <p style={{ color: '#fff', fontSize: '0.85rem', fontWeight: 600 }}>{challenge.platform}</p>
                     <p style={{ color: '#A1A1AA', fontSize: '0.75rem' }}>{challenge.server}</p>
                   </div>
                 </div>
                 <button 
                   onClick={() => {
                     navigator.clipboard.writeText(`Account: ${challenge.accountNumber}\nPassword: ${challenge.password || 'Hidden'}\nServer: ${challenge.server}`);
                     toast({ title: 'Copied to clipboard', description: 'Your trading credentials have been copied.', variant: 'success' });
                   }}
                   style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '6px 12px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }} 
                   onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'} 
                   onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                 >
                   <Copy size={12} /> Credentials
                 </button>
               </div>
            </div>

            <div style={{ padding: '16px 24px', display: 'flex', justifyContent: 'flex-end' }}>
              {(challenge.status === 'active' || challenge.status === 'assigned') ? (
                <Link href={`/dashboard/challenges/${challenge._id}`} style={{ textDecoration: 'none' }}>
                  <button style={{ background: '#D4AF37', border: 'none', color: '#050505', padding: '10px 20px', borderRadius: '8px', fontSize: '0.875rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    Open Dashboard <ChevronRight size={16} />
                  </button>
                </Link>
              ) : (
                <button disabled style={{ background: '#222', border: 'none', color: '#6B7280', padding: '10px 20px', borderRadius: '8px', fontSize: '0.875rem', fontWeight: 700, cursor: 'not-allowed', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  Open Dashboard <ChevronRight size={16} />
                </button>
              )}
            </div>
          </motion.div>
        ))}

        {/* Empty State / Purchase Card */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          style={{ 
            background: 'rgba(212,175,55,0.03)', borderRadius: '20px', border: '1px dashed rgba(212,175,55,0.3)', 
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '48px',
            textAlign: 'center'
          }}
        >
          <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(212,175,55,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '24px' }}>
            <Target size={32} color="#D4AF37" />
          </div>
          <h3 style={{ color: '#fff', fontSize: '1.4rem', fontWeight: 800, marginBottom: '8px' }}>Start a New Challenge</h3>
          <p style={{ color: '#A1A1AA', fontSize: '0.9rem', marginBottom: '24px', maxWidth: '300px' }}>Ready to prove your skills and get funded up to $400,000?</p>
          <button style={{ background: 'transparent', border: '1px solid #D4AF37', color: '#D4AF37', padding: '12px 24px', borderRadius: '8px', fontSize: '0.9rem', fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s' }} onMouseEnter={e => {e.currentTarget.style.background = '#D4AF37'; e.currentTarget.style.color = '#050505'}} onMouseLeave={e => {e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#D4AF37'}}>
            Explore Challenges
          </button>
        </motion.div>
      </div>
    </div>
  )
}
