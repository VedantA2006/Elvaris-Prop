'use client'

import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { useParams, useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { 
  ArrowLeft, User, Mail, Shield, Wallet, ShoppingCart, 
  DollarSign, MapPin, Phone, MoreHorizontal, Edit3, Lock, Ban, CheckCircle
} from 'lucide-react'
import { formatDate, formatCurrency } from '@/lib/utils'

export default function AdminUserDetailsPage() {
  const { id } = useParams()
  const router = useRouter()

  const { data, isLoading } = useQuery({
    queryKey: ['admin-user', id],
    queryFn: () => axios.get(`/api/admin/users/${id}`).then(r => r.data),
  })

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="skeleton col-span-1" style={{ height: '500px', borderRadius: '16px' }} />
        <div className="col-span-2 flex flex-col gap-6">
          <div className="skeleton" style={{ height: '200px', borderRadius: '16px' }} />
          <div className="skeleton" style={{ height: '300px', borderRadius: '16px' }} />
        </div>
      </div>
    )
  }

  if (!data?.user) return <div style={{ color: '#FF5252', padding: '40px', textAlign: 'center', background: '#111', borderRadius: '16px' }}>User not found</div>

  const { user, accounts, orders, payouts, kyc } = data

  return (
    <div style={{ paddingBottom: '64px' }}>
      
      {/* Header & Breadcrumbs */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <button 
          onClick={() => router.push('/admin/users')}
          style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'none', border: 'none', color: '#A1A1AA', cursor: 'pointer', fontSize: '0.875rem', padding: '4px 0' }}
          onMouseEnter={(e) => e.currentTarget.style.color = '#fff'}
          onMouseLeave={(e) => e.currentTarget.style.color = '#A1A1AA'}
        >
          <ArrowLeft size={16} /> Back to Directory
        </button>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button style={{ padding: '8px 12px', background: '#111', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '8px', color: '#fff', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <Edit3 size={16} color="#A1A1AA" /> Edit
          </button>
          <button style={{ padding: '8px 12px', background: '#111', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '8px', color: '#FF5252', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <Ban size={16} /> Suspend
          </button>
          <button style={{ padding: '8px', background: '#111', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '8px', color: '#A1A1AA', cursor: 'pointer' }}>
            <MoreHorizontal size={16} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Identity & Contact */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ background: '#111', borderRadius: '16px', padding: '24px', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', marginBottom: '24px' }}>
              <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'linear-gradient(135deg, #222, #111)', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem', fontWeight: 600, color: '#fff', marginBottom: '16px', boxShadow: '0 8px 32px rgba(0,0,0,0.4)' }}>
                {user.firstName[0]}{user.lastName[0]}
              </div>
              <h1 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#fff', marginBottom: '4px' }}>{user.firstName} {user.lastName}</h1>
              <p style={{ color: '#A1A1AA', fontSize: '0.9rem', marginBottom: '12px' }}>{user.email}</p>
              
              <div style={{ display: 'flex', gap: '8px' }}>
                <span style={{ padding: '4px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 600, background: user.role === 'admin' ? 'rgba(212,175,55,0.1)' : 'rgba(107,114,128,0.1)', color: user.role === 'admin' ? '#D4AF37' : '#A1A1AA' }}>
                  {user.role.toUpperCase()}
                </span>
                <span style={{ padding: '4px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 600, background: user.isActive ? 'rgba(0,200,83,0.1)' : 'rgba(255,82,82,0.1)', color: user.isActive ? '#00C853' : '#FF5252' }}>
                  {user.isActive ? 'ACTIVE' : 'LOCKED'}
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Mail size={16} color="#6B7280" />
                <span style={{ color: '#fff', fontSize: '0.875rem' }}>{user.email}</span>
                {user.isEmailVerified && <CheckCircle size={14} color="#00C853" style={{ marginLeft: 'auto' }} />}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Phone size={16} color="#6B7280" />
                <span style={{ color: '#fff', fontSize: '0.875rem' }}>{user.phone || 'Not provided'}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <MapPin size={16} color="#6B7280" />
                <span style={{ color: '#fff', fontSize: '0.875rem' }}>{user.country || 'Unknown'}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Shield size={16} color="#6B7280" />
                <span style={{ color: user.kycStatus === 'approved' ? '#00C853' : '#FFB300', fontSize: '0.875rem', fontWeight: 600, textTransform: 'uppercase' }}>
                  KYC {user.kycStatus}
                </span>
              </div>
            </div>
          </motion.div>

          {/* Metrics */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} style={{ background: '#111', borderRadius: '16px', padding: '24px', border: '1px solid rgba(255,255,255,0.06)' }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 600, color: '#fff', marginBottom: '20px' }}>Account Metrics</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <p style={{ color: '#A1A1AA', fontSize: '0.75rem', textTransform: 'uppercase', marginBottom: '4px' }}>Total Spent</p>
                <p style={{ color: '#fff', fontSize: '1.2rem', fontWeight: 700 }}>{formatCurrency(orders.reduce((acc: number, curr: any) => acc + curr.finalAmount, 0))}</p>
              </div>
              <div>
                <p style={{ color: '#A1A1AA', fontSize: '0.75rem', textTransform: 'uppercase', marginBottom: '4px' }}>Total Payouts</p>
                <p style={{ color: '#00C853', fontSize: '1.2rem', fontWeight: 700 }}>{formatCurrency(payouts.filter((p: any) => p.status === 'processed').reduce((acc: number, curr: any) => acc + curr.amount, 0))}</p>
              </div>
              <div>
                <p style={{ color: '#A1A1AA', fontSize: '0.75rem', textTransform: 'uppercase', marginBottom: '4px' }}>Challenges</p>
                <p style={{ color: '#fff', fontSize: '1.2rem', fontWeight: 700 }}>{accounts.length}</p>
              </div>
              <div>
                <p style={{ color: '#A1A1AA', fontSize: '0.75rem', textTransform: 'uppercase', marginBottom: '4px' }}>Referrals</p>
                <p style={{ color: '#fff', fontSize: '1.2rem', fontWeight: 700 }}>{user.referredCount || 0}</p>
              </div>
            </div>
          </motion.div>

        </div>

        {/* Right Column: Complex Data */}
        <div className="lg:col-span-2" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Trading Accounts */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} style={{ background: '#111', borderRadius: '16px', padding: '24px', border: '1px solid rgba(255,255,255,0.06)' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#fff', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Wallet size={18} color="#D4AF37" /> Trading Accounts
            </h2>
            
            {accounts.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {accounts.map((acc: any) => (
                  <div key={acc._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.04)' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                        <span style={{ color: '#fff', fontWeight: 600, fontFamily: 'monospace' }}>{acc.accountNumber || 'Pending Creation'}</span>
                        <span style={{ padding: '2px 8px', borderRadius: '4px', background: '#222', color: '#A1A1AA', fontSize: '0.7rem', textTransform: 'uppercase' }}>{acc.challengeType}</span>
                      </div>
                      <p style={{ color: '#D4AF37', fontSize: '0.9rem', fontWeight: 600 }}>{formatCurrency(acc.accountSize)}</p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ padding: '4px 12px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 600, background: acc.status === 'active' || acc.status === 'passed' ? 'rgba(0,200,83,0.1)' : 'rgba(255,82,82,0.1)', color: acc.status === 'active' || acc.status === 'passed' ? '#00C853' : '#FF5252' }}>
                        {acc.status.toUpperCase()}
                      </span>
                      <p style={{ color: '#6B7280', fontSize: '0.75rem', marginTop: '6px' }}>Created {formatDate(acc.createdAt, 'short')}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ padding: '32px', textAlign: 'center', color: '#6B7280', background: 'rgba(255,255,255,0.02)', borderRadius: '12px' }}>
                No active trading accounts.
              </div>
            )}
          </motion.div>

          {/* Orders History */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} style={{ background: '#111', borderRadius: '16px', padding: '24px', border: '1px solid rgba(255,255,255,0.06)' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#fff', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShoppingCart size={18} color="#D4AF37" /> Purchase History
            </h2>
            
            {orders.length > 0 ? (
              <div style={{ overflowX: 'auto', margin: '-24px', padding: '0 24px', marginTop: '0' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '600px' }}>
                  <thead>
                    <tr>
                      <th style={{ textAlign: 'left', padding: '12px 16px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>Order ID</th>
                      <th style={{ textAlign: 'left', padding: '12px 16px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>Product</th>
                      <th style={{ textAlign: 'right', padding: '12px 16px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>Amount</th>
                      <th style={{ textAlign: 'right', padding: '12px 16px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>Status</th>
                      <th style={{ textAlign: 'right', padding: '12px 16px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order: any, i: number) => (
                      <tr key={order._id} style={{ borderBottom: i === orders.length - 1 ? 'none' : '1px solid rgba(255,255,255,0.03)' }}>
                        <td style={{ padding: '16px', color: '#A1A1AA', fontFamily: 'monospace', fontSize: '0.85rem' }}>{order.orderId}</td>
                        <td style={{ padding: '16px' }}>
                          <span style={{ color: '#fff', fontSize: '0.875rem' }}>{formatCurrency(order.accountSize)} {order.challengeType}</span>
                        </td>
                        <td style={{ padding: '16px', textAlign: 'right', color: '#fff', fontWeight: 600, fontSize: '0.875rem' }}>{formatCurrency(order.finalAmount)}</td>
                        <td style={{ padding: '16px', textAlign: 'right' }}>
                          <span style={{ padding: '4px 10px', borderRadius: '20px', fontSize: '0.7rem', fontWeight: 600, background: order.status === 'completed' || order.status === 'paid' ? 'rgba(0,200,83,0.1)' : 'rgba(255,179,0,0.1)', color: order.status === 'completed' || order.status === 'paid' ? '#00C853' : '#FFB300' }}>
                            {order.status.toUpperCase()}
                          </span>
                        </td>
                        <td style={{ padding: '16px', textAlign: 'right', color: '#6B7280', fontSize: '0.8rem' }}>{formatDate(order.createdAt, 'short')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div style={{ padding: '32px', textAlign: 'center', color: '#6B7280', background: 'rgba(255,255,255,0.02)', borderRadius: '12px' }}>
                No purchase history.
              </div>
            )}
          </motion.div>

        </div>
      </div>

    </div>
  )
}
