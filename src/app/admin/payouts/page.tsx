'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { motion, AnimatePresence } from 'framer-motion'
import { DollarSign, Clock, CheckCircle, XCircle, Search, Filter, Download, MoreVertical, CreditCard, X, Loader2 } from 'lucide-react'
import { formatCurrency, formatDate } from '@/lib/utils'

export default function AdminPayoutsPage() {
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-payouts'],
    queryFn: () => axios.get('/api/admin/payouts').then(r => r.data),
  })

  // Group payouts by status for the pipeline view
  const pending = data?.payouts?.filter((p: any) => p.status === 'pending') || []
  const processing = data?.payouts?.filter((p: any) => p.status === 'paid') || []

  const [selectedPayout, setSelectedPayout] = useState<any>(null)
  const [modalType, setModalType] = useState<'approve' | 'reject' | null>(null)
  const [txHash, setTxHash] = useState('')
  const [rejectionReason, setRejectionReason] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleAction = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedPayout || !modalType) return
    setIsSubmitting(true)
    try {
      await axios.patch('/api/admin/payouts', {
        payoutId: selectedPayout._id,
        action: modalType,
        txHash: modalType === 'approve' ? txHash : undefined,
        rejectionReason: modalType === 'reject' ? rejectionReason : undefined
      })
      refetch()
      setModalType(null)
      setSelectedPayout(null)
      setTxHash('')
      setRejectionReason('')
    } catch (err) {
      console.error(err)
      alert('Action failed')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div style={{ paddingBottom: '64px' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 700, color: '#fff' }}>Payout Operations</h1>
          <p style={{ color: '#A1A1AA', fontSize: '0.9rem', marginTop: '4px' }}>Manage, approve, and track trader withdrawals.</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button style={{ padding: '10px 16px', borderRadius: '8px', background: '#111', border: '1px solid rgba(255,255,255,0.06)', color: '#fff', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <Download size={16} /> Export Report
          </button>
        </div>
      </div>

      {/* Finance Pipeline KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {[
          { label: 'Pending Review', value: formatCurrency(data?.stats?.pendingAmount || 0), count: pending.length, icon: Clock, color: '#FFB300' },
          { label: 'Processing', value: formatCurrency(0), count: 0, icon: CreditCard, color: '#3B82F6' },
          { label: 'Paid (30d)', value: formatCurrency(data?.stats?.paidAmount || 0), count: processing.length, icon: CheckCircle, color: '#00C853' },
          { label: 'Rejected', value: formatCurrency(data?.stats?.rejectedAmount || 0), count: data?.payouts?.filter((p: any) => p.status === 'rejected').length || 0, icon: XCircle, color: '#FF5252' }
        ].map((stat, i) => {
          const Icon = stat.icon
          return (
            <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} style={{ background: '#111', borderRadius: '16px', padding: '20px', border: '1px solid rgba(255,255,255,0.06)', position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', top: -10, right: -10, opacity: 0.05 }}>
                <Icon size={100} color={stat.color} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                <p style={{ color: '#A1A1AA', fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase' }}>{stat.label}</p>
                <div style={{ padding: '4px 8px', borderRadius: '12px', background: 'rgba(255,255,255,0.05)', color: '#fff', fontSize: '0.75rem', fontWeight: 600 }}>
                  {stat.count} req
                </div>
              </div>
              <h3 style={{ color: '#fff', fontSize: '1.6rem', fontWeight: 700 }}>{stat.value}</h3>
            </motion.div>
          )
        })}
      </div>

      <div style={{ background: '#111', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.06)' }}>
        
        {/* Table Toolbar */}
        <div style={{ padding: '20px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}>
            <div style={{ position: 'relative', width: '300px' }}>
              <Search size={16} color="#A1A1AA" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
              <input 
                className="input-field" 
                placeholder="Search by trader or address..." 
                style={{ paddingLeft: '36px', width: '100%', background: '#050505', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '8px', padding: '10px 12px 10px 36px', outline: 'none' }} 
              />
            </div>
            <div style={{ position: 'relative' }}>
              <select style={{ appearance: 'none', background: '#050505', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '8px', padding: '10px 36px 10px 16px', fontSize: '0.875rem', outline: 'none', cursor: 'pointer' }}>
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="paid">Paid</option>
                <option value="rejected">Rejected</option>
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
                <th style={{ textAlign: 'left', padding: '16px 20px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Trader</th>
                <th style={{ textAlign: 'left', padding: '16px 20px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Amount</th>
                <th style={{ textAlign: 'left', padding: '16px 20px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Destination</th>
                <th style={{ textAlign: 'left', padding: '16px 20px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Request Date</th>
                <th style={{ textAlign: 'left', padding: '16px 20px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Status</th>
                <th style={{ textAlign: 'right', padding: '16px 20px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Workflow</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={6} style={{ padding: '32px', textAlign: 'center', color: '#6B7280' }}>Loading payouts...</td></tr>
              ) : data?.payouts?.map((payout: any, index: number) => (
                <motion.tr 
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.02 }}
                  key={payout._id} 
                  style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', transition: 'background 0.2s' }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={{ padding: '16px 20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg, #222, #111)', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 600, color: '#fff' }}>
                        {payout.userId?.firstName?.[0]}{payout.userId?.lastName?.[0]}
                      </div>
                      <div>
                        <p style={{ color: '#fff', fontWeight: 600, fontSize: '0.875rem' }}>{payout.userId?.firstName} {payout.userId?.lastName}</p>
                        <p style={{ color: '#A1A1AA', fontSize: '0.75rem' }}>{payout.userId?.email}</p>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    <span style={{ color: '#fff', fontWeight: 700, fontSize: '0.95rem' }}>{formatCurrency(payout.amount)}</span>
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    <p style={{ color: '#A1A1AA', fontSize: '0.875rem', fontFamily: 'monospace' }}>{payout.walletAddress}</p>
                    <p style={{ color: '#6B7280', fontSize: '0.75rem', textTransform: 'uppercase' }}>{payout.network}</p>
                  </td>
                  <td style={{ padding: '16px 20px', color: '#A1A1AA', fontSize: '0.85rem' }}>
                    {formatDate(payout.createdAt, 'short')}
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    <span style={{ 
                      padding: '4px 10px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase',
                      background: payout.status === 'paid' ? 'rgba(0,200,83,0.1)' 
                                : payout.status === 'rejected' ? 'rgba(255,82,82,0.1)' 
                                : 'rgba(255,179,0,0.1)', 
                      color: payout.status === 'paid' ? '#00C853' 
                                : payout.status === 'rejected' ? '#FF5252' 
                                : '#FFB300' 
                    }}>
                      {payout.status}
                    </span>
                  </td>
                  <td style={{ padding: '16px 20px', textAlign: 'right' }}>
                    {payout.status === 'pending' ? (
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                        <button onClick={() => { setSelectedPayout(payout); setModalType('approve') }} style={{ padding: '6px 12px', background: 'rgba(0,200,83,0.1)', color: '#00C853', border: '1px solid rgba(0,200,83,0.2)', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}>
                          Approve
                        </button>
                        <button onClick={() => { setSelectedPayout(payout); setModalType('reject') }} style={{ padding: '6px 12px', background: 'rgba(255,82,82,0.1)', color: '#FF5252', border: '1px solid rgba(255,82,82,0.2)', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer' }}>
                          Reject
                        </button>
                      </div>
                    ) : (
                      <button style={{ background: 'none', border: 'none', color: '#6B7280', cursor: 'pointer' }}>
                        <MoreVertical size={18} />
                      </button>
                    )}
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
      <AnimatePresence>
        {modalType && selectedPayout && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} 
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(4px)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}
          >
            <motion.div 
              initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} 
              style={{ background: '#111', width: '100%', maxWidth: '400px', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.1)', overflow: 'hidden' }}
            >
              <div style={{ padding: '24px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fff' }}>{modalType === 'approve' ? 'Approve Payout' : 'Reject Payout'}</h3>
                <button onClick={() => setModalType(null)} style={{ background: 'transparent', border: 'none', color: '#A1A1AA', cursor: 'pointer' }}><X size={20} /></button>
              </div>
              <form onSubmit={handleAction} style={{ padding: '24px' }}>
                
                {modalType === 'approve' ? (
                  <div style={{ marginBottom: '24px' }}>
                    <p style={{ color: '#A1A1AA', fontSize: '0.85rem', marginBottom: '16px' }}>Send {formatCurrency(selectedPayout.amount)} to <br/><strong style={{color:'#fff'}}>{selectedPayout.walletAddress}</strong></p>
                    <label style={{ display: 'block', fontSize: '0.85rem', color: '#A1A1AA', marginBottom: '8px' }}>Transaction Hash</label>
                    <input type="text" required value={txHash} onChange={e => setTxHash(e.target.value)} style={{ width: '100%', padding: '12px', background: '#050505', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', outline: 'none' }} placeholder="Enter TxHash of the transfer..." />
                  </div>
                ) : (
                  <div style={{ marginBottom: '24px' }}>
                    <label style={{ display: 'block', fontSize: '0.85rem', color: '#A1A1AA', marginBottom: '8px' }}>Reason for Rejection</label>
                    <textarea required value={rejectionReason} onChange={e => setRejectionReason(e.target.value)} style={{ width: '100%', padding: '12px', background: '#050505', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', outline: 'none', minHeight: '100px' }} placeholder="Why is this being rejected?" />
                  </div>
                )}

                <button disabled={isSubmitting} type="submit" style={{ width: '100%', padding: '14px', background: modalType === 'approve' ? '#00C853' : '#FF5252', border: 'none', borderRadius: '8px', color: '#fff', fontWeight: 700, cursor: isSubmitting ? 'not-allowed' : 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
                  {isSubmitting ? <Loader2 className="animate-spin" size={18} /> : modalType === 'approve' ? 'Confirm Payment' : 'Reject Request'}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
