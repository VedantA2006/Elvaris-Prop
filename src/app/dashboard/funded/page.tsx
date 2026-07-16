'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Award, Clock, DollarSign, ArrowRight, ShieldCheck, Download } from 'lucide-react'
import { formatCurrency, formatDate } from '@/lib/utils'

import { useQuery } from '@tanstack/react-query'
import axios from 'axios'

export default function FundedAccountsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard-accounts'],
    queryFn: () => axios.get('/api/dashboard/accounts').then(r => r.data),
  })

  // Filter only funded challenges
  const fundedAccounts = data?.accounts?.filter((a: any) => a.status === 'funded') || []

  return (
    <div style={{ paddingBottom: '64px' }}>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#fff', marginBottom: '8px', letterSpacing: '-0.5px' }}>Funded Accounts</h1>
        <p style={{ color: '#A1A1AA', fontSize: '1rem' }}>Manage your live prop firm capital and payout eligibility.</p>
      </div>

      {isLoading ? (
        <div style={{ color: '#6B7280', padding: '32px', textAlign: 'center' }}>Loading your funded accounts...</div>
      ) : fundedAccounts.length > 0 ? (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Main Funded Card */}
          <div className="xl:col-span-2" style={{ background: '#111', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.05)', overflow: 'hidden' }}>
            <div style={{ padding: '32px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', background: 'radial-gradient(ellipse at top right, rgba(0,200,83,0.05), transparent 50%)' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                  <div style={{ background: 'rgba(0,200,83,0.1)', border: '1px solid rgba(0,200,83,0.2)', padding: '4px 10px', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <ShieldCheck size={14} color="#00C853" />
                    <span style={{ color: '#00C853', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px' }}>Fully Funded</span>
                  </div>
                  <span style={{ color: '#6B7280', fontSize: '0.85rem', fontFamily: 'monospace' }}>#{fundedAccounts[0].accountNumber}</span>
                </div>
                <h2 style={{ fontSize: '2.5rem', fontWeight: 800, color: '#fff', letterSpacing: '-1px' }}>{formatCurrency(fundedAccounts[0].accountSize)} <span style={{ color: '#A1A1AA', fontSize: '1.5rem', fontWeight: 600 }}>Capital</span></h2>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={{ color: '#A1A1AA', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', marginBottom: '4px' }}>Current Profit</p>
                <h3 style={{ color: '#00C853', fontSize: '2rem', fontWeight: 700 }}>+{formatCurrency(Math.max(0, (fundedAccounts[0].metrics?.balance || 0) - fundedAccounts[0].accountSize))}</h3>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-0 bg-[#0a0a0a]">
              <div style={{ padding: '24px', borderRight: '1px solid rgba(255,255,255,0.05)' }}>
                <p style={{ color: '#A1A1AA', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Award size={14} /> Profit Split
                </p>
                <h3 style={{ color: '#fff', fontSize: '1.5rem', fontWeight: 700 }}>{fundedAccounts[0].challenge?.profitSplit || 80}% / {100 - (fundedAccounts[0].challenge?.profitSplit || 80)}%</h3>
              </div>
              <div style={{ padding: '24px', borderRight: '1px solid rgba(255,255,255,0.05)' }}>
                <p style={{ color: '#A1A1AA', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Clock size={14} /> Next Payout
                </p>
                <h3 style={{ color: '#fff', fontSize: '1.25rem', fontWeight: 700 }}>Available Now</h3>
              </div>
              <div style={{ padding: '24px' }}>
                <p style={{ color: '#A1A1AA', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', marginBottom: '8px' }}>Your Share</p>
                <h3 style={{ color: '#D4AF37', fontSize: '1.5rem', fontWeight: 700 }}>{formatCurrency(Math.max(0, (fundedAccounts[0].metrics?.balance || 0) - fundedAccounts[0].accountSize) * ((fundedAccounts[0].challenge?.profitSplit || 80) / 100))}</h3>
              </div>
            </div>

            <div style={{ padding: '24px', display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
              <button style={{ background: '#00C853', border: 'none', color: '#050505', padding: '12px 24px', borderRadius: '8px', fontSize: '0.9rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 4px 14px rgba(0,200,83,0.3)' }}>
                Request Payout <ArrowRight size={16} />
              </button>
            </div>
          </div>

          {/* Account Health & Certs */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div style={{ background: '#111', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.05)', padding: '24px' }}>
              <h3 style={{ color: '#fff', fontSize: '1.1rem', fontWeight: 700, marginBottom: '24px' }}>Account Health</h3>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', width: '150px', height: '150px', margin: '0 auto', marginBottom: '24px' }}>
                <svg width="150" height="150" viewBox="0 0 150 150">
                  <circle cx="75" cy="75" r="65" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="12" />
                  <circle cx="75" cy="75" r="65" fill="none" stroke="#00C853" strokeWidth="12" strokeDasharray="408" strokeDashoffset={408 - (408 * 95) / 100} strokeLinecap="round" style={{ transform: 'rotate(-90deg)', transformOrigin: '50% 50%', transition: 'stroke-dashoffset 1s ease-in-out' }} />
                </svg>
                <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center' }}>
                  <h2 style={{ color: '#fff', fontSize: '2rem', fontWeight: 800 }}>95</h2>
                  <p style={{ color: '#A1A1AA', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase' }}>Excellent</p>
                </div>
              </div>
              <p style={{ color: '#A1A1AA', fontSize: '0.85rem', textAlign: 'center', lineHeight: 1.5 }}>You are trading consistently with low drawdown risk. Keep up the disciplined execution.</p>
            </div>
            
            <div style={{ background: 'linear-gradient(135deg, rgba(212,175,55,0.1) 0%, rgba(212,175,55,0.02) 100%)', borderRadius: '20px', border: '1px solid rgba(212,175,55,0.2)', padding: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                <Award size={24} color="#D4AF37" />
                <h3 style={{ color: '#D4AF37', fontSize: '1.1rem', fontWeight: 700 }}>Funded Certificate</h3>
              </div>
              <p style={{ color: '#A1A1AA', fontSize: '0.85rem', marginBottom: '20px' }}>You earned your official Elvaris Funded Certificate. Share it with your community!</p>
              <button style={{ width: '100%', background: '#111', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '10px', borderRadius: '8px', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                <Download size={16} /> Download Certificate
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div style={{ background: '#111', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.05)', padding: '64px', textAlign: 'center' }}>
          <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'rgba(212,175,55,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
            <Award size={40} color="#D4AF37" />
          </div>
          <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#fff', marginBottom: '12px' }}>Not Funded Yet</h2>
          <p style={{ color: '#A1A1AA', fontSize: '1rem', marginBottom: '32px', maxWidth: '400px', margin: '0 auto 32px' }}>Pass our Phase 1 and Phase 2 evaluations to receive a funded account up to $400,000.</p>
          <button style={{ background: '#D4AF37', border: 'none', color: '#050505', padding: '12px 24px', borderRadius: '8px', fontSize: '0.9rem', fontWeight: 700, cursor: 'pointer' }}>
            Buy a Challenge
          </button>
        </div>
      )}
    </div>
  )
}
