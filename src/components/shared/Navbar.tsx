'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, ChevronDown, LogOut, LayoutDashboard, Settings } from 'lucide-react'
import { useQuery, useMutation } from '@tanstack/react-query'
import axios from 'axios'

interface NavUser {
  id: string
  firstName: string
  lastName: string
  email: string
  role: string
}

const publicNavItems = [
  { label: 'Programs', href: '/challenges' },
  { label: 'Rules', href: '/rules' },
  { label: 'FAQ', href: '/faq' },
  { label: 'Payouts', href: '/payout-proof' },
]

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [userDropdownOpen, setUserDropdownOpen] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    setIsOpen(false)
  }, [pathname])

  const { data: authData } = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: () => axios.get('/api/auth/me').then(r => r.data),
    retry: false,
    staleTime: 5 * 60 * 1000,
  })

  const user: NavUser | null = authData?.user || null

  const logoutMutation = useMutation({
    mutationFn: () => axios.post('/api/auth/logout'),
    onSuccess: () => { window.location.href = '/' },
  })

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + '/')

  return (
    <nav
      style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
        transition: 'all 0.3s ease',
        background: scrolled ? 'rgba(5,5,5,0.9)' : 'rgba(5,5,5,0.8)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(83,68,52,0.3)',
        boxShadow: scrolled ? '0 4px 30px rgba(0,0,0,0.4)' : 'none',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px', height: '80px', maxWidth: '1536px', margin: '0 auto' }}>
        {/* Logo */}
        <Link href="/" style={{ textDecoration: 'none' }}>
          <span style={{
            fontSize: '28px', fontWeight: 900, color: '#ffc174',
            letterSpacing: '-0.04em', fontFamily: 'Inter, sans-serif',
          }}>
            ELVARIS
          </span>
        </Link>

        {/* Desktop Nav */}
        <div style={{ display: 'flex', gap: '32px', alignItems: 'center' }} className="hidden md:flex">
          {publicNavItems.map(item => (
            <Link
              key={item.href}
              href={item.href}
              style={{
                fontSize: '14px', fontWeight: isActive(item.href) ? 700 : 500,
                color: isActive(item.href) ? '#ffc174' : '#d8c3ad',
                textDecoration: 'none', transition: 'color 0.3s',
                borderBottom: isActive(item.href) ? '2px solid #ffc174' : '2px solid transparent',
                paddingBottom: '2px',
              }}
              onMouseEnter={e => { if (!isActive(item.href)) (e.currentTarget as HTMLElement).style.color = '#ffc174' }}
              onMouseLeave={e => { if (!isActive(item.href)) (e.currentTarget as HTMLElement).style.color = '#d8c3ad' }}
            >
              {item.label}
            </Link>
          ))}
        </div>

        {/* CTA Area */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }} className="hidden md:flex">
          {user ? (
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setUserDropdownOpen(v => !v)}
                style={{
                  display: 'flex', alignItems: 'center', gap: '8px',
                  background: 'rgba(255,193,116,0.08)', border: '1px solid rgba(255,193,116,0.2)',
                  borderRadius: '8px', padding: '8px 14px', cursor: 'pointer', color: '#ffc174',
                  fontSize: '14px', fontWeight: 600,
                }}
              >
                <div style={{
                  width: 28, height: 28, borderRadius: '50%',
                  background: 'linear-gradient(135deg, #ffc174, #ffb95f)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '11px', fontWeight: 700, color: '#131313',
                }}>
                  {user.firstName[0]}{user.lastName[0]}
                </div>
                {user.firstName}
                <ChevronDown size={14} />
              </button>
              <AnimatePresence>
                {userDropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.96 }}
                    transition={{ duration: 0.15 }}
                    style={{
                      position: 'absolute', top: 'calc(100% + 8px)', right: 0,
                      background: '#111', border: '1px solid #222',
                      borderRadius: '12px', padding: '8px',
                      minWidth: '200px', boxShadow: '0 20px 40px rgba(0,0,0,0.8)',
                      zIndex: 100,
                    }}
                  >
                    <div style={{ padding: '10px 14px', borderBottom: '1px solid #1a1a1a', marginBottom: '8px' }}>
                      <p style={{ fontWeight: 600, color: '#fff', fontSize: '0.9rem' }}>{user.firstName} {user.lastName}</p>
                      <p style={{ fontSize: '0.75rem', color: '#6B7280' }}>{user.email}</p>
                    </div>
                    {[
                      { icon: LayoutDashboard, label: 'Dashboard', href: '/dashboard' },
                      ...(user.role === 'admin' ? [{ icon: Settings, label: 'Admin Panel', href: '/admin' }] : []),
                    ].map(item => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setUserDropdownOpen(false)}
                        style={{
                          display: 'flex', alignItems: 'center', gap: '10px',
                          padding: '10px 14px', borderRadius: '8px',
                          color: '#9CA3AF', fontSize: '0.875rem', textDecoration: 'none',
                        }}
                      >
                        <item.icon size={15} />
                        {item.label}
                      </Link>
                    ))}
                    <div style={{ borderTop: '1px solid #1a1a1a', marginTop: '8px', paddingTop: '8px' }}>
                      <button
                        onClick={() => logoutMutation.mutate()}
                        style={{
                          display: 'flex', alignItems: 'center', gap: '10px', width: '100%',
                          padding: '10px 14px', borderRadius: '8px', border: 'none',
                          background: 'none', cursor: 'pointer',
                          color: '#FF5252', fontSize: '0.875rem',
                        }}
                      >
                        <LogOut size={15} />
                        Sign Out
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <>
              <Link
                href="/login"
                style={{
                  color: '#e5e2e1', fontSize: '11px', fontWeight: 600,
                  letterSpacing: '0.05em', textDecoration: 'none',
                  transition: 'color 0.3s',
                }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = '#ffc174'}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = '#e5e2e1'}
              >
                Sign In
              </Link>
              <Link
                href="/challenges"
                style={{
                  background: 'linear-gradient(135deg, #ffc174, #ffb95f)',
                  color: '#131313', padding: '8px 24px', borderRadius: '4px',
                  fontSize: '11px', fontWeight: 600, letterSpacing: '0.05em',
                  textDecoration: 'none', boxShadow: '0 0 15px rgba(255,193,116,0.15)',
                  transition: 'all 0.3s', display: 'inline-block',
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLElement).style.boxShadow = '0 0 25px rgba(255,193,116,0.3)'
                  ;(e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)'
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLElement).style.boxShadow = '0 0 15px rgba(255,193,116,0.15)'
                  ;(e.currentTarget as HTMLElement).style.transform = 'translateY(0)'
                }}
              >
                Start Challenge
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="md:hidden"
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ffc174', padding: '8px' }}
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            style={{
              background: '#0a0a0a', borderTop: '1px solid rgba(83,68,52,0.3)',
              overflow: 'hidden',
            }}
          >
            <div style={{ padding: '16px 24px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {publicNavItems.map(item => (
                <Link
                  key={item.href}
                  href={item.href}
                  style={{
                    display: 'block', padding: '12px', borderRadius: '8px',
                    color: isActive(item.href) ? '#ffc174' : '#d8c3ad',
                    fontSize: '0.95rem', fontWeight: isActive(item.href) ? 700 : 500,
                    textDecoration: 'none',
                  }}
                >
                  {item.label}
                </Link>
              ))}
              <div style={{ borderTop: '1px solid #1a1a1a', marginTop: '8px', paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {user ? (
                  <>
                    <Link href="/dashboard" style={{ textAlign: 'center', display: 'block', padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,193,116,0.5)', color: '#ffc174', textDecoration: 'none' }}>Dashboard</Link>
                    <button onClick={() => logoutMutation.mutate()} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #FF5252', background: 'none', color: '#FF5252', cursor: 'pointer' }}>Sign Out</button>
                  </>
                ) : (
                  <>
                    <Link href="/login" style={{ textAlign: 'center', display: 'block', padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', color: '#e5e2e1', textDecoration: 'none' }}>Sign In</Link>
                    <Link href="/challenges" style={{ textAlign: 'center', display: 'block', padding: '10px', borderRadius: '8px', background: 'linear-gradient(135deg, #ffc174, #ffb95f)', color: '#131313', textDecoration: 'none', fontWeight: 700 }}>Start Challenge</Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  )
}
