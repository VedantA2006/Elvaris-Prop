import type { Metadata } from 'next'
import Navbar from '@/components/shared/Navbar'
import Footer from '@/components/shared/Footer'
import { LivePayoutFeed } from '@/components/landing/FeatureSections'

export const metadata: Metadata = {
  title: 'Payout Proof | Elvaris',
  description: 'Live payout feed from our funded traders.',
}

export default function PayoutProofPage() {
  return (
    <>
      <Navbar />
      <main style={{ minHeight: '100vh', paddingTop: '80px', background: '#111' }}>
        <LivePayoutFeed />
      </main>
      <Footer />
    </>
  )
}
