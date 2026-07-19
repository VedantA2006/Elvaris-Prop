'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { motion } from 'framer-motion'
import { Check, ArrowRight, TrendingUp, Shield, Clock } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

interface Challenge {
  _id: string
  name: string
  type: string
  description: string
  steps: any[]
  profitSplit: number
  features: string[]
  rules: string[]
  pricing: Array<{ accountSize: number; price: number; originalPrice: number; isPopular: boolean }>
}

export default function PublicChallengesPage() {
  const router = useRouter()
  const [selectedSizes, setSelectedSizes] = useState<Record<string, number>>({})

  const { data, isLoading } = useQuery<{ challenges: Challenge[] }>({
    queryKey: ['public-challenges'],
    queryFn: () => axios.get('/api/challenges').then(r => r.data),
  })

  if (isLoading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="skeleton" style={{ width: 100, height: 100, borderRadius: '50%' }} />
      </div>
    )
  }

  const challenges = data?.challenges || []

  return (
    <div style={{ paddingTop: '120px', paddingBottom: '100px', background: '#0A0A0A' }}>
      
      <div className="container" style={{ textAlign: 'center', marginBottom: '80px' }}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="hero-title" style={{ fontSize: '3.5rem', marginBottom: '24px' }}>
            Choose Your <span className="text-gold-gradient">Path</span>
          </h1>
          <p className="hero-subtitle" style={{ maxWidth: '700px', margin: '0 auto' }}>
            Select the evaluation program that fits your trading style. 
            Pass the challenge and trade up to $2,000,000 with an 80% profit split.
          </p>
        </motion.div>
      </div>

      <div className="container">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {challenges.map((challenge, i) => {
            const defaultSize = challenge.pricing.find(p => p.isPopular)?.accountSize || challenge.pricing[0]?.accountSize
            const selectedSize = selectedSizes[challenge._id] || defaultSize
            const currentPricing = challenge.pricing.find(p => p.accountSize === selectedSize)

            return (
              <motion.div
                key={challenge._id}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="card-premium"
                style={{ 
                  padding: '40px 32px', display: 'flex', flexDirection: 'column',
                  position: 'relative', overflow: 'hidden'
                }}
              >
                {/* Glow effect */}
                <div style={{ position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)', width: '80%', height: '100px', background: 'radial-gradient(ellipse, rgba(212,175,55,0.15) 0%, transparent 70%)', filter: 'blur(30px)' }} />

                <div style={{ textAlign: 'center', marginBottom: '32px', position: 'relative' }}>
                  <h3 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#fff', marginBottom: '12px' }}>{challenge.name}</h3>
                  <p style={{ color: '#9CA3AF', fontSize: '0.9rem', lineHeight: 1.6 }}>{challenge.description}</p>
                </div>

                <div style={{ marginBottom: '32px' }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', color: '#9CA3AF', marginBottom: '12px', textAlign: 'center' }}>
                    Select Account Size
                  </label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center' }}>
                    {challenge.pricing.map(p => (
                      <button
                        key={p.accountSize}
                        onClick={() => setSelectedSizes(prev => ({ ...prev, [challenge._id]: p.accountSize }))}
                        style={{
                          padding: '8px 12px', borderRadius: '8px', fontSize: '0.85rem', fontWeight: 600,
                          border: '1px solid', cursor: 'pointer', transition: 'all 0.2s',
                          background: selectedSize === p.accountSize ? '#D4AF37' : 'transparent',
                          color: selectedSize === p.accountSize ? '#0A0A0A' : '#9CA3AF',
                          borderColor: selectedSize === p.accountSize ? '#D4AF37' : '#2a2a2a',
                        }}
                      >
                        {formatCurrency(p.accountSize).replace('.00', '')}
                      </button>
                    ))}
                  </div>
                </div>

                <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                  <p style={{ fontSize: '2.5rem', fontWeight: 800, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                    ${currentPricing?.price}
                    {currentPricing?.originalPrice != null && currentPricing?.price != null && currentPricing.originalPrice > currentPricing.price && (
                      <span style={{ fontSize: '1.2rem', color: '#6B7280', textDecoration: 'line-through', fontWeight: 400 }}>
                        ${currentPricing.originalPrice}
                      </span>
                    )}
                  </p>
                  <p style={{ color: '#D4AF37', fontSize: '0.85rem', fontWeight: 600, marginTop: '8px', letterSpacing: '1px', textTransform: 'uppercase' }}>
                    One-Time Fee
                  </p>
                </div>

                <button 
                  onClick={() => router.push(`/checkout?id=${challenge._id}&size=${selectedSize}`)}
                  className="btn-primary" 
                  style={{ width: '100%', justifyContent: 'center', marginBottom: '32px', padding: '16px', fontSize: '1.05rem' }}
                >
                  Start Challenge <ArrowRight size={18} />
                </button>

                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: '0.9rem', color: '#fff', fontWeight: 600, marginBottom: '16px' }}>Key Features:</p>
                  <ul style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {challenge.features.map((feature, idx) => (
                      <li key={idx} style={{ display: 'flex', alignItems: 'center', gap: '12px', color: '#E5E7EB', fontSize: '0.9rem' }}>
                        <div style={{ width: 20, height: 20, borderRadius: '10px', background: 'rgba(212,175,55,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <Check size={12} color="#D4AF37" />
                        </div>
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
