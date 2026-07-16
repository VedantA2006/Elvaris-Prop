'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { AlertTriangle, Search, Filter, Eye, Activity, ShieldAlert, ArrowDown } from 'lucide-react'
import { formatDate, formatCurrency } from '@/lib/utils'

export default function AdminViolationsPage() {
  const [violations] = useState([
    { id: '1', account: '942104', user: 'alex.j@email.com', type: 'Daily Drawdown', limit: 5000, hit: 5240, date: '2026-07-16T15:20:00Z', status: 'breached' },
    { id: '2', account: '441920', user: 'sarah.w@email.com', type: 'Max Drawdown', limit: 10000, hit: 10500, date: '2026-07-16T12:05:00Z', status: 'breached' },
    { id: '3', account: '882193', user: 'mike.t@email.com', type: 'Inactivity', limit: 30, hit: 31, date: '2026-07-15T09:00:00Z', status: 'breached' },
    { id: '4', account: '119432', user: 'emma.s@email.com', type: 'Daily Drawdown', limit: 2500, hit: 2450, date: '2026-07-15T14:30:00Z', status: 'warning' },
  ])

  return (
    <div style={{ paddingBottom: '64px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 700, color: '#fff' }}>Compliance & Violations</h1>
          <p style={{ color: '#A1A1AA', fontSize: '0.9rem', marginTop: '4px' }}>Automated breach logs for Drawdown limits and Trading rules.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} style={{ background: '#111', borderRadius: '16px', padding: '24px', border: '1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '12px' }}>
            <div style={{ width: 44, height: 44, borderRadius: '12px', background: 'rgba(255,82,82,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ShieldAlert size={20} color="#FF5252" />
            </div>
            <div>
              <p style={{ color: '#A1A1AA', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase' }}>Breaches Today</p>
              <h3 style={{ color: '#fff', fontSize: '1.4rem', fontWeight: 700 }}>24 Accounts</h3>
            </div>
          </div>
        </motion.div>
        
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} style={{ background: '#111', borderRadius: '16px', padding: '24px', border: '1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '12px' }}>
            <div style={{ width: 44, height: 44, borderRadius: '12px', background: 'rgba(255,179,0,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ArrowDown size={20} color="#FFB300" />
            </div>
            <div>
              <p style={{ color: '#A1A1AA', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase' }}>Most Common Reason</p>
              <h3 style={{ color: '#fff', fontSize: '1.4rem', fontWeight: 700 }}>Daily Drawdown</h3>
            </div>
          </div>
        </motion.div>
      </div>

      <div style={{ background: '#111', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.06)' }}>
        {/* Table Toolbar */}
        <div style={{ padding: '20px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}>
            <div style={{ position: 'relative', width: '300px' }}>
              <Search size={16} color="#A1A1AA" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
              <input 
                className="input-field" 
                placeholder="Search by account ID..." 
                style={{ paddingLeft: '36px', width: '100%', background: '#050505', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '8px', padding: '10px 12px 10px 36px', outline: 'none' }} 
              />
            </div>
            <div style={{ position: 'relative' }}>
              <select style={{ appearance: 'none', background: '#050505', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '8px', padding: '10px 36px 10px 16px', fontSize: '0.875rem', outline: 'none', cursor: 'pointer' }}>
                <option value="all">All Types</option>
                <option value="daily">Daily Drawdown</option>
                <option value="max">Max Drawdown</option>
                <option value="inactivity">Inactivity</option>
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
                <th style={{ textAlign: 'left', padding: '16px 20px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Account</th>
                <th style={{ textAlign: 'left', padding: '16px 20px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Violation Type</th>
                <th style={{ textAlign: 'left', padding: '16px 20px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Limit vs Hit</th>
                <th style={{ textAlign: 'left', padding: '16px 20px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Time Detected</th>
                <th style={{ textAlign: 'left', padding: '16px 20px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Status</th>
                <th style={{ textAlign: 'right', padding: '16px 20px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Proof</th>
              </tr>
            </thead>
            <tbody>
              {violations.map((violation, index) => (
                <motion.tr 
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}
                  key={violation.id} 
                  style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', transition: 'background 0.2s' }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={{ padding: '16px 20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ width: 36, height: 36, borderRadius: '8px', background: 'rgba(255,255,255,0.03)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Activity size={16} color="#A1A1AA" />
                      </div>
                      <div>
                        <span style={{ color: '#fff', fontWeight: 600, fontFamily: 'monospace', fontSize: '0.9rem' }}>{violation.account}</span>
                        <p style={{ color: '#6B7280', fontSize: '0.7rem', marginTop: '2px' }}>{violation.user}</p>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    <span style={{ color: '#fff', fontSize: '0.875rem', fontWeight: 500 }}>{violation.type}</span>
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    <p style={{ color: '#FF5252', fontWeight: 600, fontSize: '0.9rem' }}>{violation.type === 'Inactivity' ? `${violation.hit} days` : formatCurrency(violation.hit)}</p>
                    <p style={{ color: '#A1A1AA', fontSize: '0.75rem' }}>Limit: {violation.type === 'Inactivity' ? `${violation.limit} days` : formatCurrency(violation.limit)}</p>
                  </td>
                  <td style={{ padding: '16px 20px', color: '#A1A1AA', fontSize: '0.85rem' }}>
                    {formatDate(violation.date, 'long')}
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    <span style={{ 
                      padding: '4px 10px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase',
                      background: violation.status === 'breached' ? 'rgba(255,82,82,0.1)' : 'rgba(255,179,0,0.1)', 
                      color: violation.status === 'breached' ? '#FF5252' : '#FFB300' 
                    }}>
                      {violation.status}
                    </span>
                  </td>
                  <td style={{ padding: '16px 20px', textAlign: 'right' }}>
                    <button style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', color: '#A1A1AA', padding: '6px 12px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }} onMouseEnter={e => e.currentTarget.style.color = '#fff'} onMouseLeave={e => e.currentTarget.style.color = '#A1A1AA'}>
                      <Eye size={14} /> Review
                    </button>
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
