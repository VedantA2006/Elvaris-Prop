'use client'

import Link from 'next/link'
import { MessageCircle } from 'lucide-react'
import { FaTwitter, FaYoutube, FaInstagram, FaLinkedin } from 'react-icons/fa'

const footerLinks = {
  'Platform': [
    { label: 'Challenges', href: '/challenges' },
    { label: 'Pricing', href: '/#pricing' },
    { label: 'Payout Proof', href: '/payout-proof' },
    { label: 'Leaderboard', href: '/leaderboard' },
    { label: 'Certificates', href: '/certificates' },
  ],
  'Company': [
    { label: 'About Us', href: '/about' },
    { label: 'Blog', href: '/blog' },
    { label: 'Affiliate Program', href: '/affiliate' },
    { label: 'Careers', href: '/careers' },
    { label: 'Contact', href: '/contact' },
  ],
  'Support': [
    { label: 'Help Center', href: '/help' },
    { label: 'FAQ', href: '/faq' },
    { label: 'Discord Community', href: '/discord' },
    { label: 'Submit Ticket', href: '/dashboard/support' },
    { label: 'Status', href: '/status' },
  ],
  'Legal': [
    { label: 'Terms & Conditions', href: '/legal/terms' },
    { label: 'Privacy Policy', href: '/legal/privacy' },
    { label: 'Risk Disclosure', href: '/legal/risk' },
    { label: 'Refund Policy', href: '/legal/refund' },
    { label: 'AML Policy', href: '/legal/aml' },
  ],
}

const socialLinks = [
  { icon: FaTwitter, href: 'https://twitter.com/ElvarisTrading', label: 'Twitter' },
  { icon: FaYoutube, href: 'https://youtube.com/@ElvarisTrading', label: 'YouTube' },
  { icon: FaInstagram, href: 'https://instagram.com/ElvarisTrading', label: 'Instagram' },
  { icon: MessageCircle, href: '/discord', label: 'Discord' },
  { icon: FaLinkedin, href: 'https://linkedin.com/company/elvaris', label: 'LinkedIn' },
]

export default function Footer() {
  return (
    <footer style={{ background: '#0A0A0A', borderTop: '1px solid #1a1a1a' }}>
      <div className="container" style={{ padding: '80px 24px 40px' }}>
        {/* Top row */}
        <div className="grid lg:grid-cols-6 gap-12" style={{ marginBottom: '60px' }}>
          {/* Brand column */}
          <div style={{ gridColumn: 'span 2' }}>
            <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
              <div style={{
                width: 40, height: 40, borderRadius: '12px',
                background: 'linear-gradient(135deg, #D4AF37, #E6C66A)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '18px', fontWeight: 800, color: '#0A0A0A',
              }}>
                E
              </div>
              <span style={{ fontSize: '1.6rem', fontWeight: 800, color: '#fff', letterSpacing: '3px' }}>ELVARIS</span>
            </Link>
            <p style={{ fontSize: '0.9rem', color: '#6B7280', lineHeight: 1.7, marginBottom: '24px', maxWidth: '280px' }}>
              Elite proprietary trading firm empowering traders worldwide with institutional-grade infrastructure and capital.
            </p>

            {/* Social links */}
            <div style={{ display: 'flex', gap: '8px' }}>
              {socialLinks.map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    width: 36, height: 36, borderRadius: '10px',
                    background: '#111', border: '1px solid #222',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: '#6B7280', transition: 'all 0.2s',
                  }}
                  onMouseEnter={e => {
                    (e.currentTarget as HTMLElement).style.borderColor = '#D4AF37'
                    ;(e.currentTarget as HTMLElement).style.color = '#D4AF37'
                  }}
                  onMouseLeave={e => {
                    (e.currentTarget as HTMLElement).style.borderColor = '#222'
                    ;(e.currentTarget as HTMLElement).style.color = '#6B7280'
                  }}
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <p style={{ fontWeight: 700, color: '#fff', marginBottom: '16px', fontSize: '0.85rem', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                {category}
              </p>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {links.map(link => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      style={{ fontSize: '0.875rem', color: '#6B7280', transition: 'color 0.2s' }}
                      onMouseEnter={e => (e.currentTarget.style.color = '#D4AF37')}
                      onMouseLeave={e => (e.currentTarget.style.color = '#6B7280')}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Disclaimer */}
        <div style={{
          padding: '24px', borderRadius: '12px', marginBottom: '40px',
          background: '#111', border: '1px solid #1a1a1a',
        }}>
          <p style={{ fontSize: '0.78rem', color: '#4B5563', lineHeight: 1.6, textAlign: 'center' }}>
            <strong style={{ color: '#6B7280' }}>Risk Disclosure:</strong>{' '}
            Trading financial instruments involves substantial risk of loss and is not suitable for all investors. Elvaris is a proprietary trading firm offering simulated funded accounts. Past performance is not indicative of future results. The challenge fees are non-refundable. Please read our full{' '}
            <Link href="/legal/risk" style={{ color: '#D4AF37' }}>Risk Disclosure</Link>{' '}
            before participating.
          </p>
        </div>

        {/* Bottom bar */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          flexWrap: 'wrap', gap: '16px',
          paddingTop: '24px', borderTop: '1px solid #1a1a1a',
        }}>
          <p style={{ fontSize: '0.82rem', color: '#4B5563' }}>
            © {new Date().getFullYear()} Elvaris. All rights reserved.
          </p>
          <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
            {['Terms', 'Privacy', 'Cookies', 'GDPR'].map(item => (
              <Link
                key={item}
                href={`/legal/${item.toLowerCase()}`}
                style={{ fontSize: '0.82rem', color: '#4B5563', transition: 'color 0.2s' }}
                onMouseEnter={e => (e.currentTarget.style.color = '#9CA3AF')}
                onMouseLeave={e => (e.currentTarget.style.color = '#4B5563')}
              >
                {item}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
