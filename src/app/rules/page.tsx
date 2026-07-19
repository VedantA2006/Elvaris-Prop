import type { Metadata } from 'next'
import Navbar from '@/components/shared/Navbar'
import Footer from '@/components/shared/Footer'
import { TradingRules } from '@/components/landing/FeatureSections'

export const metadata: Metadata = {
  title: 'Trading Rules | Elvaris',
  description: 'Simple, transparent rules designed to identify profitable traders. No surprises.',
}

export default function RulesPage() {
  return (
    <>
      <Navbar />
      <main style={{ minHeight: '100vh', paddingTop: '80px', background: '#0D0D0D' }}>
        <TradingRules />
      </main>
      <Footer />
    </>
  )
}
