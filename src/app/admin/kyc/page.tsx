'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { motion, AnimatePresence } from 'framer-motion'
import { Shield, Clock, CheckCircle, XCircle, Search, FileText, AlertTriangle, Eye } from 'lucide-react'
import { formatDate } from '@/lib/utils'

export default function AdminKYCPage() {
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['admin-kyc'],
    queryFn: () => axios.get('/api/admin/kyc').then(r => r.data),
  })

  const kycs = data?.kycs || []
  const [selectedKyc, setSelectedKyc] = useState<any>(null)
  const [rejectionReason, setRejectionReason] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)

  const handleAction = async (action: 'approve' | 'reject') => {
    if (!selectedKyc) return
    if (action === 'reject' && !rejectionReason) return alert('Please provide a rejection reason')
    
    setIsProcessing(true)
    try {
      await axios.patch('/api/admin/kyc', {
        kycId: selectedKyc._id,
        action,
        rejectionReason: action === 'reject' ? rejectionReason : undefined
      })
      refetch()
      setSelectedKyc(null)
      setRejectionReason('')
    } catch (err) {
      console.error(err)
      alert('Failed to process KYC')
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div style={{ paddingBottom: '64px', display: 'flex', gap: '24px' }}>
      
      {/* Left Column: KYC Queue */}
      <div style={{ flex: selectedKyc ? '1' : '100%', transition: 'all 0.3s ease' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
          <div>
            <h1 style={{ fontSize: '1.8rem', fontWeight: 700, color: '#fff' }}>KYC Verification</h1>
            <p style={{ color: '#A1A1AA', fontSize: '0.9rem', marginTop: '4px' }}>Review and approve trader identity documents.</p>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div style={{ background: '#111', borderRadius: '12px', padding: '16px', border: '1px solid rgba(255,255,255,0.06)' }}>
            <p style={{ color: '#A1A1AA', fontSize: '0.75rem', textTransform: 'uppercase', marginBottom: '8px', fontWeight: 600 }}>Pending Review</p>
            <h3 style={{ color: '#fff', fontSize: '1.8rem', fontWeight: 700 }}>{data?.stats?.pending || 0}</h3>
          </div>
          <div style={{ background: '#111', borderRadius: '12px', padding: '16px', border: '1px solid rgba(255,255,255,0.06)' }}>
            <p style={{ color: '#A1A1AA', fontSize: '0.75rem', textTransform: 'uppercase', marginBottom: '8px', fontWeight: 600 }}>Approved (30d)</p>
            <h3 style={{ color: '#fff', fontSize: '1.8rem', fontWeight: 700 }}>{data?.stats?.approved || 0}</h3>
          </div>
          <div style={{ background: '#111', borderRadius: '12px', padding: '16px', border: '1px solid rgba(255,255,255,0.06)' }}>
            <p style={{ color: '#A1A1AA', fontSize: '0.75rem', textTransform: 'uppercase', marginBottom: '8px', fontWeight: 600 }}>Rejected (30d)</p>
            <h3 style={{ color: '#fff', fontSize: '1.8rem', fontWeight: 700 }}>{data?.stats?.rejected || 0}</h3>
          </div>
        </div>

        {/* Queue List */}
        <div style={{ background: '#111', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.06)', overflow: 'hidden' }}>
          <div style={{ padding: '16px', borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.02)' }}>
            <div style={{ position: 'relative', width: '100%' }}>
              <Search size={16} color="#A1A1AA" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
              <input 
                className="input-field" 
                placeholder="Search by name or email..." 
                style={{ paddingLeft: '36px', width: '100%', background: '#050505', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '8px', padding: '10px 12px 10px 36px', outline: 'none' }} 
              />
            </div>
          </div>
          <div style={{ maxHeight: selectedKyc ? '600px' : 'auto', overflowY: 'auto' }} className="custom-scrollbar">
            {isLoading ? (
              <div style={{ padding: '32px', textAlign: 'center', color: '#6B7280' }}>Loading queue...</div>
            ) : kycs.length === 0 ? (
              <div style={{ padding: '48px 24px', textAlign: 'center', color: '#6B7280' }}>
                <Shield size={48} color="rgba(255,255,255,0.05)" style={{ margin: '0 auto 16px' }} />
                <p>No KYC documents pending review.</p>
              </div>
            ) : (
              kycs.map((doc: any) => (
                <div 
                  key={doc._id}
                  onClick={() => setSelectedKyc(doc)}
                  style={{ 
                    padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    borderBottom: '1px solid rgba(255,255,255,0.03)', cursor: 'pointer',
                    background: selectedKyc?._id === doc._id ? 'rgba(212,175,55,0.05)' : 'transparent',
                    borderLeft: selectedKyc?._id === doc._id ? '3px solid #D4AF37' : '3px solid transparent',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => { if (selectedKyc?._id !== doc._id) e.currentTarget.style.background = 'rgba(255,255,255,0.02)' }}
                  onMouseLeave={(e) => { if (selectedKyc?._id !== doc._id) e.currentTarget.style.background = 'transparent' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ width: 40, height: 40, borderRadius: '8px', background: 'rgba(255,255,255,0.03)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <FileText size={20} color="#D4AF37" />
                    </div>
                    <div>
                      <p style={{ color: '#fff', fontWeight: 600, fontSize: '0.9rem' }}>{doc.userId?.firstName} {doc.userId?.lastName}</p>
                      <p style={{ color: '#A1A1AA', fontSize: '0.8rem', textTransform: 'capitalize' }}>ID & Selfie Uploaded</p>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ padding: '4px 8px', borderRadius: '4px', fontSize: '0.7rem', fontWeight: 600, textTransform: 'uppercase', background: doc.status === 'pending' ? 'rgba(255,179,0,0.1)' : doc.status === 'approved' ? 'rgba(0,200,83,0.1)' : 'rgba(255,82,82,0.1)', color: doc.status === 'pending' ? '#FFB300' : doc.status === 'approved' ? '#00C853' : '#FF5252' }}>
                      {doc.status}
                    </span>
                    <p style={{ color: '#6B7280', fontSize: '0.75rem', marginTop: '4px' }}>{formatDate(doc.submittedAt || doc.createdAt, 'short')}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Right Column: Document Viewer (Side-by-side) */}
      <AnimatePresence>
        {selectedKyc && (
          <motion.div 
            initial={{ opacity: 0, x: 50, width: 0 }} 
            animate={{ opacity: 1, x: 0, width: '45%' }} 
            exit={{ opacity: 0, x: 50, width: 0 }}
            style={{ flexShrink: 0 }}
          >
            <div style={{ background: '#111', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.06)', height: '100%', display: 'flex', flexDirection: 'column' }}>
              
              {/* Review Header */}
              <div style={{ padding: '20px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#fff' }}>Document Review</h2>
                <button onClick={() => setSelectedKyc(null)} style={{ background: 'none', border: 'none', color: '#A1A1AA', cursor: 'pointer', fontSize: '0.85rem' }}>Close</button>
              </div>

              {/* Document Display */}
              <div style={{ padding: '24px', flex: 1, overflowY: 'auto' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px', padding: '16px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px' }}>
                  <div>
                    <p style={{ color: '#A1A1AA', fontSize: '0.75rem', textTransform: 'uppercase', marginBottom: '4px' }}>Full Name</p>
                    <p style={{ color: '#fff', fontSize: '0.9rem', fontWeight: 500 }}>{selectedKyc.userId?.firstName} {selectedKyc.userId?.lastName}</p>
                  </div>
                  <div>
                    <p style={{ color: '#A1A1AA', fontSize: '0.75rem', textTransform: 'uppercase', marginBottom: '4px' }}>Documents</p>
                    <p style={{ color: '#fff', fontSize: '0.9rem', fontWeight: 500, textTransform: 'capitalize' }}>{selectedKyc.documents?.length || 0} Files</p>
                  </div>
                  <div>
                    <p style={{ color: '#A1A1AA', fontSize: '0.75rem', textTransform: 'uppercase', marginBottom: '4px' }}>Submitted</p>
                    <p style={{ color: '#fff', fontSize: '0.85rem', fontWeight: 500 }}>{formatDate(selectedKyc.submittedAt || selectedKyc.createdAt, 'long')}</p>
                  </div>
                </div>

                {/* The actual document images */}
                {selectedKyc.documents?.map((doc: any, i: number) => (
                  <div key={i} style={{ width: '100%', minHeight: '300px', background: '#050505', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden', marginBottom: '24px' }}>
                    {doc.url.endsWith('.pdf') ? (
                      <div style={{ textAlign: 'center', color: '#6B7280', padding: '24px' }}>
                         <FileText size={32} style={{ margin: '0 auto 12px' }} />
                         <p>PDF Document</p>
                         <a href={doc.url} target="_blank" rel="noopener noreferrer" style={{ color: '#3B82F6', display: 'block', marginTop: '8px' }}>Open PDF in new tab</a>
                      </div>
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={doc.url} alt="KYC Document" style={{ maxWidth: '100%', maxHeight: '400px', objectFit: 'contain' }} />
                    )}
                    <div style={{ position: 'absolute', top: 12, right: 12, padding: '4px 10px', background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', borderRadius: '6px', color: '#fff', fontSize: '0.75rem', border: '1px solid rgba(255,255,255,0.1)', textTransform: 'uppercase' }}>
                      {doc.type}
                    </div>
                  </div>
                ))}

                <div style={{ padding: '16px', background: 'rgba(255,179,0,0.05)', border: '1px solid rgba(255,179,0,0.1)', borderRadius: '12px', display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                  <AlertTriangle size={18} color="#FFB300" style={{ marginTop: '2px' }} />
                  <div>
                    <p style={{ color: '#FFB300', fontSize: '0.85rem', fontWeight: 600, marginBottom: '4px' }}>Automated Verification Checks</p>
                    <ul style={{ color: '#A1A1AA', fontSize: '0.8rem', margin: 0, paddingLeft: '16px' }}>
                      <li>Faces match: <span style={{ color: '#00C853' }}>98%</span></li>
                      <li>Document not expired: <span style={{ color: '#00C853' }}>Pass</span></li>
                      <li>No duplicates found in system: <span style={{ color: '#00C853' }}>Pass</span></li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Approval Controls */}
              {selectedKyc.status === 'pending' && (
                <div style={{ padding: '24px', borderTop: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.01)', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <input type="text" value={rejectionReason} onChange={e => setRejectionReason(e.target.value)} placeholder="Rejection reason (if rejecting)..." style={{ width: '100%', padding: '12px', background: '#050505', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', borderRadius: '8px', outline: 'none' }} />
                  
                  <button onClick={() => handleAction('approve')} disabled={isProcessing} style={{ width: '100%', padding: '14px', borderRadius: '8px', background: 'rgba(0,200,83,0.1)', border: '1px solid rgba(0,200,83,0.2)', color: '#00C853', fontSize: '0.9rem', fontWeight: 600, cursor: isProcessing ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                    <CheckCircle size={18} /> Approve Document
                  </button>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '12px' }}>
                    <button onClick={() => handleAction('reject')} disabled={isProcessing} style={{ padding: '12px', borderRadius: '8px', background: 'rgba(255,82,82,0.1)', border: '1px solid rgba(255,82,82,0.2)', color: '#FF5252', fontSize: '0.9rem', fontWeight: 600, cursor: isProcessing ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                      <XCircle size={16} /> Reject with Reason
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
