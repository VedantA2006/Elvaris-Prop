'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Ticket, Search, Plus, Filter, Scissors, Percent, MoreVertical } from 'lucide-react'
import { formatDate } from '@/lib/utils'

import { useQuery } from '@tanstack/react-query'
import axios from 'axios'

export default function AdminCouponsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-coupons'],
    queryFn: () => axios.get('/api/admin/coupons').then(r => r.data),
  })

  const coupons = data?.coupons || []

  return (
    <div style={{ paddingBottom: '64px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 700, color: '#fff' }}>Promo Codes</h1>
          <p style={{ color: '#A1A1AA', fontSize: '0.9rem', marginTop: '4px' }}>Manage discount codes and promotional campaigns.</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button style={{ padding: '10px 20px', borderRadius: '8px', background: '#D4AF37', border: 'none', color: '#050505', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Plus size={16} /> New Coupon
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
                placeholder="Search promo codes..." 
                style={{ paddingLeft: '36px', width: '100%', background: '#050505', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '8px', padding: '10px 12px 10px 36px', outline: 'none' }} 
              />
            </div>
            <div style={{ position: 'relative' }}>
              <select style={{ appearance: 'none', background: '#050505', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '8px', padding: '10px 36px 10px 16px', fontSize: '0.875rem', outline: 'none', cursor: 'pointer' }}>
                <option value="all">All Statuses</option>
                <option value="active">Active</option>
                <option value="expired">Expired</option>
                <option value="exhausted">Exhausted</option>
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
                <th style={{ textAlign: 'left', padding: '16px 20px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Code</th>
                <th style={{ textAlign: 'left', padding: '16px 20px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Discount</th>
                <th style={{ textAlign: 'left', padding: '16px 20px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Usage</th>
                <th style={{ textAlign: 'left', padding: '16px 20px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Expiry Date</th>
                <th style={{ textAlign: 'left', padding: '16px 20px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Status</th>
                <th style={{ textAlign: 'right', padding: '16px 20px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={6} style={{ padding: '32px', textAlign: 'center', color: '#6B7280' }}>Loading coupons...</td></tr>
              ) : coupons.map((coupon: any, index: number) => (
                <motion.tr 
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}
                  key={coupon._id} 
                  style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', transition: 'background 0.2s' }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={{ padding: '16px 20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ width: 36, height: 36, borderRadius: '8px', background: 'rgba(255,255,255,0.03)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Ticket size={16} color="#A1A1AA" />
                      </div>
                      <span style={{ color: '#D4AF37', fontWeight: 700, fontFamily: 'monospace', fontSize: '1rem', letterSpacing: '1px' }}>{coupon.code}</span>
                    </div>
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      {coupon.type === 'percentage' ? <Percent size={14} color="#00C853" /> : <Scissors size={14} color="#3B82F6" />}
                      <span style={{ color: '#fff', fontWeight: 600, fontSize: '0.95rem' }}>
                        {coupon.value}{coupon.type === 'percentage' ? '%' : ' USD'}
                      </span>
                    </div>
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    <div style={{ width: '100px', height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px', overflow: 'hidden', marginBottom: '6px' }}>
                      <div style={{ height: '100%', background: '#D4AF37', width: coupon.usageLimit ? `${(coupon.usedCount / coupon.usageLimit) * 100}%` : '50%' }} />
                    </div>
                    <p style={{ color: '#A1A1AA', fontSize: '0.75rem' }}>{coupon.usedCount} / {coupon.usageLimit || '∞'} used</p>
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    {coupon.expiryDate ? (
                      <span style={{ color: '#fff', fontSize: '0.85rem' }}>{formatDate(coupon.expiryDate, 'short')}</span>
                    ) : (
                      <span style={{ color: '#6B7280', fontSize: '0.85rem', fontStyle: 'italic' }}>Never</span>
                    )}
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    <span style={{ 
                      padding: '4px 10px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase',
                      background: coupon.isActive ? 'rgba(0,200,83,0.1)' : 'rgba(255,82,82,0.1)', 
                      color: coupon.isActive ? '#00C853' : '#FF5252' 
                    }}>
                      {coupon.isActive ? 'active' : 'inactive'}
                    </span>
                  </td>
                  <td style={{ padding: '16px 20px', textAlign: 'right' }}>
                    <button style={{ background: 'none', border: 'none', color: '#6B7280', cursor: 'pointer' }}>
                      <MoreVertical size={18} />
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
