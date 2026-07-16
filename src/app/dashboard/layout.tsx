'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, TrendingUp, Wallet, BarChart3,
  DollarSign, Award, Shield, Users, Bell, MessageSquare,
  Settings, LogOut, Menu, X, ChevronRight, Search, User as UserIcon, LifeBuoy
} from 'lucide-react'
import { useQuery, useMutation } from '@tanstack/react-query'
import axios from 'axios'

const sidebarSections = [
  {
    title: 'Overview',
    items: [
      { icon: LayoutDashboard, label: 'Command Center', href: '/dashboard' },
    ]
  },
  {
    title: 'Trading',
    items: [
      { icon: TrendingUp, label: 'My Challenges', href: '/dashboard/challenges' },
      { icon: Wallet, label: 'Funded Accounts', href: '/dashboard/funded' },
    ]
  },
  {
    title: 'Analytics',
    items: [
      { icon: BarChart3, label: 'Performance', href: '/dashboard/analytics' },
    ]
  },
  {
    title: 'Finance',
    items: [
      { icon: DollarSign, label: 'Payouts', href: '/dashboard/payouts' },
    ]
  },
  {
    title: 'Community & Rewards',
    items: [
      { icon: Award, label: 'Certificates', href: '/dashboard/certificates' },
      { icon: Users, label: 'Referrals', href: '/dashboard/referrals' },
    ]
  },
  {
    title: 'Account & Security',
    items: [
      { icon: Shield, label: 'KYC Verification', href: '/dashboard/kyc' },
      { icon: Settings, label: 'Settings', href: '/dashboard/settings' },
    ]
  },
  {
    title: 'Support',
    items: [
      { icon: MessageSquare, label: 'Helpdesk', href: '/dashboard/support' },
    ]
  }
]

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const pathname = usePathname()
  const router = useRouter()

  const { data: authData } = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: () => axios.get('/api/auth/me').then(r => r.data),
    retry: false,
  })

  const user = authData?.user

  const logoutMutation = useMutation({
    mutationFn: () => axios.post('/api/auth/logout'),
    onSuccess: () => router.push('/'),
  })

  const isActive = (href: string) => {
    if (href === '/dashboard') return pathname === '/dashboard'
    return pathname.startsWith(href)
  }

  const SidebarContent = () => (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#050505' }}>
      {/* Logo */}
      <div style={{ padding: '24px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <Link href="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: 32, height: 32, borderRadius: '8px',
            background: 'linear-gradient(135deg, #D4AF37 0%, #F3E5AB 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '16px', fontWeight: 800, color: '#050505',
          }}>
            E
          </div>
          <span style={{ fontSize: '1.25rem', fontWeight: 800, color: '#fff', letterSpacing: '2px' }}>ELVARIS</span>
        </Link>
      </div>

      {/* Navigation Items */}
      <div style={{ flex: 1, padding: '24px 16px', overflowY: 'auto' }}>
        {sidebarSections.map((section, idx) => (
          <div key={idx} style={{ marginBottom: '24px' }}>
            <p style={{ color: '#6B7280', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '12px', paddingLeft: '12px' }}>
              {section.title}
            </p>
            {section.items.map(item => {
              const Icon = item.icon
              const active = isActive(item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '12px',
                    padding: '10px 12px', borderRadius: '8px', marginBottom: '4px',
                    background: active ? 'rgba(212,175,55,0.1)' : 'transparent',
                    color: active ? '#D4AF37' : '#A1A1AA',
                    fontSize: '0.9rem', fontWeight: active ? 600 : 500,
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={(e) => {
                    if (!active) {
                      e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
                      e.currentTarget.style.color = '#fff';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!active) {
                      e.currentTarget.style.background = 'transparent';
                      e.currentTarget.style.color = '#A1A1AA';
                    }
                  }}
                >
                  <Icon size={18} />
                  <span style={{ flex: 1 }}>{item.label}</span>
                  {active && <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#D4AF37' }} />}
                </Link>
              )
            })}
          </div>
        ))}
      </div>

      {/* User Info & Actions */}
      <div style={{ padding: '24px 16px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
        <button
          onClick={() => logoutMutation.mutate()}
          style={{
            display: 'flex', alignItems: 'center', gap: '12px', width: '100%',
            padding: '12px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)',
            background: 'transparent', cursor: 'pointer', color: '#A1A1AA', fontSize: '0.9rem', fontWeight: 500,
            transition: 'all 0.2s'
          }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,82,82,0.1)'; e.currentTarget.style.color = '#FF5252'; e.currentTarget.style.borderColor = 'rgba(255,82,82,0.2)'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#A1A1AA'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.05)'; }}
        >
          <LogOut size={18} />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  )

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#0A0A0A' }}>
      <style dangerouslySetInnerHTML={{__html: `
        @media (min-width: 1024px) {
          .trader-main-workspace { margin-left: 280px !important; }
        }
        .trader-content-padding { padding: 16px; }
        @media (min-width: 768px) { .trader-content-padding { padding: 24px; } }
        @media (min-width: 1024px) { .trader-content-padding { padding: 32px; } }
      `}} />

      {/* Desktop Sidebar */}
      <div
        className="hidden lg:flex"
        style={{
          width: '280px', flexShrink: 0,
          background: '#050505', borderRight: '1px solid rgba(255,255,255,0.05)',
          position: 'fixed', top: 0, left: 0, bottom: 0, zIndex: 50,
          flexDirection: 'column',
        }}
      >
        <SidebarContent />
      </div>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', zIndex: 100 }}
              className="lg:hidden"
            />
            <motion.div
              initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              style={{ position: 'fixed', top: 0, left: 0, bottom: 0, width: '280px', background: '#050505', zIndex: 101, borderRight: '1px solid rgba(255,255,255,0.05)' }}
              className="lg:hidden"
            >
              <SidebarContent />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main Workspace */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }} className="trader-main-workspace">
        
        {/* Top Command Bar */}
        <header style={{ 
          height: '72px', borderBottom: '1px solid rgba(255,255,255,0.05)', background: 'rgba(10,10,10,0.8)', 
          backdropFilter: 'blur(12px)', position: 'sticky', top: 0, zIndex: 40, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px' 
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <button className="lg:hidden" onClick={() => setSidebarOpen(true)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}>
              <Menu size={24} />
            </button>
            <div className="hidden md:flex" style={{ alignItems: 'center', background: '#111', borderRadius: '8px', padding: '8px 16px', border: '1px solid rgba(255,255,255,0.05)', width: '300px' }}>
              <Search size={16} color="#6B7280" />
              <input type="text" placeholder="Search commands, accounts..." style={{ background: 'transparent', border: 'none', outline: 'none', color: '#fff', fontSize: '0.875rem', width: '100%', marginLeft: '12px' }} />
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <kbd style={{ background: '#222', padding: '2px 6px', borderRadius: '4px', fontSize: '0.7rem', color: '#A1A1AA', fontFamily: 'monospace' }}>⌘</kbd>
                <kbd style={{ background: '#222', padding: '2px 6px', borderRadius: '4px', fontSize: '0.7rem', color: '#A1A1AA', fontFamily: 'monospace' }}>K</kbd>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <div className="hidden md:flex" style={{ alignItems: 'center', gap: '16px', borderRight: '1px solid rgba(255,255,255,0.1)', paddingRight: '20px' }}>
              <div style={{ textAlign: 'right' }}>
                <p style={{ color: '#6B7280', fontSize: '0.7rem', textTransform: 'uppercase', fontWeight: 600 }}>Active Account</p>
                <p style={{ color: '#fff', fontSize: '0.85rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#00C853' }} /> #948210
                </p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={{ color: '#6B7280', fontSize: '0.7rem', textTransform: 'uppercase', fontWeight: 600 }}>Balance</p>
                <p style={{ color: '#D4AF37', fontSize: '0.9rem', fontWeight: 700 }}>$102,450.00</p>
              </div>
            </div>

            <button style={{ position: 'relative', background: 'none', border: 'none', color: '#A1A1AA', cursor: 'pointer', transition: 'color 0.2s' }} onMouseEnter={e => e.currentTarget.style.color = '#fff'} onMouseLeave={e => e.currentTarget.style.color = '#A1A1AA'}>
              <Bell size={20} />
              <span style={{ position: 'absolute', top: -2, right: -2, width: 8, height: 8, background: '#FF5252', borderRadius: '50%', border: '2px solid #0A0A0A' }} />
            </button>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
              <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#111', border: '1px solid rgba(212,175,55,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <UserIcon size={16} color="#D4AF37" />
              </div>
              <div className="hidden sm:block">
                <p style={{ color: '#fff', fontSize: '0.85rem', fontWeight: 600 }}>{user?.firstName || 'Trader'}</p>
                <p style={{ color: '#00C853', fontSize: '0.75rem', fontWeight: 500 }}>Funded</p>
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main style={{ flex: 1, overflowX: 'hidden' }} className="trader-content-padding">
          <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
