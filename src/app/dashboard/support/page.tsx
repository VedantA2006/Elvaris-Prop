'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { LifeBuoy, MessageSquare, Plus, Search, Paperclip, X, Loader2 } from 'lucide-react'
import { formatDate } from '@/lib/utils'
import axios from 'axios'
import { toast } from '@/components/ui/toaster'

export default function SupportPage() {
  const [tickets, setTickets] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [newTicket, setNewTicket] = useState({ subject: '', category: 'billing', priority: 'medium', message: '' })
  const [isSubmitting, setIsSubmitting] = useState(false)

  const fetchTickets = async () => {
    try {
      const res = await axios.get('/api/support')
      setTickets(res.data.tickets)
    } catch (error) {
      toast({ title: 'Error fetching tickets', variant: 'destructive' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTickets()
  }, [])

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      const res = await axios.post('/api/support', newTicket)
      toast({ title: 'Ticket created', variant: 'success' })
      setIsModalOpen(false)
      setNewTicket({ subject: '', category: 'billing', priority: 'medium', message: '' })
      fetchTickets()
    } catch (error: any) {
      toast({ title: 'Failed to create ticket', description: error.response?.data?.error || error.message, variant: 'destructive' })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div style={{ paddingBottom: '64px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#fff', marginBottom: '8px', letterSpacing: '-0.5px' }}>Helpdesk Support</h1>
          <p style={{ color: '#A1A1AA', fontSize: '1rem' }}>Get assistance from our 24/7 technical and billing teams.</p>
        </div>
        <button onClick={() => setIsModalOpen(true)} style={{ background: '#D4AF37', border: 'none', color: '#050505', padding: '10px 20px', borderRadius: '8px', fontSize: '0.9rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Plus size={18} /> New Ticket
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div style={{ background: '#111', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.05)', overflow: 'hidden' }}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#fff' }}>My Tickets</h3>
              <div style={{ position: 'relative', width: '250px' }}>
                <Search size={16} color="#A1A1AA" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
                <input type="text" placeholder="Search subject or ID..." style={{ paddingLeft: '36px', width: '100%', background: '#050505', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '8px', padding: '8px 12px 8px 36px', outline: 'none', fontSize: '0.85rem' }} />
              </div>
            </div>
            
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '600px' }}>
                <thead>
                  <tr style={{ background: 'rgba(255,255,255,0.02)' }}>
                    <th style={{ textAlign: 'left', padding: '16px 24px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px' }}>Ticket</th>
                    <th style={{ textAlign: 'left', padding: '16px 24px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px' }}>Status</th>
                    <th style={{ textAlign: 'left', padding: '16px 24px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px' }}>Last Updated</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan={3} style={{ textAlign: 'center', padding: '32px', color: '#A1A1AA' }}><Loader2 className="animate-spin mx-auto" /></td></tr>
                  ) : tickets.length === 0 ? (
                    <tr><td colSpan={3} style={{ textAlign: 'center', padding: '32px', color: '#A1A1AA' }}>No support tickets found.</td></tr>
                  ) : tickets.map((ticket) => (
                    <tr key={ticket._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', cursor: 'pointer' }} onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <td style={{ padding: '16px 24px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <div style={{ width: 36, height: 36, borderRadius: '8px', background: 'rgba(255,255,255,0.03)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <MessageSquare size={16} color="#A1A1AA" />
                          </div>
                          <div>
                            <span style={{ color: '#fff', fontWeight: 600, fontSize: '0.9rem', display: 'block' }}>{ticket.subject}</span>
                            <span style={{ color: '#6B7280', fontSize: '0.75rem' }}>{ticket.ticketId} • {ticket.messages?.length || 0} messages</span>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: '16px 24px' }}>
                        <span style={{ 
                          padding: '6px 12px', borderRadius: '8px', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px',
                          background: ticket.status === 'open' ? 'rgba(59,130,246,0.1)' : 'rgba(255,255,255,0.05)', 
                          color: ticket.status === 'open' ? '#3B82F6' : '#A1A1AA'
                        }}>
                          {ticket.status}
                        </span>
                      </td>
                      <td style={{ padding: '16px 24px', color: '#A1A1AA', fontSize: '0.85rem' }}>
                        {formatDate(ticket.lastActivityAt, 'short')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div>
          <div style={{ background: 'linear-gradient(135deg, rgba(212,175,55,0.1) 0%, rgba(212,175,55,0.02) 100%)', borderRadius: '20px', border: '1px solid rgba(212,175,55,0.3)', padding: '32px', textAlign: 'center' }}>
            <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(212,175,55,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
              <LifeBuoy size={32} color="#D4AF37" />
            </div>
            <h3 style={{ color: '#fff', fontSize: '1.2rem', fontWeight: 700, marginBottom: '8px' }}>Need instant help?</h3>
            <p style={{ color: '#A1A1AA', fontSize: '0.9rem', marginBottom: '24px' }}>Our live chat agents are online right now and typically reply within 2 minutes.</p>
            <button style={{ width: '100%', background: '#111', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '12px', borderRadius: '8px', fontSize: '0.9rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
              <MessageSquare size={18} /> Start Live Chat
            </button>
          </div>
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
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fff' }}>Open New Ticket</h3>
                <button onClick={() => setIsModalOpen(false)} style={{ background: 'transparent', border: 'none', color: '#A1A1AA', cursor: 'pointer' }}><X size={20} /></button>
              </div>
              <form onSubmit={handleCreateTicket} style={{ padding: '24px' }}>
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: '#A1A1AA', marginBottom: '8px' }}>Subject</label>
                  <input type="text" required value={newTicket.subject} onChange={e => setNewTicket({...newTicket, subject: e.target.value})} style={{ width: '100%', padding: '12px', background: '#050505', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', outline: 'none' }} placeholder="Brief description of the issue" />
                </div>
                
                <div style={{ display: 'flex', gap: '16px', marginBottom: '16px' }}>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', fontSize: '0.85rem', color: '#A1A1AA', marginBottom: '8px' }}>Category</label>
                    <select value={newTicket.category} onChange={e => setNewTicket({...newTicket, category: e.target.value})} style={{ width: '100%', padding: '12px', background: '#050505', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', outline: 'none' }}>
                      <option value="billing">Billing & Payments</option>
                      <option value="technical">Technical Support</option>
                      <option value="account">Account Management</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', fontSize: '0.85rem', color: '#A1A1AA', marginBottom: '8px' }}>Priority</label>
                    <select value={newTicket.priority} onChange={e => setNewTicket({...newTicket, priority: e.target.value})} style={{ width: '100%', padding: '12px', background: '#050505', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', outline: 'none' }}>
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>
                </div>

                <div style={{ marginBottom: '24px' }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: '#A1A1AA', marginBottom: '8px' }}>Message</label>
                  <textarea required value={newTicket.message} onChange={e => setNewTicket({...newTicket, message: e.target.value})} style={{ width: '100%', padding: '12px', background: '#050505', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', outline: 'none', minHeight: '120px', resize: 'vertical' }} placeholder="Please describe your issue in detail..." />
                </div>

                <button disabled={isSubmitting} type="submit" style={{ width: '100%', padding: '14px', background: '#D4AF37', border: 'none', borderRadius: '8px', color: '#000', fontWeight: 700, cursor: isSubmitting ? 'not-allowed' : 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
                  {isSubmitting ? <Loader2 className="animate-spin" size={18} /> : 'Submit Ticket'}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
