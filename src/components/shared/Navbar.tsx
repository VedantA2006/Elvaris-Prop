'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, ChevronDown, User, LogOut, LayoutDashboard, Settings } from 'lucide-react'
import { useQuery, useMutation } from '@tanstack/react-query'
import axios from 'axios'

const navItems = [
  { label: 'Challenges', href: '/challenges' },
  {
    label: 'Learn',
    items: [
      { label: 'How It Works', href: '/how-it-works' },
      { label: 'Trading Rules', href: '/rules' },
      { label: 'Payout Proof', href: '/payout-proof' },
      { label: 'FAQ', href: '/faq' },
    ],
  },
  { label: 'Blog', href: '/blog' },
  { label: 'Leaderboard', href: '/leaderboard' },
  { label: 'About', href: '/about' },
]

interface User {
  id: string
  firstName: string
  lastName: string
  email: string
  role: string
  avatar?: string
}

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState<string | null>(null)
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

  const user: User | null = authData?.user || null

  const logoutMutation = useMutation({
    mutationFn: () => axios.post('/api/auth/logout'),
    onSuccess: () => {
      window.location.href = '/'
    },
  })

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + '/')

  return (
    <nav
      style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
        transition: 'all 0.3s ease',
        background: scrolled
          ? 'rgba(10,10,10,0.95)'
          : 'transparent',
        backdropFilter: scrolled ? 'blur(20px)' : 'none',
        borderBottom: scrolled ? '1px solid #1a1a1a' : 'none',
      }}
    >
      <div className="container">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '72px' }}>
          {/* Logo */}
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}>
            <div style={{
              width: 36, height: 36, borderRadius: '10px',
              background: 'linear-gradient(135deg, #D4AF37, #E6C66A)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '16px', fontWeight: 800, color: '#0A0A0A',
            }}>
              E
            </div>
            <span style={{ fontSize: '1.4rem', fontWeight: 800, color: '#fff', letterSpacing: '2px' }}>
              ELVARIS
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }} className="hidden lg:flex">
            {navItems.map(item => (
              <div key={item.label} style={{ position: 'relative' }}>
                {item.items ? (
                  <button
                    style={{
                      background: 'none', border: 'none', cursor: 'pointer',
                      display: 'flex', alignItems: 'center', gap: '4px',
                      padding: '8px 12px', borderRadius: '8px',
                      color: dropdownOpen === item.label ? '#D4AF37' : '#9CA3AF',
                      fontSize: '0.9rem', fontWeight: 500,
                      transition: 'color 0.2s',
                    }}
                    onMouseEnter={() => setDropdownOpen(item.label)}
                    onMouseLeave={() => setDropdownOpen(null)}
                  >
                    {item.label}
                    <ChevronDown size={14} style={{
                      transform: dropdownOpen === item.label ? 'rotate(180deg)' : 'rotate(0)',
                      transition: 'transform 0.2s',
                    }} />
                  </button>
                ) : (
                  <Link
                    href={item.href!}
                    style={{
                      padding: '8px 12px', borderRadius: '8px',
                      color: isActive(item.href!) ? '#D4AF37' : '#9CA3AF',
                      fontSize: '0.9rem', fontWeight: 500,
                      transition: 'color 0.2s',
                      display: 'block',
                    }}
                  >
                    {item.label}
                  </Link>
                )}

                {/* Dropdown */}
                {item.items && dropdownOpen === item.label && (
                  <div
                    style={{
                      position: 'absolute', top: '100%', left: '50%', transform: 'translateX(-50%)',
                      background: '#111', border: '1px solid #222',
                      borderRadius: '12px', padding: '8px',
                      minWidth: '200px', boxShadow: '0 20px 40px rgba(0,0,0,0.6)',
                      zIndex: 100,
                    }}
                    onMouseEnter={() => setDropdownOpen(item.label)}
                    onMouseLeave={() => setDropdownOpen(null)}
                  >
                    {item.items.map(subItem => (
                      <Link
                        key={subItem.href}
                        href={subItem.href}
                        style={{
                          display: 'block', padding: '10px 14px', borderRadius: '8px',
                          color: '#9CA3AF', fontSize: '0.9rem',
                          transition: 'all 0.15s',
                        }}
                        onMouseEnter={e => {
                          (e.currentTarget as HTMLElement).style.background = '#1a1a1a'
                          ;(e.currentTarget as HTMLElement).style.color = '#fff'
                        }}
                        onMouseLeave={e => {
                          (e.currentTarget as HTMLElement).style.background = 'transparent'
                          ;(e.currentTarget as HTMLElement).style.color = '#9CA3AF'
                        }}
                      >
                        {subItem.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* CTA Buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }} className="hidden lg:flex">
            {user ? (
              <div style={{ position: 'relative' }}>
                <button
                  onClick={() => setDropdownOpen(dropdownOpen === 'user' ? null : 'user')}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '8px',
                    background: '#1a1a1a', border: '1px solid #2a2a2a',
                    borderRadius: '10px', padding: '8px 14px', cursor: 'pointer',
                    color: '#fff',
                  }}
                >
                  <div style={{
                    width: 28, height: 28, borderRadius: '50%',
                    background: 'linear-gradient(135deg, #D4AF37, #E6C66A)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '0.75rem', fontWeight: 700, color: '#0A0A0A',
                  }}>
                    {user.firstName[0]}{user.lastName[0]}
                  </div>
                  <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>{user.firstName}</span>
                  <ChevronDown size={14} color="#9CA3AF" />
                </button>

                <AnimatePresence>
                  {dropdownOpen === 'user' && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      transition={{ duration: 0.15 }}
                      style={{
                        position: 'absolute', top: 'calc(100% + 8px)', right: 0,
                        background: '#111', border: '1px solid #222',
                        borderRadius: '12px', padding: '8px',
                        minWidth: '200px', boxShadow: '0 20px 40px rgba(0,0,0,0.6)',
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
                          onClick={() => setDropdownOpen(null)}
                          style={{
                            display: 'flex', alignItems: 'center', gap: '10px',
                            padding: '10px 14px', borderRadius: '8px',
                            color: '#9CA3AF', fontSize: '0.875rem',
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
                <Link href="/login" className="btn-ghost" style={{ fontSize: '0.875rem', padding: '8px 18px' }}>
                  Log In
                </Link>
                <Link href="/register" className="btn-primary" style={{ fontSize: '0.875rem', padding: '8px 18px' }}>
                  Get Funded
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="lg:hidden"
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#fff', padding: '8px' }}
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            style={{
              background: '#0A0A0A', borderTop: '1px solid #1a1a1a',
              overflow: 'hidden',
            }}
          >
            <div style={{ padding: '16px 24px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {navItems.map(item => (
                <div key={item.label}>
                  {item.items ? (
                    <>
                      <p style={{ color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', padding: '12px 0 6px' }}>
                        {item.label}
                      </p>
                      {item.items.map(sub => (
                        <Link key={sub.href} href={sub.href} style={{ display: 'block', padding: '10px 12px', color: '#9CA3AF', fontSize: '0.9rem', borderRadius: '8px' }}>
                          {sub.label}
                        </Link>
                      ))}
                    </>
                  ) : (
                    <Link href={item.href!} style={{ display: 'block', padding: '12px', color: isActive(item.href!) ? '#D4AF37' : '#9CA3AF', fontSize: '0.95rem', fontWeight: 500, borderRadius: '8px' }}>
                      {item.label}
                    </Link>
                  )}
                </div>
              ))}
              <div style={{ borderTop: '1px solid #1a1a1a', marginTop: '8px', paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {user ? (
                  <>
                    <Link href="/dashboard" className="btn-secondary" style={{ textAlign: 'center' }}>Dashboard</Link>
                    <button onClick={() => logoutMutation.mutate()} className="btn-ghost" style={{ width: '100%', color: '#FF5252', borderColor: '#FF5252' }}>Sign Out</button>
                  </>
                ) : (
                  <>
                    <Link href="/login" className="btn-ghost" style={{ textAlign: 'center' }}>Log In</Link>
                    <Link href="/register" className="btn-primary" style={{ textAlign: 'center' }}>Get Funded</Link>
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
