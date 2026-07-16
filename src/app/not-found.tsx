import Link from 'next/link'
import { ArrowLeft, Construction } from 'lucide-react'

export default function NotFound() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0A0A0A', padding: '24px' }}>
      <div className="card-premium" style={{ maxWidth: '500px', width: '100%', padding: '48px 32px', textAlign: 'center' }}>
        
        <div style={{ width: 80, height: 80, borderRadius: '40px', background: 'rgba(212,175,55,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
          <Construction size={40} color="#D4AF37" />
        </div>

        <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '16px', color: '#fff' }}>Page Coming Soon</h1>
        <p style={{ color: '#9CA3AF', fontSize: '1rem', lineHeight: 1.6, marginBottom: '32px' }}>
          You've stumbled upon a page that is currently under construction. 
          Our team is working hard to bring this feature to life. Please check back later!
        </p>

        <Link href="/" className="btn-primary" style={{ display: 'inline-flex', padding: '12px 24px', textDecoration: 'none' }}>
          <ArrowLeft size={16} /> Return Home
        </Link>
      </div>
    </div>
  )
}
