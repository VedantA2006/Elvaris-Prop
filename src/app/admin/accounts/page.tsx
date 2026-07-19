'use client'

import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { motion } from 'framer-motion'
import { Briefcase, Search, Filter, Download, MoreVertical, CheckCircle2, Clock, Plus, X, Loader2 } from 'lucide-react'
import { formatCurrency, formatDate } from '@/lib/utils'
import { useState } from 'react'
import { toast } from '@/components/ui/toaster'

export default function AdminAccountsPage() {
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-accounts'],
    queryFn: () => axios.get('/api/admin/accounts').then(r => r.data),
  })

  const [showAddModal, setShowAddModal] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [form, setForm] = useState({
    accountNumber: '',
    password: '',
    investorPassword: '',
    challengeType: '1-step',
    accountSize: 5000,
    platform: 'cTrader',
    server: 'Elvaris-Live',
  })

  const [showTradeModal, setShowTradeModal] = useState(false)
  const [selectedAccount, setSelectedAccount] = useState<any>(null)
  const [tradeForm, setTradeForm] = useState({
    symbol: 'EURUSD',
    type: 'BUY',
    volume: 1,
    openPrice: 1.0500,
    closePrice: 1.0550,
    pnl: 50,
  })

  const handleGenerateCredentials = () => {
    const p = Math.random().toString(36).slice(-8) + '!' + Math.floor(Math.random() * 10)
    setForm({
      ...form,
      accountNumber: Math.floor(10000000 + Math.random() * 90000000).toString(),
      password: p,
      investorPassword: p + 'i',
    })
  }

  const handleAddAccount = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      await axios.post('/api/admin/accounts', {
        ...form,
        status: 'available',
        balance: form.accountSize,
      })
      setShowAddModal(false)
      refetch()
    } catch (error) {
      alert('Failed to add account to pool')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleAddTrade = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedAccount) return
    setIsSubmitting(true)
    try {
      await axios.post(`/api/admin/accounts/${selectedAccount._id}/trades`, {
        action: 'add',
        trade: tradeForm
      })
      toast({ title: 'Trade added successfully', variant: 'success' })
      setShowTradeModal(false)
      refetch()
    } catch (error) {
      toast({ title: 'Failed to add trade', variant: 'destructive' })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleClearTrades = async () => {
    if (!selectedAccount || !confirm('Are you sure you want to clear all trades?')) return
    setIsSubmitting(true)
    try {
      await axios.post(`/api/admin/accounts/${selectedAccount._id}/trades`, {
        action: 'clear'
      })
      toast({ title: 'Trades cleared', variant: 'success' })
      setShowTradeModal(false)
      refetch()
    } catch (error) {
      toast({ title: 'Failed to clear trades', variant: 'destructive' })
    } finally {
      setIsSubmitting(false)
    }
  }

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
          <button 
            onClick={() => {
              handleGenerateCredentials()
              setShowAddModal(true)
            }}
            style={{ padding: '10px 20px', borderRadius: '8px', background: '#D4AF37', border: 'none', color: '#050505', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <Plus size={16} /> Add to Pool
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
                    <button 
                      onClick={() => {
                        setSelectedAccount(acc)
                        setShowTradeModal(true)
                      }}
                      style={{ background: '#222', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '6px 12px', borderRadius: '6px', fontSize: '0.75rem', cursor: 'pointer' }}
                    >
                      Manage Trades
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Account Modal */}
      {showAddModal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 50, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} style={{ background: '#111', border: '1px solid #1a1a1a', borderRadius: '16px', width: '100%', maxWidth: '500px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 600, color: '#fff' }}>Add Account to Pool</h2>
              <button onClick={() => setShowAddModal(false)} style={{ background: 'none', border: 'none', color: '#A1A1AA', cursor: 'pointer' }}><X size={20} /></button>
            </div>
            
            <form onSubmit={handleAddAccount} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: '#A1A1AA', marginBottom: '6px' }}>Challenge Type</label>
                  <select className="input-field" value={form.challengeType} onChange={e => setForm({...form, challengeType: e.target.value})} style={{ width: '100%', background: '#050505', border: '1px solid #222', borderRadius: '8px', padding: '10px', color: '#fff', fontSize: '0.9rem' }}>
                    <option value="1-step">1-Step</option>
                    <option value="2-step">2-Step</option>
                    <option value="instant">Instant</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: '#A1A1AA', marginBottom: '6px' }}>Account Size</label>
                  <select className="input-field" value={form.accountSize} onChange={e => setForm({...form, accountSize: Number(e.target.value)})} style={{ width: '100%', background: '#050505', border: '1px solid #222', borderRadius: '8px', padding: '10px', color: '#fff', fontSize: '0.9rem' }}>
                    <option value="5000">$5,000</option>
                    <option value="10000">$10,000</option>
                    <option value="25000">$25,000</option>
                    <option value="50000">$50,000</option>
                    <option value="100000">$100,000</option>
                    <option value="200000">$200,000</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: '#A1A1AA', marginBottom: '6px' }}>Trading Platform</label>
                <select className="input-field" value={form.platform} onChange={e => setForm({...form, platform: e.target.value})} style={{ width: '100%', background: '#050505', border: '1px solid #222', borderRadius: '8px', padding: '10px', color: '#fff', fontSize: '0.9rem' }}>
                  <option value="cTrader">cTrader</option>
                  <option value="MT4">MT4</option>
                  <option value="MT5">MT5</option>
                </select>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '12px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: '#A1A1AA', marginBottom: '6px' }}>Login Number</label>
                  <input className="input-field" value={form.accountNumber} onChange={e => setForm({...form, accountNumber: e.target.value})} style={{ width: '100%', background: '#050505', border: '1px solid #222', borderRadius: '8px', padding: '10px', color: '#fff', fontSize: '0.9rem' }} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: '#A1A1AA', marginBottom: '6px' }}>Master Password</label>
                  <input className="input-field" value={form.password} onChange={e => setForm({...form, password: e.target.value})} style={{ width: '100%', background: '#050505', border: '1px solid #222', borderRadius: '8px', padding: '10px', color: '#fff', fontSize: '0.9rem' }} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: '#A1A1AA', marginBottom: '6px' }}>Investor Password</label>
                  <input className="input-field" value={form.investorPassword} onChange={e => setForm({...form, investorPassword: e.target.value})} style={{ width: '100%', background: '#050505', border: '1px solid #222', borderRadius: '8px', padding: '10px', color: '#fff', fontSize: '0.9rem' }} />
                </div>
              </div>
              
              <button type="button" onClick={handleGenerateCredentials} style={{ background: 'none', border: 'none', color: '#D4AF37', fontSize: '0.8rem', textAlign: 'right', cursor: 'pointer', textDecoration: 'underline' }}>
                Regenerate Random Credentials
              </button>

              <button type="submit" disabled={isSubmitting} style={{ width: '100%', padding: '14px', borderRadius: '8px', background: '#D4AF37', border: 'none', color: '#050505', fontSize: '1rem', fontWeight: 600, cursor: isSubmitting ? 'not-allowed' : 'pointer', display: 'flex', justifyContent: 'center', marginTop: '8px' }}>
                {isSubmitting ? <Loader2 className="animate-spin" /> : 'Add to Inventory'}
              </button>
            </form>
          </motion.div>
        </div>
      )}

      {/* Manage Trades Modal */}
      {showTradeModal && selectedAccount && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 50, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} style={{ background: '#111', border: '1px solid #1a1a1a', borderRadius: '16px', width: '100%', maxWidth: '500px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <div>
                <h2 style={{ fontSize: '1.2rem', fontWeight: 600, color: '#fff' }}>Add Manual Trade</h2>
                <p style={{ fontSize: '0.8rem', color: '#A1A1AA' }}>Account: {selectedAccount.accountNumber}</p>
              </div>
              <button onClick={() => setShowTradeModal(false)} style={{ background: 'none', border: 'none', color: '#A1A1AA', cursor: 'pointer' }}><X size={20} /></button>
            </div>
            
            <form onSubmit={handleAddTrade} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: '#A1A1AA', marginBottom: '6px' }}>Symbol</label>
                  <input className="input-field" value={tradeForm.symbol} onChange={e => setTradeForm({...tradeForm, symbol: e.target.value})} style={{ width: '100%', background: '#050505', border: '1px solid #222', borderRadius: '8px', padding: '10px', color: '#fff' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: '#A1A1AA', marginBottom: '6px' }}>Type</label>
                  <select className="input-field" value={tradeForm.type} onChange={e => setTradeForm({...tradeForm, type: e.target.value})} style={{ width: '100%', background: '#050505', border: '1px solid #222', borderRadius: '8px', padding: '10px', color: '#fff' }}>
                    <option value="BUY">BUY</option>
                    <option value="SELL">SELL</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: '#A1A1AA', marginBottom: '6px' }}>Volume</label>
                  <input type="number" step="0.01" className="input-field" value={tradeForm.volume} onChange={e => setTradeForm({...tradeForm, volume: Number(e.target.value)})} style={{ width: '100%', background: '#050505', border: '1px solid #222', borderRadius: '8px', padding: '10px', color: '#fff' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: '#A1A1AA', marginBottom: '6px' }}>Open Price</label>
                  <input type="number" step="0.00001" className="input-field" value={tradeForm.openPrice} onChange={e => setTradeForm({...tradeForm, openPrice: Number(e.target.value)})} style={{ width: '100%', background: '#050505', border: '1px solid #222', borderRadius: '8px', padding: '10px', color: '#fff' }} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', color: '#A1A1AA', marginBottom: '6px' }}>Close Price</label>
                  <input type="number" step="0.00001" className="input-field" value={tradeForm.closePrice} onChange={e => setTradeForm({...tradeForm, closePrice: Number(e.target.value)})} style={{ width: '100%', background: '#050505', border: '1px solid #222', borderRadius: '8px', padding: '10px', color: '#fff' }} />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: '#A1A1AA', marginBottom: '6px' }}>Profit/Loss (USD)</label>
                <input type="number" step="0.01" className="input-field" value={tradeForm.pnl} onChange={e => setTradeForm({...tradeForm, pnl: Number(e.target.value)})} style={{ width: '100%', background: '#050505', border: '1px solid #222', borderRadius: '8px', padding: '10px', color: '#fff' }} />
              </div>
              
              <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                <button type="button" onClick={handleClearTrades} disabled={isSubmitting} style={{ flex: 1, padding: '14px', borderRadius: '8px', background: 'transparent', border: '1px solid rgba(255,82,82,0.3)', color: '#FF5252', fontSize: '1rem', fontWeight: 600, cursor: isSubmitting ? 'not-allowed' : 'pointer' }}>
                  Clear All Trades
                </button>
                <button type="submit" disabled={isSubmitting} style={{ flex: 2, padding: '14px', borderRadius: '8px', background: '#D4AF37', border: 'none', color: '#050505', fontSize: '1rem', fontWeight: 600, cursor: isSubmitting ? 'not-allowed' : 'pointer', display: 'flex', justifyContent: 'center' }}>
                  {isSubmitting ? <Loader2 className="animate-spin" /> : 'Push Trade'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  )
}
