import type { Metadata } from 'next'
import Navbar from '@/components/shared/Navbar'
import Footer from '@/components/shared/Footer'
import { FAQSection } from '@/components/landing/FeatureSections'

export const metadata: Metadata = {
  title: 'FAQ | Elvaris',
  description: 'Frequently Asked Questions about Elvaris funding programs.',
}

export default function FAQPage() {
  return (
    <>
      <Navbar />
      <main style={{ minHeight: '100vh', paddingTop: '80px', background: '#0D0D0D' }}>
        <FAQSection />
      </main>
      <Footer />
    </>
  )
}
