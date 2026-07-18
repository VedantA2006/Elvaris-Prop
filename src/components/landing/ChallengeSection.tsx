'use client'

import { useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import { Check, ArrowRight } from 'lucide-react'
import Link from 'next/link'

const accountSizes = [
  { size: 5000, label: '$5K' },
  { size: 10000, label: '$10K' },
  { size: 25000, label: '$25K', popular: true },
  { size: 50000, label: '$50K' },
  { size: 100000, label: '$100K' },
  { size: 200000, label: '$200K' },
]

const plans = {
  '1-step': {
    name: '1-Step Evaluation',
    description: 'Pass one phase and get funded instantly with a 10% target.',
    rules: [
      { label: 'Phase 1 Target', value: '10%' },
      { label: 'Phase 2 Target', value: 'N/A' },
      { label: 'Max Daily Loss', value: '4%' },
      { label: 'Static Drawdown', value: '6%' },
      { label: 'Max Trading Days', value: 'Unlimited' },
      { label: 'Profit Split', value: 'Up to 90%' },
      { label: 'Leverage', value: '1:100 Max' },
      { label: 'News Trading', value: 'Yes' },
      { label: 'Weekend Holding', value: 'Yes' },
      { label: 'Expert Advisors', value: 'Yes' },
    ],
    prices: { 5000: 49, 10000: 89, 25000: 179, 50000: 299, 100000: 499, 200000: 899 },
    popular: false,
  },
  '2-step': {
    name: '2-Step Evaluation',
    description: 'Prove consistency through two phases for maximum funding.',
    rules: [
      { label: 'Phase 1 Target', value: '8%' },
      { label: 'Phase 2 Target', value: '4%' },
      { label: 'Max Daily Loss', value: '4%' },
      { label: 'Static Drawdown', value: '8%' },
      { label: 'Max Trading Days', value: 'Unlimited' },
      { label: 'Profit Split', value: 'Up to 90%' },
      { label: 'Leverage', value: '1:100 Max' },
      { label: 'News Trading', value: 'Yes' },
      { label: 'Weekend Holding', value: 'Yes' },
      { label: 'Expert Advisors', value: 'Yes' },
    ],
    prices: { 5000: 39, 10000: 69, 25000: 149, 50000: 249, 100000: 399, 200000: 699 },
    popular: true,
  },
  'instant': {
    name: 'Instant Funding',
    description: 'Skip the challenge and get funded immediately.',
    rules: [
      { label: 'Phase 1 Target', value: 'N/A' },
      { label: 'Phase 2 Target', value: 'N/A' },
      { label: 'Max Daily Loss', value: '4%' },
      { label: 'Static Drawdown', value: '8%' },
      { label: 'Max Trading Days', value: 'Indefinite' },
      { label: 'Profit Split', value: 'Up to 90%' },
      { label: 'Leverage', value: '1:50 Max' },
      { label: 'News Trading', value: 'Yes' },
      { label: 'Weekend Holding', value: 'Yes' },
      { label: 'Expert Advisors', value: 'Yes' },
    ],
    prices: { 5000: 99, 10000: 179, 25000: 399, 50000: 699, 100000: 999, 200000: 1799 },
    popular: false,
  }
}

type PlanType = keyof typeof plans

export function ChallengeComparison() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })
  
  const [activePlan, setActivePlan] = useState<PlanType>('2-step')
  const [activeSize, setActiveSize] = useState<number>(100000)

  const currentPlan = plans[activePlan]
  const currentPrice = currentPlan.prices[activeSize as keyof typeof currentPlan.prices]

  return (
    <section ref={ref} className="section-lg" id="challenges" style={{ background: '#050505' }}>
      <div className="container" style={{ maxWidth: '1000px' }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5 }}
          style={{ textAlign: 'center', marginBottom: '48px' }}
        >
          <div className="badge badge-gold" style={{ width: 'fit-content', margin: '0 auto 16px' }}>
            Funding Programs
          </div>
          <h2 style={{ fontSize: '2.5rem', fontWeight: 800, color: '#fff', marginBottom: '16px' }}>
            Choose Your <span className="text-gold-gradient">Path to Funding</span>
          </h2>
          <p style={{ color: '#A1A1AA', fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto' }}>
            Industry-leading conditions with no hidden rules. Prove your edge and get funded today.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, delay: 0.1 }}
          style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}
        >
          {/* Plan Selector */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
            {(Object.entries(plans) as [PlanType, typeof plans[PlanType]][]).map(([key, plan]) => (
              <button
                key={key}
                onClick={() => setActivePlan(key)}
                style={{
                  padding: '12px 24px',
                  borderRadius: '12px',
                  background: activePlan === key ? 'linear-gradient(135deg, #D4AF37, #E6C66A)' : '#111',
                  border: activePlan === key ? '1px solid #E6C66A' : '1px solid #222',
                  color: activePlan === key ? '#0A0A0A' : '#A1A1AA',
                  fontWeight: 600,
                  fontSize: '1rem',
                  cursor: 'pointer',
                  transition: 'all 0.3s',
                  boxShadow: activePlan === key ? '0 0 20px rgba(212,175,55,0.2)' : 'none',
                }}
              >
                {plan.name}
              </button>
            ))}
          </div>

          {/* Size Selector */}
          <div style={{
            display: 'flex', justifyContent: 'center', gap: '8px', flexWrap: 'wrap',
            background: '#0A0A0A', border: '1px solid #1a1a1a', borderRadius: '16px',
            padding: '8px', maxWidth: 'fit-content', margin: '0 auto'
          }}>
            {accountSizes.map(size => (
              <button
                key={size.size}
                onClick={() => setActiveSize(size.size)}
                style={{
                  padding: '10px 20px',
                  borderRadius: '10px',
                  background: activeSize === size.size ? '#222' : 'transparent',
                  color: activeSize === size.size ? '#fff' : '#6B7280',
                  fontWeight: 600,
                  fontSize: '0.95rem',
                  border: 'none',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                {size.label}
              </button>
            ))}
          </div>

          {/* Rules Table / Card */}
          <div style={{
            background: '#111',
            borderRadius: '24px',
            border: '1px solid #1a1a1a',
            overflow: 'hidden',
            boxShadow: '0 20px 40px rgba(0,0,0,0.5)'
          }}>
            <div style={{ padding: '32px', textAlign: 'center', borderBottom: '1px solid #1a1a1a' }}>
              <h3 style={{ fontSize: '1.5rem', color: '#fff', marginBottom: '8px' }}>{currentPlan.name}</h3>
              <p style={{ color: '#A1A1AA', fontSize: '0.95rem' }}>{currentPlan.description}</p>
            </div>

            <div className="grid md:grid-cols-2 gap-0">
              {currentPlan.rules.map((rule, idx) => (
                <div key={rule.label} style={{
                  padding: '20px 32px',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  borderBottom: '1px solid #1a1a1a',
                  borderRight: idx % 2 === 0 ? '1px solid #1a1a1a' : 'none',
                }}>
                  <span style={{ color: '#A1A1AA', fontSize: '0.95rem' }}>{rule.label}</span>
                  <span style={{ color: '#fff', fontWeight: 600, fontSize: '1rem' }}>
                    {rule.value === 'Yes' ? (
                      <Check size={20} color="#00C853" />
                    ) : (
                      rule.value
                    )}
                  </span>
                </div>
              ))}
            </div>

            {/* Price & CTA */}
            <div style={{
              padding: '32px',
              background: 'linear-gradient(180deg, #111 0%, #0A0A0A 100%)',
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px'
            }}>
              <div style={{ textAlign: 'center' }}>
                <span style={{ color: '#6B7280', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '1px' }}>One-time fee</span>
                <div style={{ fontSize: '3rem', fontWeight: 800, color: '#D4AF37', lineHeight: 1 }}>
                  ${currentPrice}
                </div>
              </div>
              <Link
                href={`/checkout?type=${activePlan === 'instant' ? 'instant-funding' : activePlan + '-evaluation'}&size=${activeSize}`}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: '8px',
                  background: 'linear-gradient(135deg, #D4AF37, #E6C66A)',
                  color: '#0A0A0A', padding: '16px 48px', borderRadius: '12px',
                  fontSize: '1.1rem', fontWeight: 700,
                  boxShadow: '0 10px 20px rgba(212,175,55,0.2)',
                  transition: 'transform 0.2s',
                }}
                onMouseEnter={e => (e.currentTarget.style.transform = 'translateY(-2px)')}
                onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0)')}
              >
                Start Challenge <ArrowRight size={20} />
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

export function PricingSection() {
  return null
}
