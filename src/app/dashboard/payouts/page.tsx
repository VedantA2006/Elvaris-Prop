'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { DollarSign, ArrowRight, Clock, CheckCircle, Wallet, Info, X, Loader2 } from 'lucide-react'
import { formatCurrency, formatDate } from '@/lib/utils'
import axios from 'axios'
import { toast } from '@/components/ui/toaster'

export default function PayoutsPage() {
  const [payouts, setPayouts] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [accounts, setAccounts] = useState<any[]>([])
  const [loadingAccounts, setLoadingAccounts] = useState(false)
  
  const [form, setForm] = useState({ accountId: '', amount: '', walletAddress: '', network: 'TRC20' })
  const [isSubmitting, setIsSubmitting] = useState(false)

  const fetchPayouts = async () => {
    try {
      const res = await axios.get('/api/payouts')
      setPayouts(res.data.payouts)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const fetchAccounts = async () => {
    setLoadingAccounts(true)
    try {
      const res = await axios.get('/api/dashboard/accounts')
      const fundedAccounts = res.data.accounts.filter((a: any) => a.status === 'assigned' || a.status === 'active')
      setAccounts(fundedAccounts)
      if (fundedAccounts.length > 0) {
        setForm(f => ({ ...f, accountId: fundedAccounts[0]._id }))
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoadingAccounts(false)
    }
  }

  useEffect(() => {
    fetchPayouts()
  }, [])

  const handleOpenModal = () => {
    setIsModalOpen(true)
    fetchAccounts()
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      await axios.post('/api/payouts', {
        ...form,
        amount: Number(form.amount)
      })
      toast({ title: 'Payout Requested', description: 'Your request is under review.', variant: 'success' })
      setIsModalOpen(false)
      setForm({ accountId: accounts[0]?._id || '', amount: '', walletAddress: '', network: 'TRC20' })
      fetchPayouts()
    } catch (err: any) {
      toast({ title: 'Request Failed', description: err.response?.data?.error || err.message, variant: 'destructive' })
    } finally {
      setIsSubmitting(false)
    }
  }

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
              <h2 style={{ fontSize: '3rem', fontWeight: 800, color: '#fff', letterSpacing: '-1px' }}>Your Profits</h2>
              <p style={{ color: '#A1A1AA', fontSize: '0.85rem', marginTop: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Info size={14} /> Request withdrawals from your funded accounts.
              </p>
            </div>
            
            <button onClick={handleOpenModal} style={{ background: '#D4AF37', border: 'none', color: '#050505', padding: '16px 32px', borderRadius: '12px', fontSize: '1rem', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 10px 25px rgba(212,175,55,0.2)' }}>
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
              {loading ? (
                <tr><td colSpan={4} style={{ textAlign: 'center', padding: '32px', color: '#A1A1AA' }}><Loader2 className="animate-spin mx-auto" /></td></tr>
              ) : payouts.length === 0 ? (
                <tr><td colSpan={4} style={{ textAlign: 'center', padding: '32px', color: '#A1A1AA' }}>No payouts requested yet.</td></tr>
              ) : payouts.map((payout, i) => (
                <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                  <td style={{ padding: '16px 24px', color: '#A1A1AA', fontSize: '0.9rem' }}>{formatDate(payout.createdAt, 'short')}</td>
                  <td style={{ padding: '16px 24px', color: '#fff', fontSize: '1rem', fontWeight: 700 }}>{formatCurrency(payout.amount)}</td>
                  <td style={{ padding: '16px 24px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Wallet size={14} color="#A1A1AA" />
                      <span style={{ color: '#fff', fontSize: '0.9rem' }}>Crypto ({payout.network})</span>
                    </div>
                  </td>
                  <td style={{ padding: '16px 24px' }}>
                    <span style={{ 
                      padding: '6px 12px', borderRadius: '8px', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px',
                      background: payout.status === 'paid' ? 'rgba(0,200,83,0.1)' : payout.status === 'rejected' ? 'rgba(255,82,82,0.1)' : 'rgba(212,175,55,0.1)', 
                      color: payout.status === 'paid' ? '#00C853' : payout.status === 'rejected' ? '#FF5252' : '#D4AF37'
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

      <AnimatePresence>
        {isModalOpen && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }} 
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(4px)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}
          >
            <motion.div 
              initial={{ scale: 0.95 }} 
              animate={{ scale: 1 }} 
              exit={{ scale: 0.95 }} 
              style={{ background: '#111', width: '100%', maxWidth: '500px', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.1)', overflow: 'hidden' }}
            >
              <div style={{ padding: '24px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fff' }}>Request Payout</h3>
                <button onClick={() => setIsModalOpen(false)} style={{ background: 'transparent', border: 'none', color: '#A1A1AA', cursor: 'pointer' }}><X size={20} /></button>
              </div>
              <form onSubmit={handleSubmit} style={{ padding: '24px' }}>
                
                {loadingAccounts ? (
                  <div style={{ padding: '24px', textAlign: 'center' }}><Loader2 className="animate-spin mx-auto" color="#D4AF37" /></div>
                ) : accounts.length === 0 ? (
                  <div style={{ padding: '24px', textAlign: 'center', color: '#A1A1AA' }}>You do not have any funded accounts eligible for payouts.</div>
                ) : (
                  <>
                    <div style={{ marginBottom: '16px' }}>
                      <label style={{ display: 'block', fontSize: '0.85rem', color: '#A1A1AA', marginBottom: '8px' }}>Select Account</label>
                      <select required value={form.accountId} onChange={e => setForm({...form, accountId: e.target.value})} style={{ width: '100%', padding: '12px', background: '#050505', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', outline: 'none' }}>
                        {accounts.map(acc => (
                          <option key={acc._id} value={acc._id}>{acc.challengeType.toUpperCase()} - {formatCurrency(acc.accountSize)} ({acc.accountNumber})</option>
                        ))}
                      </select>
                    </div>
                    
                    <div style={{ marginBottom: '16px' }}>
                      <label style={{ display: 'block', fontSize: '0.85rem', color: '#A1A1AA', marginBottom: '8px' }}>Amount to Withdraw (USD)</label>
                      <input type="number" required min="10" step="0.01" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} style={{ width: '100%', padding: '12px', background: '#050505', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', outline: 'none' }} placeholder="e.g. 1500" />
                    </div>
                    
                    <div style={{ display: 'flex', gap: '16px', marginBottom: '24px' }}>
                      <div style={{ flex: 1 }}>
                        <label style={{ display: 'block', fontSize: '0.85rem', color: '#A1A1AA', marginBottom: '8px' }}>Crypto Network</label>
                        <select value={form.network} onChange={e => setForm({...form, network: e.target.value})} style={{ width: '100%', padding: '12px', background: '#050505', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', outline: 'none' }}>
                          <option value="TRC20">USDT (TRC20)</option>
                          <option value="ERC20">USDT (ERC20)</option>
                          <option value="BEP20">USDT (BEP20)</option>
                          <option value="BTC">Bitcoin (BTC)</option>
                        </select>
                      </div>
                    </div>

                    <div style={{ marginBottom: '24px' }}>
                      <label style={{ display: 'block', fontSize: '0.85rem', color: '#A1A1AA', marginBottom: '8px' }}>Wallet Address</label>
                      <input type="text" required value={form.walletAddress} onChange={e => setForm({...form, walletAddress: e.target.value})} style={{ width: '100%', padding: '12px', background: '#050505', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', outline: 'none' }} placeholder="Enter your wallet address..." />
                    </div>

                    <button disabled={isSubmitting} type="submit" style={{ width: '100%', padding: '14px', background: '#D4AF37', border: 'none', borderRadius: '8px', color: '#000', fontWeight: 700, cursor: isSubmitting ? 'not-allowed' : 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
                      {isSubmitting ? <Loader2 className="animate-spin" size={18} /> : 'Submit Request'}
                    </button>
                  </>
                )}
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
