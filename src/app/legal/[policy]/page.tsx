import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Navbar from '@/components/shared/Navbar'
import Footer from '@/components/shared/Footer'

const policies: Record<string, { title: string, content: string }> = {
  terms: { title: 'Terms & Conditions', content: 'Our terms and conditions...' },
  privacy: { title: 'Privacy Policy', content: 'Our privacy policy...' },
  risk: { title: 'Risk Disclosure', content: 'Trading involves substantial risk of loss...' },
  refund: { title: 'Refund Policy', content: 'Information regarding refunds...' },
  aml: { title: 'AML Policy', content: 'Anti-Money Laundering policy...' },
}

export function generateMetadata({ params }: { params: { policy: string } }): Metadata {
  const policy = policies[params.policy]
  if (!policy) return {}
  return {
    title: `${policy.title} | Elvaris`,
  }
}

export default function LegalPage({ params }: { params: { policy: string } }) {
  const policy = policies[params.policy]
  
  if (!policy) {
    notFound()
  }

  return (
    <>
      <Navbar />
      <main style={{ minHeight: '100vh', paddingTop: '120px', paddingBottom: '80px', background: '#050505', color: '#e5e2e1' }}>
        <div className="container" style={{ maxWidth: '800px', margin: '0 auto', padding: '0 24px' }}>
          <div className="badge badge-gold" style={{ width: 'fit-content', marginBottom: '16px' }}>
            Legal
          </div>
          <h1 style={{ fontSize: '3rem', fontWeight: 800, marginBottom: '24px', color: '#fff' }}>
            {policy.title}
          </h1>
          <div style={{ background: '#111', border: '1px solid #1a1a1a', borderRadius: '12px', padding: '32px' }}>
             <p style={{ color: '#9CA3AF', fontSize: '1.1rem', lineHeight: 1.7 }}>
                This legal document is currently under review. 
                <br /><br />
                {policy.content}
             </p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
