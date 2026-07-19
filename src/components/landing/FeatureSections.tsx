'use client'

import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { Shield, Zap, TrendingUp, Globe, Award, Clock, Users, BarChart3 } from 'lucide-react'

const features = [
  {
    icon: Zap,
    title: 'Instant Payouts',
    description: 'Receive your profits within 24 hours of approval. No delays, no excuses.',
    color: '#D4AF37',
  },
  {
    icon: Shield,
    title: 'Risk-Free Trading',
    description: 'Trade with our capital. Your personal funds are never at risk.',
    color: '#00C853',
  },
  {
    icon: BarChart3,
    title: 'Real-Time Analytics',
    description: 'Track every trade with institutional-grade analytics powered by cTrader.',
    color: '#2979FF',
  },
  {
    icon: Globe,
    title: '150+ Countries',
    description: 'Join traders from over 150 countries in our global community.',
    color: '#D4AF37',
  },
  {
    icon: TrendingUp,
    title: '80% Profit Split',
    description: 'Keep the majority of what you earn with our generous profit sharing.',
    color: '#00C853',
  },
  {
    icon: Clock,
    title: 'Unlimited Trading Period',
    description: 'No time pressure. Trade at your own pace with no expiry on challenges.',
    color: '#FFB300',
  },
  {
    icon: Award,
    title: 'Scale to $2M',
    description: 'Our scaling program rewards consistent traders with ever-larger accounts.',
    color: '#D4AF37',
  },
  {
    icon: Users,
    title: 'Community & Education',
    description: 'Access our private community, webinars, and professional trading resources.',
    color: '#2979FF',
  },
]

export function WhyElvaris() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <section ref={ref} id="why-elvaris" className="section-lg">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5 }}
          style={{ textAlign: 'center', marginBottom: '64px' }}
        >
          <div className="badge badge-gold" style={{ width: 'fit-content', margin: '0 auto 16px' }}>
            Why Elvaris
          </div>
          <h2>Built for <span className="text-gold-gradient">Serious Traders</span></h2>
          <p style={{ maxWidth: '560px', margin: '16px auto 0', fontSize: '1.1rem' }}>
            Everything you need to prove your trading edge and earn consistent profits with institutional-grade infrastructure.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, i) => {
            const Icon = feature.icon
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5, delay: i * 0.07 }}
                className="card-premium"
                style={{ padding: '28px' }}
              >
                <div style={{
                  width: 52, height: 52, borderRadius: '14px',
                  background: `${feature.color}15`,
                  border: `1px solid ${feature.color}30`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  marginBottom: '20px',
                }}>
                  <Icon size={24} color={feature.color} />
                </div>
                <h4 style={{ fontSize: '1.05rem', marginBottom: '10px' }}>{feature.title}</h4>
                <p style={{ fontSize: '0.875rem', lineHeight: 1.6 }}>{feature.description}</p>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

// ============================================================
// TRADING RULES / OBJECTIVES SECTION
// ============================================================
const rules = [
  {
    phase: '1-Step Rules',
    items: [
      { rule: 'Profit Target', value: '10%', description: 'Reach 10% profit to get funded', status: 'target' },
      { rule: 'Daily Loss Limit', value: '5%', description: 'Max loss per trading day', status: 'limit' },
      { rule: 'Max Loss Limit', value: '10%', description: 'Maximum overall account drawdown', status: 'limit' },
      { rule: 'Profit Split', value: '80%', description: 'Your share of all profits earned', status: 'reward' },
      { rule: 'Leverage', value: '1:100', description: 'Maximum available leverage', status: 'info' },
      { rule: 'Minimum Trading Days', value: '1 Day', description: 'Minimum days to qualify', status: 'info' },
    ],
  },
]

export function TradingRules() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <section ref={ref} style={{ padding: '80px 0', background: '#0D0D0D' }}>
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5 }}
          style={{ textAlign: 'center', marginBottom: '56px' }}
        >
          <div className="badge badge-gold" style={{ width: 'fit-content', margin: '0 auto 16px' }}>
            Trading Rules
          </div>
          <h2>Clear <span className="text-gold-gradient">Objectives</span></h2>
          <p style={{ maxWidth: '520px', margin: '16px auto 0' }}>
            Simple, transparent rules designed to identify profitable traders. No surprises.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6 }}
          >
            {rules[0].items.map((item, i) => (
              <motion.div
                key={item.rule}
                initial={{ opacity: 0, y: 10 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: i * 0.08 }}
                style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '18px 0',
                  borderBottom: i < rules[0].items.length - 1 ? '1px solid #1a1a1a' : 'none',
                }}
              >
                <div>
                  <p style={{ fontWeight: 600, color: '#fff', marginBottom: '2px', fontSize: '0.95rem' }}>
                    {item.rule}
                  </p>
                  <p style={{ fontSize: '0.8rem', color: '#6B7280' }}>{item.description}</p>
                </div>
                <div style={{
                  padding: '6px 14px', borderRadius: '8px', fontWeight: 700, fontSize: '0.95rem',
                  background: item.status === 'reward' ? 'rgba(0,200,83,0.1)'
                    : item.status === 'limit' ? 'rgba(255,82,82,0.1)'
                    : item.status === 'target' ? 'rgba(212,175,55,0.1)'
                    : 'rgba(41,121,255,0.1)',
                  color: item.status === 'reward' ? '#00C853'
                    : item.status === 'limit' ? '#FF5252'
                    : item.status === 'target' ? '#D4AF37'
                    : '#2979FF',
                }}>
                  {item.value}
                </div>
              </motion.div>
            ))}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6 }}
          >
            <div className="card-gold" style={{ padding: '40px' }}>
              <h3 style={{ marginBottom: '24px', fontSize: '1.5rem' }}>
                Payout <span className="text-gold-gradient">Process</span>
              </h3>
              {[
                { step: '01', title: 'Complete Challenge', desc: 'Hit your profit target while respecting risk rules.' },
                { step: '02', title: 'Verify KYC', desc: 'One-time identity verification for security compliance.' },
                { step: '03', title: 'Request Payout', desc: 'Submit your USDT wallet and request your earnings.' },
                { step: '04', title: 'Receive Funds', desc: 'Get paid within 24 hours to your crypto wallet.' },
              ].map((item, i) => (
                <div key={item.step} style={{ display: 'flex', gap: '16px', marginBottom: i < 3 ? '24px' : 0 }}>
                  <div style={{
                    width: 40, height: 40, borderRadius: '50%',
                    background: 'linear-gradient(135deg, #D4AF37, #E6C66A)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    flexShrink: 0, fontSize: '0.75rem', fontWeight: 800, color: '#0A0A0A',
                  }}>
                    {item.step}
                  </div>
                  <div>
                    <p style={{ fontWeight: 700, color: '#fff', marginBottom: '4px' }}>{item.title}</p>
                    <p style={{ fontSize: '0.85rem', color: '#9CA3AF' }}>{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

// ============================================================
// TESTIMONIALS SECTION
// ============================================================
const testimonials = [
  {
    name: 'Marcus Chen',
    handle: '@marcusfx',
    country: '🇸🇬',
    avatar: 'MC',
    rating: 5,
    text: 'Got funded with a $100K account in just 12 days. The analytics dashboard is incredibly detailed. Best prop firm I\'ve used.',
    payout: '$18,400',
  },
  {
    name: 'Sofia Rodriguez',
    handle: '@sofiatrades',
    country: '🇪🇸',
    avatar: 'SR',
    rating: 5,
    text: 'Elvaris has the fastest payout I\'ve ever seen. 4 hours from request to crypto wallet. This is what prop trading should be.',
    payout: '$7,200',
  },
  {
    name: 'James Okafor',
    handle: '@jamesfx_ng',
    country: '🇳🇬',
    avatar: 'JO',
    rating: 5,
    text: 'Transparent rules, real conditions, and no games. The challenge is fair and the support team is responsive. Highly recommended.',
    payout: '$12,100',
  },
  {
    name: 'Yuki Tanaka',
    handle: '@yukitrades',
    country: '🇯🇵',
    avatar: 'YT',
    rating: 5,
    text: 'I passed the 1-step challenge in 8 days. The cTrader integration gives me all the analytics I need to stay profitable.',
    payout: '$9,800',
  },
  {
    name: 'David Müller',
    handle: '@david_quant',
    country: '🇩🇪',
    avatar: 'DM',
    rating: 5,
    text: 'Been with 4 other prop firms. Elvaris is the only one that feels like a real institutional partner. The platform is world-class.',
    payout: '$34,600',
  },
  {
    name: 'Priya Sharma',
    handle: '@priya_trader',
    country: '🇮🇳',
    avatar: 'PS',
    rating: 5,
    text: 'The referral program is amazing. Earning while trading is the best combination. My referral earnings have been life-changing.',
    payout: '$5,500',
  },
]

export function Testimonials() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <section ref={ref} id="testimonials" className="section-lg" style={{ background: '#0A0A0A' }}>
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5 }}
          style={{ textAlign: 'center', marginBottom: '64px' }}
        >
          <div className="badge badge-gold" style={{ width: 'fit-content', margin: '0 auto 16px' }}>
            Testimonials
          </div>
          <h2>Trusted by <span className="text-gold-gradient">50,000+ Traders</span></h2>
          <p style={{ maxWidth: '520px', margin: '16px auto 0' }}>
            Real traders, real results, real payouts. See what our community is saying.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 30 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="card-premium"
              style={{ padding: '28px' }}
            >
              <div style={{ display: 'flex', gap: '12px', marginBottom: '16px', alignItems: 'flex-start' }}>
                <div style={{
                  width: 48, height: 48, borderRadius: '50%',
                  background: 'linear-gradient(135deg, #D4AF37, #E6C66A)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '0.85rem', fontWeight: 700, color: '#0A0A0A', flexShrink: 0,
                }}>
                  {t.avatar}
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: 700, color: '#fff', fontSize: '0.95rem' }}>
                    {t.name} <span>{t.country}</span>
                  </p>
                  <p style={{ fontSize: '0.8rem', color: '#6B7280' }}>{t.handle}</p>
                </div>
                <div style={{
                  background: 'rgba(0,200,83,0.1)', color: '#00C853',
                  padding: '4px 10px', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 700,
                }}>
                  {t.payout}
                </div>
              </div>

              {/* Stars */}
              <div style={{ display: 'flex', gap: '2px', marginBottom: '12px' }}>
                {Array.from({ length: t.rating }).map((_, i) => (
                  <span key={i} style={{ color: '#D4AF37', fontSize: '14px' }}>★</span>
                ))}
              </div>

              <p style={{ fontSize: '0.9rem', lineHeight: 1.7, color: '#D1D5DB' }}>"{t.text}"</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ============================================================
// FAQ SECTION
// ============================================================
const faqs = [
  {
    q: 'What is a prop trading firm?',
    a: 'A proprietary trading firm (prop firm) provides traders with capital to trade. You pay a one-time fee to take a challenge, and if you pass, you receive a funded account with real capital to trade. You keep a percentage of the profits you generate.',
  },
  {
    q: 'How long do I have to complete the challenge?',
    a: 'Elvaris has no time limit on challenges! Trade at your own pace and complete the challenge whenever you\'re ready. There\'s no expiry date on any of our challenge accounts.',
  },
  {
    q: 'When and how do I get paid?',
    a: 'Payouts are processed within 24 hours of approval. We pay directly to your USDT wallet (TRC-20, ERC-20, or BEP-20 network). You can request your first payout after completing your KYC verification.',
  },
  {
    q: 'What trading styles are allowed?',
    a: 'We allow all trading styles including scalping, swing trading, news trading, and EA/automated trading. Weekend holding is also permitted on most account types.',
  },
  {
    q: 'What happens if I fail the challenge?',
    a: 'If you breach a rule, your challenge account is closed. You can purchase a new challenge at any time. We also offer a free retry on select promotions for traders who come close to passing.',
  },
  {
    q: 'Is there a maximum account size?',
    a: 'Our standard accounts go up to $200,000. Through our scaling program, profitable funded traders can grow their account to $2,000,000+ over time.',
  },
  {
    q: 'What is KYC and why do I need it?',
    a: 'KYC (Know Your Customer) is a one-time identity verification required before your first payout. It protects both you and Elvaris and ensures compliance with financial regulations. It takes less than 5 minutes.',
  },
  {
    q: 'Can I have multiple accounts?',
    a: 'Yes! You can hold multiple challenge and funded accounts simultaneously. There are no restrictions on the number of accounts you can manage.',
  },
]

export function FAQSection() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <section ref={ref} id="faq" style={{ padding: '80px 0', background: '#0D0D0D' }}>
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5 }}
          style={{ textAlign: 'center', marginBottom: '56px' }}
        >
          <div className="badge badge-gold" style={{ width: 'fit-content', margin: '0 auto 16px' }}>
            FAQ
          </div>
          <h2>Frequently Asked <span className="text-gold-gradient">Questions</span></h2>
        </motion.div>

        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          {faqs.map((faq, i) => (
            <motion.details
              key={faq.q}
              initial={{ opacity: 0, y: 10 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: i * 0.05 }}
              style={{
                background: '#111', border: '1px solid #222',
                borderRadius: '12px', marginBottom: '8px', overflow: 'hidden',
              }}
            >
              <summary style={{
                padding: '20px 24px', cursor: 'pointer',
                fontWeight: 600, color: '#fff', fontSize: '0.95rem',
                listStyle: 'none', display: 'flex', justifyContent: 'space-between',
                alignItems: 'center',
              }}>
                {faq.q}
                <span style={{ color: '#D4AF37', fontSize: '1.2rem', lineHeight: 1 }}>+</span>
              </summary>
              <div style={{
                padding: '0 24px 20px',
                color: '#9CA3AF', fontSize: '0.9rem', lineHeight: 1.7,
              }}>
                {faq.a}
              </div>
            </motion.details>
          ))}
        </div>
      </div>
    </section>
  )
}

// ============================================================
// LIVE PAYOUT FEED
// ============================================================
const recentPayouts = [
  { name: 'Marcus C.', country: '🇸🇬', amount: '$18,400', time: '2 min ago' },
  { name: 'Sofia R.', country: '🇪🇸', amount: '$7,200', time: '15 min ago' },
  { name: 'David M.', country: '🇩🇪', amount: '$34,600', time: '1 hour ago' },
  { name: 'James O.', country: '🇳🇬', amount: '$12,100', time: '3 hours ago' },
  { name: 'Yuki T.', country: '🇯🇵', amount: '$9,800', time: '5 hours ago' },
  { name: 'Emma K.', country: '🇬🇧', amount: '$22,350', time: '8 hours ago' },
  { name: 'Ali H.', country: '🇸🇦', amount: '$5,100', time: '12 hours ago' },
  { name: 'Priya S.', country: '🇮🇳', amount: '$5,500', time: '1 day ago' },
]

export function LivePayoutFeed() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true })

  return (
    <section ref={ref} style={{ padding: '80px 0', background: '#111' }}>
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5 }}
          style={{ textAlign: 'center', marginBottom: '48px' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '16px' }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#00C853', animation: 'pulse-gold 1.5s infinite' }} />
            <span style={{ fontSize: '0.8rem', color: '#00C853', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              Live Payout Feed
            </span>
          </div>
          <h2>Real <span className="text-gold-gradient">Payouts</span>, Real Traders</h2>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {recentPayouts.map((payout, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={inView ? { opacity: 1, scale: 1 } : {}}
              transition={{ delay: i * 0.06 }}
              style={{
                background: 'linear-gradient(135deg, #0A0A0A 0%, #151515 100%)', 
                border: '1px solid rgba(212,175,55,0.15)',
                borderTop: '3px solid #D4AF37',
                borderRadius: '8px', 
                padding: '24px 20px',
                position: 'relative',
                overflow: 'hidden',
                textAlign: 'center',
                boxShadow: '0 10px 30px -10px rgba(0,0,0,0.5)'
              }}
            >
              {/* Subtle watermark */}
              <div style={{
                position: 'absolute',
                top: '50%', left: '50%',
                transform: 'translate(-50%, -50%)',
                opacity: 0.02,
                fontSize: '10rem',
                pointerEvents: 'none'
              }}>
                🏆
              </div>
              
              <p style={{ 
                color: '#D4AF37', 
                fontSize: '0.65rem', 
                fontWeight: 700, 
                letterSpacing: '0.15em', 
                textTransform: 'uppercase',
                marginBottom: '16px' 
              }}>
                Certificate of Payout
              </p>
              
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '8px' }}>
                <span style={{ fontSize: '1.2rem' }}>{payout.country}</span>
                <h3 style={{ 
                  color: '#fff', 
                  fontSize: '1.2rem', 
                  fontWeight: 600,
                  margin: 0
                }}>{payout.name}</h3>
              </div>
              
              <div style={{ margin: '16px 0', borderBottom: '1px dashed rgba(255,255,255,0.1)' }} />
              
              <p style={{ fontSize: '0.75rem', color: '#888', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Payout Amount</p>
              <p style={{ 
                color: '#00C853', 
                fontSize: '2rem', 
                fontWeight: 700,
                letterSpacing: '-0.02em',
                marginBottom: '16px'
              }}>
                {payout.amount}
              </p>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.7rem', color: '#666', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '12px' }}>
                <span style={{ fontWeight: 600 }}>ELVARIS FUNDING</span>
                <span>{payout.time}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ============================================================
// SCALING PLAN SECTION
// ============================================================
const scalingTiers = [
  {
    tier: 'Tier 1',
    subtitle: 'Initial Allocation',
    capital: '$100,000',
    profitTarget: '10%',
    profitSplit: '80/20',
    highlight: false,
  },
  {
    tier: 'Tier 2',
    subtitle: 'First Scale',
    capital: '$200,000',
    profitTarget: '10%',
    profitSplit: '85/15',
    highlight: false,
  },
  {
    tier: 'Tier 3',
    subtitle: 'Pro Scale',
    capital: '$500,000',
    profitTarget: '10%',
    profitSplit: '90/10',
    highlight: false,
  },
  {
    tier: 'Tier 4',
    subtitle: 'Elite Tier',
    capital: '$1,000,000+',
    profitTarget: 'Custom',
    profitSplit: '95/5',
    highlight: true,
  },
]

export function ScalingPlan() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <section
      ref={ref}
      style={{
        padding: '100px 0',
        background: '#050505',
        backgroundImage: 'linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)',
        backgroundSize: '20px 20px',
      }}
    >
      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px' }}>
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5 }}
          style={{ textAlign: 'center', marginBottom: '64px' }}
        >
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '8px',
            padding: '8px 16px', borderRadius: '9999px',
            background: 'rgba(42,42,42,0.8)', border: '1px solid rgba(83,68,52,0.3)',
            marginBottom: '24px',
          }}>
            <span style={{ fontSize: '16px' }}>🏆</span>
            <span style={{ color: '#ffc174', fontSize: '11px', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              Institutional Capital Expansion up to $4,000,000
            </span>
          </div>
          <h2 style={{ fontSize: '48px', fontWeight: 900, letterSpacing: '-0.04em', color: '#e5e2e1', marginBottom: '16px' }}>
            Scale Beyond Limits
          </h2>
          <p style={{ color: '#d8c3ad', fontSize: '14px', lineHeight: 1.6, maxWidth: '600px', margin: '0 auto' }}>
            Our elite scaling plan is designed for consistent performers. Hit your targets and unlock massive institutional capital with progressively better profit splits.
          </p>
        </motion.div>

        {/* Tiers */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {scalingTiers.map((tier, i) => (
            <motion.div
              key={tier.tier}
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              style={{
                background: 'rgba(10,10,10,0.7)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255,255,255,0.05)',
                borderRadius: '8px',
                padding: '24px',
                display: 'flex',
                flexDirection: 'column' as const,
                gap: '24px',
                position: 'relative',
                overflow: 'hidden',
                transition: 'border-color 0.3s',
              }}
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,193,116,0.5)'}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,255,255,0.05)'}
            >
              {/* Left color bar */}
              <div style={{
                position: 'absolute', left: 0, top: 0, bottom: 0, width: '4px',
                background: tier.highlight ? '#ffc174' : 'rgba(42,42,42,0.8)',
                transition: 'background 0.3s',
              }} />

              <div style={{ display: 'flex', flexWrap: 'wrap' as const, alignItems: 'center', gap: '24px', paddingLeft: '16px' }}>
                {/* Tier name */}
                <div style={{ minWidth: '160px' }}>
                  <h3 style={{ fontSize: '20px', fontWeight: 700, color: '#e5e2e1', marginBottom: '4px' }}>{tier.tier}</h3>
                  <p style={{ fontSize: '11px', color: tier.highlight ? '#ffc174' : '#d8c3ad', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{tier.subtitle}</p>
                </div>

                {/* Stats */}
                <div style={{ display: 'flex', gap: '48px', flex: 1, flexWrap: 'wrap' as const }}>
                  {[
                    { label: 'Capital', value: tier.capital, highlight: true },
                    { label: 'Profit Target', value: tier.profitTarget, highlight: false },
                    { label: 'Profit Split', value: tier.profitSplit, highlight: false },
                  ].map(stat => (
                    <div key={stat.label}>
                      <p style={{ fontSize: '11px', color: '#d8c3ad', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>{stat.label}</p>
                      <p style={{
                        fontSize: '18px', fontWeight: 600, letterSpacing: '-0.01em',
                        color: stat.highlight ? '#ffc174' : '#e5e2e1',
                        fontFamily: 'JetBrains Mono, monospace',
                      }}>
                        {stat.value}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* CTA Banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, delay: 0.5 }}
          style={{
            marginTop: '64px',
            background: 'rgba(10,10,10,0.7)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255,193,116,0.2)',
            borderRadius: '16px',
            padding: '64px 48px',
            textAlign: 'center',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div style={{
            position: 'absolute', inset: 0,
            background: 'radial-gradient(ellipse at center, rgba(255,193,116,0.06) 0%, transparent 70%)',
          }} />
          <h2 style={{ fontSize: '32px', fontWeight: 800, color: '#e5e2e1', marginBottom: '16px', position: 'relative', zIndex: 1 }}>
            Ready to Scale Your Capital?
          </h2>
          <p style={{ color: '#d8c3ad', fontSize: '14px', lineHeight: 1.6, maxWidth: '480px', margin: '0 auto 32px', position: 'relative', zIndex: 1 }}>
            Join ELVARIS today, prove your edge, and start climbing the tiers towards true institutional funding.
          </p>
          <a
            href="/challenges"
            style={{
              display: 'inline-block',
              background: 'linear-gradient(135deg, #ffc174, #ffb95f)',
              color: '#131313', padding: '14px 40px', borderRadius: '4px',
              fontWeight: 700, fontSize: '14px', textDecoration: 'none',
              boxShadow: '0 0 15px rgba(255,193,116,0.15)',
              transition: 'all 0.3s', position: 'relative', zIndex: 1,
            }}
            onMouseEnter={e => (e.currentTarget as HTMLElement).style.boxShadow = '0 0 25px rgba(255,193,116,0.3)'}
            onMouseLeave={e => (e.currentTarget as HTMLElement).style.boxShadow = '0 0 15px rgba(255,193,116,0.15)'}
          >
            Start Challenge Now
          </a>
        </motion.div>
      </div>
    </section>
  )
}
