'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { LifeBuoy, MessageSquare, Plus, Search, Paperclip } from 'lucide-react'
import { formatDate } from '@/lib/utils'

export default function SupportPage() {
  const [tickets] = useState([
    { id: 'TK-1042', subject: 'Account Credentials Not Received', status: 'open', date: '2026-07-16T15:20:00Z', messages: 2 },
    { id: 'TK-1020', subject: 'How does scaling work?', status: 'closed', date: '2026-07-10T09:00:00Z', messages: 4 },
  ])

  return (
    <div style={{ paddingBottom: '64px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#fff', marginBottom: '8px', letterSpacing: '-0.5px' }}>Helpdesk Support</h1>
          <p style={{ color: '#A1A1AA', fontSize: '1rem' }}>Get assistance from our 24/7 technical and billing teams.</p>
        </div>
        <button style={{ background: '#D4AF37', border: 'none', color: '#050505', padding: '10px 20px', borderRadius: '8px', fontSize: '0.9rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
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
                  {tickets.map((ticket) => (
                    <tr key={ticket.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', cursor: 'pointer' }} onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <td style={{ padding: '16px 24px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <div style={{ width: 36, height: 36, borderRadius: '8px', background: 'rgba(255,255,255,0.03)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <MessageSquare size={16} color="#A1A1AA" />
                          </div>
                          <div>
                            <span style={{ color: '#fff', fontWeight: 600, fontSize: '0.9rem', display: 'block' }}>{ticket.subject}</span>
                            <span style={{ color: '#6B7280', fontSize: '0.75rem' }}>{ticket.id} • {ticket.messages} messages</span>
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
                        {formatDate(ticket.date, 'short')}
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
    </div>
  )
}
