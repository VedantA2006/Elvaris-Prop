'use client'

import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { Check, X, Zap, Clock, Trophy } from 'lucide-react'
import Link from 'next/link'

const challenges = [
  {
    id: '1-step',
    name: '1-Step Challenge',
    icon: Zap,
    color: '#D4AF37',
    badge: null,
    description: 'Pass one evaluation phase and get funded instantly.',
    steps: [
      { phase: 'Phase 1', target: '10%', duration: 'Unlimited' },
    ],
    rules: {
      dailyDrawdown: '5%',
      maxDrawdown: '10%',
      profitSplit: '80%',
      leverage: '1:100',
      minTradingDays: '1 day',
      newsTrading: true,
      weekendHolding: true,
      eaAllowed: true,
    },
    pricing: [
      { size: '$5,000', price: '$49' },
      { size: '$10,000', price: '$89' },
      { size: '$25,000', price: '$179' },
      { size: '$50,000', price: '$299' },
      { size: '$100,000', price: '$499' },
      { size: '$200,000', price: '$899' },
    ],
  },
  {
    id: '2-step',
    name: '2-Step Challenge',
    icon: Trophy,
    color: '#D4AF37',
    badge: 'Most Popular',
    description: 'Prove consistency through two phases for maximum funding.',
    steps: [
      { phase: 'Phase 1', target: '8%', duration: 'Unlimited' },
      { phase: 'Phase 2', target: '5%', duration: 'Unlimited' },
    ],
    rules: {
      dailyDrawdown: '5%',
      maxDrawdown: '10%',
      profitSplit: '80%',
      leverage: '1:100',
      minTradingDays: '3 days',
      newsTrading: true,
      weekendHolding: true,
      eaAllowed: true,
    },
    pricing: [
      { size: '$5,000', price: '$39' },
      { size: '$10,000', price: '$69' },
      { size: '$25,000', price: '$149' },
      { size: '$50,000', price: '$249' },
      { size: '$100,000', price: '$399' },
      { size: '$200,000', price: '$699' },
    ],
  },
  {
    id: 'instant',
    name: 'Instant Funding',
    icon: Clock,
    color: '#00C853',
    badge: 'No Evaluation',
    description: 'Skip the challenge and get funded immediately.',
    steps: [
      { phase: 'Funded', target: 'No Target', duration: 'Immediate' },
    ],
    rules: {
      dailyDrawdown: '4%',
      maxDrawdown: '8%',
      profitSplit: '80%',
      leverage: '1:50',
      minTradingDays: 'None',
      newsTrading: true,
      weekendHolding: false,
      eaAllowed: true,
    },
    pricing: [
      { size: '$5,000', price: '$99' },
      { size: '$10,000', price: '$179' },
      { size: '$25,000', price: '$399' },
      { size: '$50,000', price: '$699' },
      { size: '$100,000', price: '$999' },
      { size: '$200,000', price: '$1,799' },
    ],
  },
]

const ruleKeys = [
  { key: 'dailyDrawdown', label: 'Daily Drawdown' },
  { key: 'maxDrawdown', label: 'Max Drawdown' },
  { key: 'profitSplit', label: 'Profit Split' },
  { key: 'leverage', label: 'Max Leverage' },
  { key: 'minTradingDays', label: 'Min Trading Days' },
  { key: 'newsTrading', label: 'News Trading' },
  { key: 'weekendHolding', label: 'Weekend Holding' },
  { key: 'eaAllowed', label: 'EA Allowed' },
]

export function ChallengeComparison() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <section ref={ref} className="section-lg" id="challenges">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5 }}
          style={{ textAlign: 'center', marginBottom: '64px' }}
        >
          <div className="badge badge-gold" style={{ width: 'fit-content', margin: '0 auto 16px' }}>
            Challenge Types
          </div>
          <h2>Choose Your <span className="text-gold-gradient">Path to Funding</span></h2>
          <p style={{ maxWidth: '600px', margin: '16px auto 0', fontSize: '1.1rem' }}>
            Three flexible challenge models designed for every type of trader. All with industry-leading profit splits.
          </p>
        </motion.div>

        {/* Challenge Cards */}
        <div className="grid lg:grid-cols-3 gap-6 mb-16">
          {challenges.map((challenge, i) => {
            const Icon = challenge.icon
            return (
              <motion.div
                key={challenge.id}
                initial={{ opacity: 0, y: 30 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className={challenge.badge === 'Most Popular' ? 'card-gold' : 'card-premium'}
                style={{ padding: '32px', position: 'relative' }}
              >
                {challenge.badge && (
                  <div style={{
                    position: 'absolute', top: -12, left: '50%', transform: 'translateX(-50%)',
                    background: challenge.badge === 'Most Popular'
                      ? 'linear-gradient(135deg, #D4AF37, #E6C66A)'
                      : 'linear-gradient(135deg, #00C853, #69f0ae)',
                    color: '#0A0A0A', padding: '4px 16px', borderRadius: '20px',
                    fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase',
                    letterSpacing: '0.08em', whiteSpace: 'nowrap',
                  }}>
                    {challenge.badge}
                  </div>
                )}

                <div style={{
                  width: 48, height: 48, borderRadius: '12px',
                  background: `${challenge.color}20`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  marginBottom: '16px',
                }}>
                  <Icon size={24} color={challenge.color} />
                </div>

                <h3 style={{ fontSize: '1.4rem', marginBottom: '8px' }}>{challenge.name}</h3>
                <p style={{ fontSize: '0.9rem', marginBottom: '24px' }}>{challenge.description}</p>

                {/* Phases */}
                <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
                  {challenge.steps.map(step => (
                    <div key={step.phase} style={{
                      flex: 1, background: 'rgba(255,255,255,0.03)', border: '1px solid #2a2a2a',
                      borderRadius: '10px', padding: '12px', textAlign: 'center',
                    }}>
                      <p style={{ fontSize: '0.7rem', color: '#9CA3AF', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                        {step.phase}
                      </p>
                      <p style={{ fontSize: '1.1rem', fontWeight: 700, color: challenge.color }}>{step.target}</p>
                      <p style={{ fontSize: '0.75rem', color: '#6B7280' }}>{step.duration}</p>
                    </div>
                  ))}
                </div>

                {/* Key rules */}
                <div style={{ marginBottom: '24px' }}>
                  {[
                    { label: 'Daily Loss Limit', value: challenge.rules.dailyDrawdown },
                    { label: 'Max Loss Limit', value: challenge.rules.maxDrawdown },
                    { label: 'Profit Split', value: challenge.rules.profitSplit },
                    { label: 'Leverage', value: challenge.rules.leverage },
                  ].map(({ label, value }) => (
                    <div key={label} style={{
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      padding: '8px 0', borderBottom: '1px solid #1a1a1a',
                    }}>
                      <span style={{ fontSize: '0.85rem', color: '#9CA3AF' }}>{label}</span>
                      <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#fff' }}>{value}</span>
                    </div>
                  ))}
                </div>

                <Link
                  href={`/challenges?type=${challenge.id}`}
                  className={challenge.badge === 'Most Popular' ? 'btn-primary' : 'btn-secondary'}
                  style={{ width: '100%', justifyContent: 'center' }}
                >
                  Start Challenge
                </Link>
              </motion.div>
            )
          })}
        </div>

        {/* Comparison Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <h3 style={{ textAlign: 'center', marginBottom: '32px', fontSize: '1.5rem' }}>
            Full Comparison
          </h3>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Feature</th>
                  {challenges.map(c => (
                    <th key={c.id} style={{ color: c.id === '2-step' ? '#D4AF37' : undefined, textAlign: 'center' }}>
                      {c.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ruleKeys.map(({ key, label }) => (
                  <tr key={key}>
                    <td style={{ color: '#9CA3AF' }}>{label}</td>
                    {challenges.map(challenge => {
                      const val = challenge.rules[key as keyof typeof challenge.rules]
                      return (
                        <td key={challenge.id} style={{ textAlign: 'center', fontWeight: 600 }}>
                          {typeof val === 'boolean' ? (
                            val
                              ? <Check size={18} color="#00C853" style={{ margin: '0 auto' }} />
                              : <X size={18} color="#FF5252" style={{ margin: '0 auto' }} />
                          ) : (
                            <span style={{ color: '#fff' }}>{val as string}</span>
                          )}
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

// ============================================================
// PRICING TABLE
// ============================================================
export function PricingSection() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })

  const accountSizes = [
    { size: 5000, label: '$5K' },
    { size: 10000, label: '$10K' },
    { size: 25000, label: '$25K', popular: true },
    { size: 50000, label: '$50K' },
    { size: 100000, label: '$100K' },
    { size: 200000, label: '$200K' },
  ]

  const prices: Record<string, Record<number, string>> = {
    '1-step': { 5000: '$49', 10000: '$89', 25000: '$179', 50000: '$299', 100000: '$499', 200000: '$899' },
    '2-step': { 5000: '$39', 10000: '$69', 25000: '$149', 50000: '$249', 100000: '$399', 200000: '$699' },
    instant: { 5000: '$99', 10000: '$179', 25000: '$399', 50000: '$699', 100000: '$999', 200000: '$1,799' },
  }

  const challengeNames: Record<string, string> = {
    '1-step': '1-Step',
    '2-step': '2-Step',
    instant: 'Instant',
  }

  return (
    <section ref={ref} id="pricing" className="section-lg" style={{
      background: 'linear-gradient(180deg, #0A0A0A 0%, #0D0D0D 100%)',
    }}>
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5 }}
          style={{ textAlign: 'center', marginBottom: '64px' }}
        >
          <div className="badge badge-gold" style={{ width: 'fit-content', margin: '0 auto 16px' }}>
            Pricing
          </div>
          <h2>Transparent <span className="text-gold-gradient">Pricing</span></h2>
          <p style={{ maxWidth: '520px', margin: '16px auto 0' }}>
            No hidden fees. One-time fee to start your funded trading journey.
          </p>
        </motion.div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', minWidth: '700px' }}>
            <thead>
              <tr>
                <th style={{ background: '#111', padding: '16px', borderRadius: '12px 0 0 0', color: '#9CA3AF', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.08em', textAlign: 'left' }}>
                  Account Size
                </th>
                {Object.keys(prices).map(type => (
                  <th key={type} style={{
                    background: '#111', padding: '16px', textAlign: 'center',
                    color: type === '2-step' ? '#D4AF37' : '#fff',
                    fontSize: '0.9rem', fontWeight: 700,
                  }}>
                    {challengeNames[type]}
                    {type === '2-step' && (
                      <div style={{ fontSize: '0.7rem', color: '#D4AF37', fontWeight: 400, marginTop: '2px' }}>Most Popular</div>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {accountSizes.map((account, i) => (
                <motion.tr
                  key={account.size}
                  initial={{ opacity: 0, x: -20 }}
                  animate={inView ? { opacity: 1, x: 0 } : {}}
                  transition={{ duration: 0.4, delay: i * 0.05 }}
                  style={{ background: account.popular ? 'rgba(212,175,55,0.04)' : undefined }}
                >
                  <td style={{ padding: '16px', borderBottom: '1px solid #1a1a1a' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontWeight: 700, fontSize: '1rem', color: '#fff' }}>{account.label}</span>
                      {account.popular && (
                        <span className="badge badge-gold" style={{ fontSize: '0.65rem' }}>Popular</span>
                      )}
                    </div>
                    <span style={{ fontSize: '0.8rem', color: '#6B7280' }}>
                      ${account.size.toLocaleString()} Funded Account
                    </span>
                  </td>
                  {Object.keys(prices).map(type => (
                    <td key={type} style={{ padding: '16px', textAlign: 'center', borderBottom: '1px solid #1a1a1a' }}>
                      <div style={{ marginBottom: '8px' }}>
                        <span style={{ fontSize: '1.4rem', fontWeight: 800, color: type === '2-step' ? '#D4AF37' : '#fff' }}>
                          {prices[type][account.size]}
                        </span>
                      </div>
                      <Link
                        href={`/checkout?type=${type}&size=${account.size}`}
                        style={{
                          display: 'inline-block',
                          padding: '6px 16px',
                          borderRadius: '8px',
                          fontSize: '0.8rem',
                          fontWeight: 600,
                          background: type === '2-step' ? 'linear-gradient(135deg, #D4AF37, #E6C66A)' : 'transparent',
                          color: type === '2-step' ? '#0A0A0A' : '#D4AF37',
                          border: type === '2-step' ? 'none' : '1px solid rgba(212,175,55,0.3)',
                          transition: 'all 0.2s',
                        }}
                      >
                        Get Funded
                      </Link>
                    </td>
                  ))}
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ delay: 0.5 }}
          style={{ textAlign: 'center', color: '#6B7280', fontSize: '0.85rem', marginTop: '24px' }}
        >
          All prices are one-time fees. Payments accepted in USDT, BTC, ETH, and 100+ cryptocurrencies.
        </motion.p>
      </div>
    </section>
  )
}
