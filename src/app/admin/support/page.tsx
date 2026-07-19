'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { LifeBuoy, Search, Filter, MessageSquare, AlertCircle, Clock, CheckCircle } from 'lucide-react'
import { formatDate } from '@/lib/utils'

import { useQuery } from '@tanstack/react-query'
import axios from 'axios'

export default function AdminSupportPage() {
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-tickets'],
    queryFn: () => axios.get('/api/support').then(r => r.data),
  })

  const tickets = data?.tickets || []
  
  const [selectedTicket, setSelectedTicket] = useState<any>(null)
  const [replyMessage, setReplyMessage] = useState('')
  const [ticketStatus, setTicketStatus] = useState('open')
  const [isReplying, setIsReplying] = useState(false)

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedTicket || !replyMessage) return
    setIsReplying(true)
    try {
      await axios.patch('/api/support', {
        ticketId: selectedTicket._id,
        message: replyMessage,
        status: ticketStatus
      })
      refetch()
      setSelectedTicket(null)
      setReplyMessage('')
    } catch (error) {
      console.error('Failed to reply', error)
    } finally {
      setIsReplying(false)
    }
  }

  return (
    <div style={{ paddingBottom: '64px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 700, color: '#fff' }}>Support Helpdesk</h1>
          <p style={{ color: '#A1A1AA', fontSize: '0.9rem', marginTop: '4px' }}>Manage trader inquiries and technical support tickets.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} style={{ background: '#111', borderRadius: '16px', padding: '24px', border: '1px solid rgba(255,255,255,0.06)' }}>
          <p style={{ color: '#A1A1AA', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', marginBottom: '12px' }}>Open Tickets</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: 44, height: 44, borderRadius: '12px', background: 'rgba(255,82,82,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <AlertCircle size={20} color="#FF5252" />
            </div>
            <h3 style={{ color: '#fff', fontSize: '1.8rem', fontWeight: 700 }}>12</h3>
          </div>
        </motion.div>
        
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} style={{ background: '#111', borderRadius: '16px', padding: '24px', border: '1px solid rgba(255,255,255,0.06)' }}>
          <p style={{ color: '#A1A1AA', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', marginBottom: '12px' }}>Pending Reply</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: 44, height: 44, borderRadius: '12px', background: 'rgba(255,179,0,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Clock size={20} color="#FFB300" />
            </div>
            <h3 style={{ color: '#fff', fontSize: '1.8rem', fontWeight: 700 }}>4</h3>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} style={{ background: '#111', borderRadius: '16px', padding: '24px', border: '1px solid rgba(255,255,255,0.06)' }}>
          <p style={{ color: '#A1A1AA', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', marginBottom: '12px' }}>Average Response</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: 44, height: 44, borderRadius: '12px', background: 'rgba(59,130,246,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <LifeBuoy size={20} color="#3B82F6" />
            </div>
            <h3 style={{ color: '#fff', fontSize: '1.8rem', fontWeight: 700 }}>42m</h3>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} style={{ background: '#111', borderRadius: '16px', padding: '24px', border: '1px solid rgba(255,255,255,0.06)' }}>
          <p style={{ color: '#A1A1AA', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', marginBottom: '12px' }}>Resolved (24h)</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: 44, height: 44, borderRadius: '12px', background: 'rgba(0,200,83,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CheckCircle size={20} color="#00C853" />
            </div>
            <h3 style={{ color: '#fff', fontSize: '1.8rem', fontWeight: 700 }}>38</h3>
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
                placeholder="Search ticket ID or subject..." 
                style={{ paddingLeft: '36px', width: '100%', background: '#050505', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '8px', padding: '10px 12px 10px 36px', outline: 'none' }} 
              />
            </div>
            <div style={{ position: 'relative' }}>
              <select style={{ appearance: 'none', background: '#050505', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '8px', padding: '10px 36px 10px 16px', fontSize: '0.875rem', outline: 'none', cursor: 'pointer' }}>
                <option value="all">All Statuses</option>
                <option value="open">Open</option>
                <option value="pending">Pending</option>
                <option value="closed">Closed</option>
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
                <th style={{ textAlign: 'left', padding: '16px 20px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Ticket</th>
                <th style={{ textAlign: 'left', padding: '16px 20px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>User</th>
                <th style={{ textAlign: 'left', padding: '16px 20px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Priority</th>
                <th style={{ textAlign: 'left', padding: '16px 20px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Last Updated</th>
                <th style={{ textAlign: 'left', padding: '16px 20px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Status</th>
                <th style={{ textAlign: 'right', padding: '16px 20px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={6} style={{ padding: '32px', textAlign: 'center', color: '#6B7280' }}>Loading tickets...</td></tr>
              ) : tickets.map((ticket: any, index: number) => (
                <motion.tr 
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}
                  key={ticket._id} 
                  style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', transition: 'background 0.2s' }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={{ padding: '16px 20px', width: '35%' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ width: 36, height: 36, borderRadius: '8px', background: 'rgba(255,255,255,0.03)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <MessageSquare size={16} color="#A1A1AA" />
                      </div>
                      <div>
                        <span style={{ color: '#fff', fontWeight: 600, fontSize: '0.9rem', display: 'block', marginBottom: '2px' }}>{ticket.subject}</span>
                        <span style={{ color: '#D4AF37', fontFamily: 'monospace', fontSize: '0.7rem' }}>{ticket.ticketId}</span>
                        <span style={{ color: '#6B7280', fontSize: '0.7rem', marginLeft: '8px' }}>• {ticket.messages?.length || 0} messages</span>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    <span style={{ color: '#A1A1AA', fontSize: '0.875rem' }}>{ticket.userId?.email}</span>
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    <span style={{ 
                      color: ticket.priority === 'high' ? '#FF5252' : ticket.priority === 'medium' ? '#FFB300' : '#3B82F6', 
                      fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase' 
                    }}>
                      {ticket.priority}
                    </span>
                  </td>
                  <td style={{ padding: '16px 20px', color: '#A1A1AA', fontSize: '0.85rem' }}>
                    {formatDate(ticket.updatedAt, 'short')}
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    <span style={{ 
                      padding: '4px 10px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase',
                      background: ticket.status === 'open' ? 'rgba(255,82,82,0.1)' : ticket.status === 'closed' ? 'rgba(0,200,83,0.1)' : 'rgba(255,179,0,0.1)', 
                      color: ticket.status === 'open' ? '#FF5252' : ticket.status === 'closed' ? '#00C853' : '#FFB300' 
                    }}>
                      {ticket.status}
                    </span>
                  </td>
                  <td style={{ padding: '16px 20px', textAlign: 'right' }}>
                    <button onClick={() => { setSelectedTicket(ticket); setTicketStatus(ticket.status) }} style={{ background: '#D4AF37', border: 'none', color: '#050505', padding: '6px 16px', borderRadius: '6px', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' }}>
                      Reply
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
      {/* Reply Modal */}
      {selectedTicket && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: '#111', width: '500px', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)', padding: '24px' }}>
            <h3 style={{ color: '#fff', fontSize: '1.2rem', marginBottom: '16px', fontWeight: 700 }}>Reply to {selectedTicket.ticketId}</h3>
            
            <div style={{ maxHeight: '300px', overflowY: 'auto', marginBottom: '16px', padding: '16px', background: '#050505', borderRadius: '8px' }}>
              {selectedTicket.messages.map((msg: any, i: number) => (
                <div key={i} style={{ marginBottom: '12px', textAlign: msg.senderRole === 'admin' ? 'right' : 'left' }}>
                  <div style={{ display: 'inline-block', background: msg.senderRole === 'admin' ? '#D4AF37' : '#222', color: msg.senderRole === 'admin' ? '#000' : '#fff', padding: '10px 14px', borderRadius: '12px', maxWidth: '80%', fontSize: '0.9rem' }}>
                    {msg.message}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: '#6B7280', marginTop: '4px' }}>
                    {msg.senderRole === 'admin' ? 'Support Agent' : selectedTicket.userId?.email} • {formatDate(msg.createdAt, 'short')}
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handleReply}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', color: '#A1A1AA', fontSize: '0.85rem', marginBottom: '8px' }}>Update Status</label>
                <select value={ticketStatus} onChange={e => setTicketStatus(e.target.value)} style={{ width: '100%', padding: '10px', background: '#050505', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '8px', outline: 'none' }}>
                  <option value="open">Open</option>
                  <option value="pending">Pending</option>
                  <option value="closed">Closed</option>
                </select>
              </div>

              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', color: '#A1A1AA', fontSize: '0.85rem', marginBottom: '8px' }}>Your Reply</label>
                <textarea required value={replyMessage} onChange={e => setReplyMessage(e.target.value)} style={{ width: '100%', padding: '12px', background: '#050505', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '8px', outline: 'none', minHeight: '100px' }} placeholder="Type response..." />
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <button type="button" onClick={() => setSelectedTicket(null)} style={{ flex: 1, padding: '12px', background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '8px', cursor: 'pointer' }}>Cancel</button>
                <button type="submit" disabled={isReplying} style={{ flex: 1, padding: '12px', background: '#D4AF37', border: 'none', color: '#000', borderRadius: '8px', fontWeight: 600, cursor: isReplying ? 'not-allowed' : 'pointer' }}>{isReplying ? 'Sending...' : 'Send Reply'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
