'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { CreditCard, Search, Download, Filter, CheckCircle, XCircle, Clock } from 'lucide-react'
import { formatDate, formatCurrency } from '@/lib/utils'

export default function AdminPaymentsPage() {
  const [payments] = useState([
    { id: 'PAY-8921', user: 'alex.j@email.com', amount: 499, method: 'Stripe', status: 'succeeded', date: '2026-07-16T14:30:00Z', hash: 'pi_3P...' },
    { id: 'PAY-8922', user: 'sarah.w@email.com', amount: 999, method: 'Crypto (USDT)', status: 'succeeded', date: '2026-07-16T12:15:00Z', hash: '0x8f2...' },
    { id: 'PAY-8923', user: 'mike.t@email.com', amount: 199, method: 'Stripe', status: 'failed', date: '2026-07-16T10:05:00Z', hash: 'pi_3P...' },
    { id: 'PAY-8924', user: 'john.doe@email.com', amount: 299, method: 'Crypto (BTC)', status: 'pending', date: '2026-07-16T09:45:00Z', hash: '0x1a9...' },
    { id: 'PAY-8925', user: 'emma.s@email.com', amount: 549, method: 'Stripe', status: 'succeeded', date: '2026-07-15T16:20:00Z', hash: 'pi_3P...' },
  ])

  return (
    <div style={{ paddingBottom: '64px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 700, color: '#fff' }}>Payment Gateway Logs</h1>
          <p style={{ color: '#A1A1AA', fontSize: '0.9rem', marginTop: '4px' }}>Monitor incoming transactions from Stripe and Crypto gateways.</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button style={{ padding: '10px 16px', borderRadius: '8px', background: '#111', border: '1px solid rgba(255,255,255,0.06)', color: '#fff', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <Download size={16} /> Export Logs
          </button>
        </div>
      </div>

      <div style={{ background: '#111', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.06)' }}>
        {/* Table Toolbar */}
        <div style={{ padding: '20px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}>
            <div style={{ position: 'relative', width: '300px' }}>
              <Search size={16} color="#A1A1AA" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
              <input 
                className="input-field" 
                placeholder="Search by Payment ID or Email..." 
                style={{ paddingLeft: '36px', width: '100%', background: '#050505', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '8px', padding: '10px 12px 10px 36px', outline: 'none' }} 
              />
            </div>
            <div style={{ position: 'relative' }}>
              <select style={{ appearance: 'none', background: '#050505', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '8px', padding: '10px 36px 10px 16px', fontSize: '0.875rem', outline: 'none', cursor: 'pointer' }}>
                <option value="all">All Gateways</option>
                <option value="stripe">Stripe</option>
                <option value="crypto">CryptoPay</option>
              </select>
              <Filter size={14} color="#A1A1AA" style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
            </div>
          </div>
        </div>

        {/* Data Table */}
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '800px' }}>
            <thead>
              <tr style={{ background: 'rgba(255,255,255,0.02)' }}>
                <th style={{ textAlign: 'left', padding: '16px 20px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Transaction ID</th>
                <th style={{ textAlign: 'left', padding: '16px 20px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Customer</th>
                <th style={{ textAlign: 'left', padding: '16px 20px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Method</th>
                <th style={{ textAlign: 'left', padding: '16px 20px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Amount</th>
                <th style={{ textAlign: 'left', padding: '16px 20px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Status</th>
                <th style={{ textAlign: 'right', padding: '16px 20px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment, index) => (
                <motion.tr 
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}
                  key={payment.id} 
                  style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', transition: 'background 0.2s' }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={{ padding: '16px 20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ width: 36, height: 36, borderRadius: '8px', background: 'rgba(255,255,255,0.03)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <CreditCard size={16} color="#A1A1AA" />
                      </div>
                      <div>
                        <span style={{ color: '#fff', fontWeight: 600, fontFamily: 'monospace', fontSize: '0.9rem' }}>{payment.id}</span>
                        <p style={{ color: '#6B7280', fontSize: '0.7rem', fontFamily: 'monospace', marginTop: '2px' }}>{payment.hash}</p>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    <span style={{ color: '#A1A1AA', fontSize: '0.875rem' }}>{payment.user}</span>
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    <span style={{ color: '#fff', fontSize: '0.875rem' }}>{payment.method}</span>
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    <p style={{ color: '#fff', fontWeight: 600, fontSize: '0.9rem' }}>{formatCurrency(payment.amount)}</p>
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      {payment.status === 'succeeded' ? <CheckCircle size={14} color="#00C853" /> : payment.status === 'failed' ? <XCircle size={14} color="#FF5252" /> : <Clock size={14} color="#FFB300" />}
                      <span style={{ 
                        fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase',
                        color: payment.status === 'succeeded' ? '#00C853' : payment.status === 'failed' ? '#FF5252' : '#FFB300' 
                      }}>
                        {payment.status}
                      </span>
                    </div>
                  </td>
                  <td style={{ padding: '16px 20px', textAlign: 'right', color: '#A1A1AA', fontSize: '0.85rem' }}>
                    {formatDate(payment.date, 'long')}
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
