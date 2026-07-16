'use client'

import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { motion } from 'framer-motion'
import { Briefcase, Search, Filter, Download, MoreVertical, CheckCircle2, Clock, Plus, BarChart3, TrendingUp } from 'lucide-react'
import { formatCurrency, formatDate } from '@/lib/utils'

export default function AdminAccountsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-accounts'],
    queryFn: () => axios.get('/api/admin/accounts').then(r => r.data),
  })

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 700, color: '#fff' }}>Inventory Management</h1>
          <p style={{ color: '#A1A1AA', fontSize: '0.9rem', marginTop: '4px' }}>Manage trading account inventory and assignment levels.</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button style={{ padding: '10px 16px', borderRadius: '8px', background: '#111', border: '1px solid rgba(255,255,255,0.06)', color: '#fff', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <Download size={16} /> Export CSV
          </button>
          <button style={{ padding: '10px 20px', borderRadius: '8px', background: '#D4AF37', border: 'none', color: '#050505', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Plus size={16} /> Bulk Import
          </button>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} style={{ background: '#111', borderRadius: '16px', padding: '24px', border: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ width: 56, height: 56, borderRadius: '12px', background: 'rgba(212,175,55,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Briefcase size={24} color="#D4AF37" />
          </div>
          <div>
            <p style={{ color: '#A1A1AA', fontSize: '0.875rem', fontWeight: 500, marginBottom: '4px' }}>Total Inventory</p>
            <h3 style={{ color: '#fff', fontSize: '1.8rem', fontWeight: 700 }}>{data?.total || 0}</h3>
          </div>
        </motion.div>
        
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} style={{ background: '#111', borderRadius: '16px', padding: '24px', border: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ width: 56, height: 56, borderRadius: '12px', background: 'rgba(0,200,83,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <CheckCircle2 size={24} color="#00C853" />
          </div>
          <div>
            <p style={{ color: '#A1A1AA', fontSize: '0.875rem', fontWeight: 500, marginBottom: '4px' }}>Active Assigned</p>
            <h3 style={{ color: '#fff', fontSize: '1.8rem', fontWeight: 700 }}>{data?.accounts?.filter((a: any) => a.status === 'assigned' || a.status === 'passed').length || 0}</h3>
          </div>
        </motion.div>
        
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} style={{ background: '#111', borderRadius: '16px', padding: '24px', border: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ width: 56, height: 56, borderRadius: '12px', background: 'rgba(59,130,246,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Clock size={24} color="#3B82F6" />
          </div>
          <div>
            <p style={{ color: '#A1A1AA', fontSize: '0.875rem', fontWeight: 500, marginBottom: '4px' }}>Available Unassigned</p>
            <h3 style={{ color: '#fff', fontSize: '1.8rem', fontWeight: 700 }}>{data?.accounts?.filter((a: any) => a.status === 'available').length || 0}</h3>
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
                placeholder="Search by account number or platform..." 
                style={{ paddingLeft: '36px', width: '100%', background: '#050505', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '8px', padding: '10px 12px 10px 36px', outline: 'none' }} 
              />
            </div>
            <div style={{ position: 'relative' }}>
              <select style={{ appearance: 'none', background: '#050505', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '8px', padding: '10px 36px 10px 16px', fontSize: '0.875rem', outline: 'none', cursor: 'pointer' }}>
                <option value="all">All Statuses</option>
                <option value="available">Available</option>
                <option value="assigned">Assigned</option>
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
                <th style={{ textAlign: 'left', padding: '16px 20px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Account ID</th>
                <th style={{ textAlign: 'left', padding: '16px 20px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Platform</th>
                <th style={{ textAlign: 'left', padding: '16px 20px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Size & Type</th>
                <th style={{ textAlign: 'left', padding: '16px 20px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Trader</th>
                <th style={{ textAlign: 'left', padding: '16px 20px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Status</th>
                <th style={{ textAlign: 'right', padding: '16px 20px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={6} style={{ padding: '32px', textAlign: 'center', color: '#6B7280' }}>Loading inventory...</td></tr>
              ) : data?.accounts?.map((acc: any, index: number) => (
                <motion.tr 
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.02 }}
                  key={acc._id} 
                  style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', transition: 'background 0.2s' }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={{ padding: '16px 20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ color: '#D4AF37', fontWeight: 600, fontFamily: 'monospace', fontSize: '0.95rem' }}>{acc.accountNumber}</span>
                    </div>
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    <span style={{ color: '#fff', fontSize: '0.875rem' }}>{acc.platform}</span>
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    <p style={{ color: '#fff', fontWeight: 600, fontSize: '0.875rem' }}>{formatCurrency(acc.accountSize)}</p>
                    <p style={{ color: '#A1A1AA', fontSize: '0.75rem', textTransform: 'uppercase' }}>{acc.challengeType}</p>
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    {acc.assignedTo ? (
                      <div>
                        <p style={{ color: '#fff', fontSize: '0.875rem' }}>{acc.assignedTo.email}</p>
                        <p style={{ color: '#6B7280', fontSize: '0.75rem' }}>Assigned {formatDate(acc.assignedAt, 'short')}</p>
                      </div>
                    ) : (
                      <span style={{ color: '#6B7280', fontSize: '0.875rem', fontStyle: 'italic' }}>Unassigned</span>
                    )}
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    <span style={{ 
                      padding: '4px 10px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase',
                      background: acc.status === 'assigned' || acc.status === 'passed' ? 'rgba(0,200,83,0.1)' 
                                : acc.status === 'available' ? 'rgba(59,130,246,0.1)' 
                                : 'rgba(255,82,82,0.1)', 
                      color: acc.status === 'assigned' || acc.status === 'passed' ? '#00C853' 
                                : acc.status === 'available' ? '#3B82F6' 
                                : '#FF5252' 
                    }}>
                      {acc.status}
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
