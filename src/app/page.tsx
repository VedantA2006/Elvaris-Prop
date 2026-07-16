import type { Metadata } from 'next'
import Navbar from '@/components/shared/Navbar'
import Footer from '@/components/shared/Footer'
import { HeroSection, TrustStats } from '@/components/landing/HeroSection'
import { ChallengeComparison, PricingSection } from '@/components/landing/ChallengeSection'
import {
  WhyElvaris,
  TradingRules,
  Testimonials,
  FAQSection,
  LivePayoutFeed,
} from '@/components/landing/FeatureSections'

export const metadata: Metadata = {
  title: 'Elvaris | Elite Proprietary Trading Firm — Get Funded Up to $200K',
  description:
    'Join Elvaris prop firm — pass the 1-Step or 2-Step challenge and get funded up to $200,000. Keep 80% of profits, instant payouts, no time limits.',
}

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main>
        <HeroSection />
        <TrustStats />
        <ChallengeComparison />
        <PricingSection />
        <WhyElvaris />
        <TradingRules />
        <LivePayoutFeed />
        <Testimonials />
        <FAQSection />
      </main>
      <Footer />
    </>
  )
}
