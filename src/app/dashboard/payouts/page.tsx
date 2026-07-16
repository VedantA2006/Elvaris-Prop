'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { DollarSign, ArrowRight, Clock, CheckCircle, Wallet, Info } from 'lucide-react'
import { formatCurrency, formatDate } from '@/lib/utils'

export default function PayoutsPage() {
  const [payouts] = useState([
    { id: 'PAY-1092', amount: 4250.00, method: 'Crypto (USDT)', status: 'processing', date: '2026-07-16T10:00:00Z' },
    { id: 'PAY-0842', amount: 1500.00, method: 'Bank Transfer', status: 'completed', date: '2026-06-30T10:00:00Z' },
  ])

  return (
    <div style={{ paddingBottom: '64px' }}>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#fff', marginBottom: '8px', letterSpacing: '-0.5px' }}>Payouts Center</h1>
        <p style={{ color: '#A1A1AA', fontSize: '1rem' }}>Manage your profit splits and request withdrawals to your wallet.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Available for Payout Card */}
        <div className="lg:col-span-2" style={{ background: 'linear-gradient(135deg, #111 0%, #0a0a0a 100%)', borderRadius: '20px', border: '1px solid rgba(212,175,55,0.3)', padding: '32px', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: -50, right: -50, width: 200, height: 200, background: 'radial-gradient(circle, rgba(212,175,55,0.1) 0%, rgba(0,0,0,0) 70%)' }} />
          
          <div style={{ position: 'relative', zIndex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '24px' }}>
            <div>
              <p style={{ color: '#D4AF37', fontSize: '0.875rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>Available to Withdraw</p>
              <h2 style={{ fontSize: '3rem', fontWeight: 800, color: '#fff', letterSpacing: '-1px' }}>$4,250.00</h2>
              <p style={{ color: '#A1A1AA', fontSize: '0.85rem', marginTop: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Info size={14} /> From Account #948210 (80% Profit Split)
              </p>
            </div>
            
            <button style={{ background: '#D4AF37', border: 'none', color: '#050505', padding: '16px 32px', borderRadius: '12px', fontSize: '1rem', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 10px 25px rgba(212,175,55,0.2)' }}>
              Request Payout <ArrowRight size={18} />
            </button>
          </div>
        </div>

        {/* Payout Schedule */}
        <div style={{ background: '#111', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.05)', padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
            <div style={{ width: 40, height: 40, borderRadius: '10px', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Clock size={20} color="#A1A1AA" />
            </div>
            <div>
              <p style={{ color: '#A1A1AA', fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase' }}>Next Payout Date</p>
              <h3 style={{ color: '#fff', fontSize: '1.2rem', fontWeight: 700 }}>July 30, 2026</h3>
            </div>
          </div>
          
          <div style={{ padding: '16px', background: 'rgba(0,200,83,0.05)', borderRadius: '12px', border: '1px solid rgba(0,200,83,0.1)' }}>
            <p style={{ color: '#00C853', fontSize: '0.85rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CheckCircle size={14} /> You are eligible for bi-weekly payouts.
            </p>
          </div>
        </div>
      </div>

      {/* Payout History */}
      <div style={{ background: '#111', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.05)', overflow: 'hidden' }}>
        <div style={{ padding: '24px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#fff' }}>Payout History</h3>
        </div>
        
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '600px' }}>
            <thead>
              <tr style={{ background: 'rgba(255,255,255,0.02)' }}>
                <th style={{ textAlign: 'left', padding: '16px 24px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px' }}>Date</th>
                <th style={{ textAlign: 'left', padding: '16px 24px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px' }}>Amount</th>
                <th style={{ textAlign: 'left', padding: '16px 24px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px' }}>Method</th>
                <th style={{ textAlign: 'left', padding: '16px 24px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {payouts.map((payout, i) => (
                <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                  <td style={{ padding: '16px 24px', color: '#A1A1AA', fontSize: '0.9rem' }}>{formatDate(payout.date, 'short')}</td>
                  <td style={{ padding: '16px 24px', color: '#fff', fontSize: '1rem', fontWeight: 700 }}>{formatCurrency(payout.amount)}</td>
                  <td style={{ padding: '16px 24px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Wallet size={14} color="#A1A1AA" />
                      <span style={{ color: '#fff', fontSize: '0.9rem' }}>{payout.method}</span>
                    </div>
                  </td>
                  <td style={{ padding: '16px 24px' }}>
                    <span style={{ 
                      padding: '6px 12px', borderRadius: '8px', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px',
                      background: payout.status === 'completed' ? 'rgba(0,200,83,0.1)' : 'rgba(212,175,55,0.1)', 
                      color: payout.status === 'completed' ? '#00C853' : '#D4AF37'
                    }}>
                      {payout.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
