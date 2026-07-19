'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, Users, User, Briefcase, TrendingUp, ShoppingCart,
  CreditCard, DollarSign, Shield, Headphones, BookOpen,
  GitBranch, Tag, Bell, BarChart3, Settings, FileText,
  LogOut, Menu, X, ChevronRight, AlertTriangle, Search, Activity, Command, CheckCircle2
} from 'lucide-react'
import { useMutation, useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { formatCurrency } from '@/lib/utils'

const adminNavItems = [
  { section: 'Dashboard' },
  { icon: LayoutDashboard, label: 'Overview', href: '/admin' },
  { icon: BarChart3, label: 'Analytics', href: '/admin/analytics' },

  { section: 'Operations' },
  { icon: Users, label: 'Users', href: '/admin/users' },
  { icon: Briefcase, label: 'Accounts', href: '/admin/accounts' },
  { icon: TrendingUp, label: 'Challenges', href: '/admin/challenges' },
  { icon: ShoppingCart, label: 'Orders', href: '/admin/orders' },

  { section: 'Finance' },
  { icon: DollarSign, label: 'Revenue', href: '/admin/revenue' },
  { icon: CreditCard, label: 'Payments', href: '/admin/payments' },
  { icon: DollarSign, label: 'Payouts', href: '/admin/payouts' },
  { icon: Tag, label: 'Coupons', href: '/admin/coupons' },

  { section: 'Compliance' },
  { icon: Shield, label: 'KYC', href: '/admin/kyc' },
  { icon: AlertTriangle, label: 'Violations', href: '/admin/violations' },

  { section: 'Marketing' },
  { icon: GitBranch, label: 'Referrals', href: '/admin/referrals' },
  { icon: Users, label: 'Affiliates', href: '/admin/affiliates' },
  { icon: BookOpen, label: 'Blog', href: '/admin/blog' },

  { section: 'Support' },
  { icon: Headphones, label: 'Tickets', href: '/admin/support' },

  { section: 'System' },
  { icon: Bell, label: 'Notifications', href: '/admin/notifications' },
  { icon: FileText, label: 'Audit Logs', href: '/admin/audit-logs' },
  { icon: Settings, label: 'Settings', href: '/admin/settings' },
]

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const pathname = usePathname()
  const router = useRouter()

  const { data: stats } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: () => axios.get('/api/admin/stats').then(r => r.data),
    refetchInterval: 60000
  })

  const logoutMutation = useMutation({
    mutationFn: () => axios.post('/api/auth/logout'),
    onSuccess: () => router.push('/'),
  })

  const isActive = (href: string) => {
    if (href === '/admin') return pathname === '/admin'
    return pathname.startsWith(href)
  }

  const SidebarContent = () => (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Premium Logo Area */}
      <div style={{ padding: '24px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{
          width: 36, height: 36, borderRadius: '10px',
          background: 'linear-gradient(135deg, #D4AF37, #F5D76E)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 4px 12px rgba(212,175,55,0.2)'
        }}>
          <span style={{ fontSize: '18px', fontWeight: 800, color: '#050505' }}>E</span>
        </div>
        <div>
          <span style={{ fontSize: '1rem', fontWeight: 800, color: '#fff', letterSpacing: '1px', display: 'block' }}>ELVARIS</span>
          <span style={{ fontSize: '0.7rem', color: '#A1A1AA', textTransform: 'uppercase', letterSpacing: '2px' }}>Admin Console</span>
        </div>
      </div>

      {/* Navigation */}
      <nav style={{ flex: 1, padding: '24px 16px', overflowY: 'auto' }} className="custom-scrollbar">
        {adminNavItems.map((item, i) => {
          if ('section' in item && item.section) {
            return (
              <p key={`section-${i}`} style={{
                fontSize: '0.65rem', fontWeight: 700, color: '#A1A1AA',
                textTransform: 'uppercase', letterSpacing: '0.1em',
                padding: '16px 12px 8px', marginTop: i === 0 ? 0 : '8px'
              }}>
                {item.section}
              </p>
            )
          }

          if (!item.icon || !item.href) return null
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
                background: active ? '#111111' : 'transparent',
                border: active ? '1px solid rgba(255,255,255,0.06)' : '1px solid transparent',
                color: active ? '#fff' : '#A1A1AA',
                fontSize: '0.875rem', fontWeight: active ? 500 : 400,
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => {
                if (!active) {
                  e.currentTarget.style.color = '#fff'
                  e.currentTarget.style.background = 'rgba(255,255,255,0.02)'
                }
              }}
              onMouseLeave={(e) => {
                if (!active) {
                  e.currentTarget.style.color = '#A1A1AA'
                  e.currentTarget.style.background = 'transparent'
                }
              }}
            >
              <Icon size={18} color={active ? '#D4AF37' : 'currentColor'} />
              <span style={{ flex: 1 }}>{item.label}</span>
              {active && <div style={{ width: 4, height: 4, borderRadius: '50%', background: '#D4AF37' }} />}
            </Link>
          )
        })}
      </nav>

      {/* User Profile / Logout */}
      <div style={{ padding: '24px 16px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <button
          onClick={() => logoutMutation.mutate()}
          style={{
            display: 'flex', alignItems: 'center', gap: '12px', width: '100%',
            padding: '12px', borderRadius: '8px', border: 'none',
            background: 'rgba(255,82,82,0.1)', cursor: 'pointer', color: '#FF5252',
            fontSize: '0.875rem', fontWeight: 500, transition: 'all 0.2s'
          }}
          onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,82,82,0.15)'}
          onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255,82,82,0.1)'}
        >
          <LogOut size={18} />
          Sign Out
        </button>
      </div>
    </div>
  )

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#050505', color: '#fff', fontFamily: 'Inter, sans-serif' }}>
      
      {/* Sidebar - 280px Fixed */}
      <div
        className="hidden lg:flex"
        style={{
          width: '280px', flexShrink: 0,
          background: '#0A0A0A', borderRight: '1px solid rgba(255,255,255,0.06)',
          position: 'fixed', top: 0, left: 0, bottom: 0, zIndex: 50,
          flexDirection: 'column',
        }}
      >
        <SidebarContent />
      </div>

      {/* Mobile overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              style={{ position: 'fixed', inset: 0, background: 'rgba(5,5,5,0.8)', backdropFilter: 'blur(4px)', zIndex: 100 }}
              className="lg:hidden"
            />
            <motion.div
              initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              style={{
                position: 'fixed', top: 0, left: 0, bottom: 0, width: '280px',
                background: '#0A0A0A', zIndex: 101, borderRight: '1px solid rgba(255,255,255,0.06)',
              }}
              className="lg:hidden"
            >
              <SidebarContent />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main Workspace */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }} className="admin-main-workspace">
        <style dangerouslySetInnerHTML={{__html: `
          @media (min-width: 1024px) {
            .admin-main-workspace {
              margin-left: 280px !important;
            }
          }
        `}} />
        
        {/* Top Command Bar */}
        <header style={{
          height: '72px', borderBottom: '1px solid rgba(255,255,255,0.06)',
          background: 'rgba(5,5,5,0.8)', backdropFilter: 'blur(20px)',
          position: 'sticky', top: 0, zIndex: 40,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '0 32px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '24px', flex: 1 }}>
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden" style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}>
              <Menu size={24} />
            </button>
            
            {/* Global Search */}
            <div style={{ position: 'relative', width: '100%', maxWidth: '400px' }} className="hidden md:block">
              <Search size={18} color="#A1A1AA" style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }} />
              <input 
                placeholder="Search users, orders, accounts..." 
                style={{
                  width: '100%', background: '#111111', border: '1px solid rgba(255,255,255,0.06)',
                  borderRadius: '8px', padding: '10px 16px 10px 44px', color: '#fff', fontSize: '0.875rem',
                  outline: 'none', transition: 'border-color 0.2s'
                }}
                onFocus={(e) => e.target.style.borderColor = 'rgba(212,175,55,0.5)'}
                onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.06)'}
              />
              <div style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', display: 'flex', alignItems: 'center', gap: '4px', color: '#A1A1AA', fontSize: '0.75rem', background: '#171717', padding: '2px 6px', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.1)' }}>
                <Command size={12} /> K
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
            {/* Quick Stats */}
            <div className="hidden xl:flex items-center gap-6" style={{ borderRight: '1px solid rgba(255,255,255,0.06)', paddingRight: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#00C853', boxShadow: '0 0 10px #00C853' }} />
                <span style={{ color: '#A1A1AA', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>System Operational</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Activity size={16} color="#D4AF37" />
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '0.7rem', color: '#A1A1AA', lineHeight: 1 }}>Live Traders</span>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#fff', lineHeight: 1, marginTop: '2px' }}>{stats?.totalUsers ? (stats.totalUsers * 0.4).toFixed(0) : 0}</span>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <DollarSign size={16} color="#00C853" />
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '0.7rem', color: '#A1A1AA', lineHeight: 1 }}>Monthly Revenue</span>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#fff', lineHeight: 1, marginTop: '2px' }}>{formatCurrency(stats?.totalRevenue || 0)}</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <button style={{ background: 'none', border: 'none', color: '#A1A1AA', cursor: 'pointer', position: 'relative' }}>
                <Bell size={20} />
                <div style={{ position: 'absolute', top: -2, right: -2, width: 8, height: 8, borderRadius: '50%', background: '#FF5252' }} />
              </button>
              <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#111111', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                <User size={18} color="#D4AF37" />
              </div>
            </div>
          </div>
        </header>

        {/* Content Area - 12 Column Grid Container */}
        <main style={{ flex: 1, overflowX: 'hidden' }} className="admin-content-padding">
          <style dangerouslySetInnerHTML={{__html: `
            .admin-content-padding { padding: 16px; }
            @media (min-width: 768px) { .admin-content-padding { padding: 24px; } }
            @media (min-width: 1024px) { .admin-content-padding { padding: 32px; } }
          `}} />
          <div style={{ maxWidth: '1600px', margin: '0 auto', overflowX: 'hidden' }}>
            {children}
          </div>
        </main>
        
      </div>
    </div>
  )
}
