'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { Users, Search, Filter, Download, MoreVertical, Shield, Clock } from 'lucide-react'
import { formatDate } from '@/lib/utils'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'

export default function AdminUsersPage() {
  const router = useRouter()
  const [searchTerm, setSearchTerm] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', searchTerm, roleFilter],
    queryFn: () => axios.get(`/api/admin/users?search=${searchTerm}&role=${roleFilter === 'all' ? '' : roleFilter}`).then(r => r.data),
  })

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 700, color: '#fff' }}>User Management</h1>
          <p style={{ color: '#A1A1AA', fontSize: '0.9rem', marginTop: '4px' }}>Enterprise directory of all registered platform users.</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button style={{ padding: '10px 16px', borderRadius: '8px', background: '#111', border: '1px solid rgba(255,255,255,0.06)', color: '#fff', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <Download size={16} /> Export CSV
          </button>
          <button style={{ padding: '10px 20px', borderRadius: '8px', background: '#D4AF37', border: 'none', color: '#050505', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
            + Add User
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
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="input-field" 
                placeholder="Search by name or email..." 
                style={{ paddingLeft: '36px', width: '100%', background: '#050505', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '8px', padding: '10px 12px 10px 36px', outline: 'none' }} 
              />
            </div>
            <div style={{ position: 'relative' }}>
              <select 
                value={roleFilter}
                onChange={e => setRoleFilter(e.target.value)}
                style={{ appearance: 'none', background: '#050505', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '8px', padding: '10px 36px 10px 16px', fontSize: '0.875rem', outline: 'none', cursor: 'pointer' }}
              >
                <option value="all">All Roles</option>
                <option value="user">Trader</option>
                <option value="admin">Admin</option>
              </select>
              <Filter size={14} color="#A1A1AA" style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
            </div>
          </div>
          <div style={{ color: '#A1A1AA', fontSize: '0.875rem' }}>
            Showing <strong style={{ color: '#fff' }}>{data?.users?.length || 0}</strong> of {data?.total || 0} users
          </div>
        </div>

        {/* Data Table */}
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'rgba(255,255,255,0.02)' }}>
                <th style={{ textAlign: 'left', padding: '16px 20px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>User Details</th>
                <th style={{ textAlign: 'left', padding: '16px 20px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Role</th>
                <th style={{ textAlign: 'left', padding: '16px 20px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Status</th>
                <th style={{ textAlign: 'left', padding: '16px 20px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>KYC</th>
                <th style={{ textAlign: 'left', padding: '16px 20px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Joined Date</th>
                <th style={{ textAlign: 'right', padding: '16px 20px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={6} style={{ padding: '32px', textAlign: 'center', color: '#6B7280' }}>Loading users...</td></tr>
              ) : data?.users?.map((user: any, index: number) => (
                <motion.tr 
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.02 }}
                  key={user._id} 
                  onClick={() => router.push(`/admin/users/${user._id}`)}
                  style={{ cursor: 'pointer', borderBottom: '1px solid rgba(255,255,255,0.03)', transition: 'background 0.2s' }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={{ padding: '16px 20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg, #222, #111)', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.875rem', fontWeight: 600, color: '#fff' }}>
                        {user.firstName[0]}{user.lastName[0]}
                      </div>
                      <div>
                        <p style={{ color: '#fff', fontWeight: 600, fontSize: '0.9rem' }}>{user.firstName} {user.lastName}</p>
                        <p style={{ color: '#A1A1AA', fontSize: '0.8rem' }}>{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    <span style={{ 
                      padding: '4px 10px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 600,
                      background: user.role === 'admin' ? 'rgba(212,175,55,0.1)' : 'rgba(107,114,128,0.1)', 
                      color: user.role === 'admin' ? '#D4AF37' : '#A1A1AA' 
                    }}>
                      {user.role.toUpperCase()}
                    </span>
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    <span style={{ 
                      display: 'inline-flex', alignItems: 'center', gap: '6px',
                      padding: '4px 10px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 600,
                      background: user.isActive ? 'rgba(0,200,83,0.1)' : 'rgba(255,82,82,0.1)', 
                      color: user.isActive ? '#00C853' : '#FF5252' 
                    }}>
                      <div style={{ width: 6, height: 6, borderRadius: '50%', background: user.isActive ? '#00C853' : '#FF5252' }} />
                      {user.isActive ? 'ACTIVE' : 'LOCKED'}
                    </span>
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: user.kycStatus === 'approved' ? '#00C853' : user.kycStatus === 'rejected' ? '#FF5252' : '#FFB300', fontSize: '0.85rem' }}>
                      {user.kycStatus === 'approved' ? <Shield size={14} /> : <Clock size={14} />}
                      <span style={{ textTransform: 'uppercase', fontWeight: 600, fontSize: '0.75rem' }}>{user.kycStatus.replace('_', ' ')}</span>
                    </div>
                  </td>
                  <td style={{ padding: '16px 20px', color: '#A1A1AA', fontSize: '0.85rem' }}>
                    {formatDate(user.createdAt, 'short')}
                  </td>
                  <td style={{ padding: '16px 20px', textAlign: 'right' }}>
                    <button style={{ background: 'none', border: 'none', color: '#6B7280', cursor: 'pointer' }} onClick={(e) => e.stopPropagation()}>
                      <MoreVertical size={18} />
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination placeholder */}
        <div style={{ padding: '16px 20px', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
          <button style={{ padding: '6px 12px', background: '#050505', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', color: '#A1A1AA', fontSize: '0.8rem', cursor: 'not-allowed' }}>Previous</button>
          <button style={{ padding: '6px 12px', background: '#222', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', color: '#fff', fontSize: '0.8rem', cursor: 'pointer' }}>1</button>
          <button style={{ padding: '6px 12px', background: '#050505', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '6px', color: '#A1A1AA', fontSize: '0.8rem', cursor: 'pointer' }}>Next</button>
        </div>
      </div>
    </div>
  )
}
