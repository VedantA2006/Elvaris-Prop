'use client'

import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { motion } from 'framer-motion'
import { ShoppingCart, Search, Filter, Download, MoreVertical, CreditCard, TrendingUp, DollarSign } from 'lucide-react'
import { formatCurrency, formatDate } from '@/lib/utils'

export default function AdminOrdersPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-orders'],
    queryFn: () => axios.get('/api/admin/orders').then(r => r.data),
  })

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 700, color: '#fff' }}>Order Management</h1>
          <p style={{ color: '#A1A1AA', fontSize: '0.9rem', marginTop: '4px' }}>Track and manage challenge purchases and billing.</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button style={{ padding: '10px 16px', borderRadius: '8px', background: '#111', border: '1px solid rgba(255,255,255,0.06)', color: '#fff', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <Download size={16} /> Export CSV
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} style={{ background: '#111', borderRadius: '16px', padding: '24px', border: '1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '12px' }}>
            <div style={{ width: 44, height: 44, borderRadius: '12px', background: 'rgba(59,130,246,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ShoppingCart size={20} color="#3B82F6" />
            </div>
            <div>
              <p style={{ color: '#A1A1AA', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase' }}>Total Orders</p>
              <h3 style={{ color: '#fff', fontSize: '1.4rem', fontWeight: 700 }}>{data?.orders?.length || 0}</h3>
            </div>
          </div>
        </motion.div>
        
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} style={{ background: '#111', borderRadius: '16px', padding: '24px', border: '1px solid rgba(255,255,255,0.06)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '12px' }}>
            <div style={{ width: 44, height: 44, borderRadius: '12px', background: 'rgba(0,200,83,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <DollarSign size={20} color="#00C853" />
            </div>
            <div>
              <p style={{ color: '#A1A1AA', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase' }}>Revenue (Gross)</p>
              <h3 style={{ color: '#fff', fontSize: '1.4rem', fontWeight: 700 }}>{formatCurrency(data?.orders?.reduce((acc: number, curr: any) => acc + curr.finalAmount, 0) || 0)}</h3>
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
                placeholder="Search by order ID or email..." 
                style={{ paddingLeft: '36px', width: '100%', background: '#050505', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '8px', padding: '10px 12px 10px 36px', outline: 'none' }} 
              />
            </div>
            <div style={{ position: 'relative' }}>
              <select style={{ appearance: 'none', background: '#050505', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '8px', padding: '10px 36px 10px 16px', fontSize: '0.875rem', outline: 'none', cursor: 'pointer' }}>
                <option value="all">All Statuses</option>
                <option value="completed">Completed</option>
                <option value="pending">Pending</option>
                <option value="failed">Failed</option>
              </select>
              <Filter size={14} color="#A1A1AA" style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
            </div>
          </div>
        </div>

        {/* Data Table */}
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'rgba(255,255,255,0.02)' }}>
                <th style={{ textAlign: 'left', padding: '16px 20px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Order Details</th>
                <th style={{ textAlign: 'left', padding: '16px 20px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>User</th>
                <th style={{ textAlign: 'left', padding: '16px 20px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Product</th>
                <th style={{ textAlign: 'left', padding: '16px 20px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Date</th>
                <th style={{ textAlign: 'left', padding: '16px 20px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Status</th>
                <th style={{ textAlign: 'right', padding: '16px 20px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={6} style={{ padding: '32px', textAlign: 'center', color: '#6B7280' }}>Loading orders...</td></tr>
              ) : data?.orders?.map((order: any, index: number) => (
                <motion.tr 
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.02 }}
                  key={order._id} 
                  style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', transition: 'background 0.2s' }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={{ padding: '16px 20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ width: 36, height: 36, borderRadius: '8px', background: 'rgba(255,255,255,0.03)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <ShoppingCart size={16} color="#A1A1AA" />
                      </div>
                      <span style={{ color: '#D4AF37', fontWeight: 600, fontFamily: 'monospace', fontSize: '0.9rem' }}>{order.orderId}</span>
                    </div>
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    <p style={{ color: '#fff', fontSize: '0.875rem' }}>{order.userId?.firstName} {order.userId?.lastName}</p>
                    <p style={{ color: '#6B7280', fontSize: '0.75rem' }}>{order.userId?.email || '—'}</p>
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    <p style={{ color: '#fff', fontWeight: 600, fontSize: '0.875rem' }}>{formatCurrency(order.accountSize)}</p>
                    <p style={{ color: '#A1A1AA', fontSize: '0.75rem', textTransform: 'uppercase' }}>{order.challengeType}</p>
                  </td>
                  <td style={{ padding: '16px 20px', color: '#A1A1AA', fontSize: '0.85rem' }}>
                    {formatDate(order.createdAt, 'short')}
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    <span style={{ 
                      padding: '4px 10px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase',
                      background: order.status === 'completed' || order.status === 'paid' ? 'rgba(0,200,83,0.1)' 
                                : order.status === 'failed' ? 'rgba(255,82,82,0.1)' 
                                : 'rgba(255,179,0,0.1)', 
                      color: order.status === 'completed' || order.status === 'paid' ? '#00C853' 
                                : order.status === 'failed' ? '#FF5252' 
                                : '#FFB300' 
                    }}>
                      {order.status}
                    </span>
                  </td>
                  <td style={{ padding: '16px 20px', textAlign: 'right', color: '#fff', fontWeight: 700, fontSize: '1rem' }}>
                    {formatCurrency(order.finalAmount)}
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
