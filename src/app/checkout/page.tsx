'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useQuery, useMutation } from '@tanstack/react-query'
import axios from 'axios'
import { motion } from 'framer-motion'
import { Shield, CreditCard, Gift, Loader2, CheckCircle, ChevronRight, Lock } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'
import { toast } from '@/components/ui/toaster'

interface Challenge {
  _id: string
  name: string
  slug: string
  type: string
  pricing: Array<{ accountSize: number; price: number; originalPrice: number }>
}

import { Suspense } from 'react'

function CheckoutContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const challengeId = searchParams.get('id')
  const challengeSlug = searchParams.get('type')
  const sizeParam = searchParams.get('size')
  
  const [accountSize, setAccountSize] = useState<number>(sizeParam ? parseInt(sizeParam) : 0)
  const [coupon, setCoupon] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null)
  
  const { data, isLoading } = useQuery<{ challenges: Challenge[] }>({
    queryKey: ['challenges'],
    queryFn: () => axios.get('/api/challenges').then(r => r.data),
  })

  const challenge = data?.challenges?.find(c => c._id === challengeId || c.slug === challengeSlug)
  
  useEffect(() => {
    if (challenge && !accountSize) {
      setAccountSize(challenge.pricing[0].accountSize)
    }
  }, [challenge, accountSize])

  const validateCouponMutation = useMutation({
    mutationFn: (code: string) => axios.post('/api/coupons/validate', { code, challengeId: challenge?._id, accountSize }).then(r => r.data),
    onSuccess: (res) => {
      setAppliedCoupon(res.coupon)
      toast({ title: 'Coupon Applied!', description: `Discount applied successfully.`, variant: 'success' })
    },
    onError: (err: any) => {
      toast({ title: 'Invalid Coupon', description: err.response?.data?.error || 'Coupon validation failed', variant: 'destructive' })
      setAppliedCoupon(null)
    }
  })

  const checkoutMutation = useMutation({
    mutationFn: () => axios.post('/api/orders', {
      challengeId: challenge?._id,
      accountSize,
      couponCode: appliedCoupon?.code || coupon
    }).then(r => r.data),
    onSuccess: (res) => {
      if (res.invoiceUrl) {
        window.location.href = res.invoiceUrl
      } else {
        router.push('/dashboard/challenges')
      }
    },
    onError: (err: any) => {
      toast({ title: 'Checkout Failed', description: err.response?.data?.error || 'Failed to create order', variant: 'destructive' })
    }
  })

  if (isLoading || !challenge) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Loader2 size={48} color="#D4AF37" className="animate-spin" />
      </div>
    )
  }

  const selectedPricing = challenge.pricing.find(p => p.accountSize === accountSize)
  if (!selectedPricing) return null

  const originalPrice = selectedPricing.price
  let discountAmount = 0
  if (appliedCoupon) {
    if (appliedCoupon.type === 'percentage') {
      discountAmount = (originalPrice * appliedCoupon.value) / 100
      if (appliedCoupon.maxDiscountAmount) {
        discountAmount = Math.min(discountAmount, appliedCoupon.maxDiscountAmount)
      }
    } else {
      discountAmount = Math.min(originalPrice, appliedCoupon.value)
    }
  }
  const finalPrice = Math.max(0, originalPrice - discountAmount)

  return (
    <div style={{ minHeight: '100vh', paddingTop: '100px', paddingBottom: '60px', background: '#0A0A0A' }}>
      <div className="container" style={{ maxWidth: '1000px', margin: '0 auto' }}>
        
        <div style={{ marginBottom: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#9CA3AF', fontSize: '0.85rem', marginBottom: '16px' }}>
            <span style={{ cursor: 'pointer' }} onClick={() => router.push('/challenges')}>Challenges</span>
            <ChevronRight size={14} />
            <span style={{ color: '#fff' }}>Checkout</span>
          </div>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 800 }}>Complete Your <span className="text-gold-gradient">Purchase</span></h1>
        </div>

        <div className="grid lg:grid-cols-5 gap-8">
          
          {/* Left Col - Details */}
          <div className="lg:col-span-3">
            <div className="card-premium" style={{ padding: '32px', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '1.2rem', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Shield size={20} color="#D4AF37" /> Selected Challenge
              </h2>
              
              <div style={{ background: '#111', borderRadius: '12px', padding: '20px', border: '1px solid #1a1a1a', marginBottom: '24px' }}>
                <p style={{ color: '#D4AF37', fontSize: '0.8rem', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '8px' }}>
                  {challenge.name}
                </p>
                <p style={{ fontSize: '1.8rem', fontWeight: 800, color: '#fff', marginBottom: '8px' }}>
                  {formatCurrency(accountSize)} <span style={{ fontSize: '1rem', color: '#9CA3AF', fontWeight: 400 }}>Account</span>
                </p>
                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                  <span style={{ padding: '4px 10px', borderRadius: '6px', fontSize: '0.75rem', background: 'rgba(212,175,55,0.1)', color: '#D4AF37' }}>
                    80% Profit Split
                  </span>
                  <span style={{ padding: '4px 10px', borderRadius: '6px', fontSize: '0.75rem', background: 'rgba(212,175,55,0.1)', color: '#D4AF37' }}>
                    EA Allowed
                  </span>
                  <span style={{ padding: '4px 10px', borderRadius: '6px', fontSize: '0.75rem', background: 'rgba(212,175,55,0.1)', color: '#D4AF37' }}>
                    News Trading
                  </span>
                </div>
              </div>

              <h3 style={{ fontSize: '1rem', marginBottom: '16px', color: '#9CA3AF' }}>Select Account Size</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {challenge.pricing.map(p => (
                  <button
                    key={p.accountSize}
                    onClick={() => setAccountSize(p.accountSize)}
                    style={{
                      padding: '16px', borderRadius: '10px', border: '1px solid',
                      borderColor: accountSize === p.accountSize ? '#D4AF37' : '#1a1a1a',
                      background: accountSize === p.accountSize ? 'rgba(212,175,55,0.05)' : '#111',
                      color: '#fff', cursor: 'pointer', transition: '0.2s',
                    }}
                  >
                    <p style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '4px' }}>{formatCurrency(p.accountSize)}</p>
                    <p style={{ color: accountSize === p.accountSize ? '#D4AF37' : '#6B7280', fontSize: '0.9rem' }}>
                      ${p.price}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <div className="card-premium" style={{ padding: '32px' }}>
              <h2 style={{ fontSize: '1.2rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CreditCard size={20} color="#D4AF37" /> Payment Method
              </h2>
              
              <div style={{ 
                border: '1px solid #D4AF37', background: 'rgba(212,175,55,0.05)', 
                padding: '20px', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '16px' 
              }}>
                <div style={{ width: 48, height: 48, borderRadius: '24px', background: '#D4AF37', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ color: '#000', fontWeight: 800, fontSize: '1.2rem' }}>₿</span>
                </div>
                <div>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#fff', marginBottom: '4px' }}>Crypto (NOWPayments)</h3>
                  <p style={{ color: '#9CA3AF', fontSize: '0.85rem' }}>Pay securely with BTC, ETH, USDT, LTC, and 50+ other cryptocurrencies.</p>
                </div>
                <div style={{ marginLeft: 'auto' }}>
                  <CheckCircle size={24} color="#D4AF37" />
                </div>
              </div>
            </div>
          </div>

          {/* Right Col - Summary */}
          <div className="lg:col-span-2">
            <div className="card-premium" style={{ padding: '32px', position: 'sticky', top: '100px' }}>
              <h2 style={{ fontSize: '1.2rem', marginBottom: '24px' }}>Order Summary</h2>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                <span style={{ color: '#9CA3AF' }}>{challenge.name} - {formatCurrency(accountSize)}</span>
                <span style={{ color: '#fff' }}>${originalPrice}</span>
              </div>
              
              {appliedCoupon && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px', color: '#00C853' }}>
                  <span>Discount ({appliedCoupon.code})</span>
                  <span>-${discountAmount.toFixed(2)}</span>
                </div>
              )}

              <div style={{ borderTop: '1px solid #1a1a1a', margin: '20px 0' }} />

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <span style={{ color: '#fff', fontWeight: 600, fontSize: '1.1rem' }}>Total Amount</span>
                <span style={{ color: '#D4AF37', fontWeight: 800, fontSize: '1.6rem' }}>${finalPrice.toFixed(2)}</span>
              </div>

              {/* Coupon Form */}
              {!appliedCoupon ? (
                <div style={{ display: 'flex', gap: '8px', marginBottom: '32px' }}>
                  <div style={{ position: 'relative', flex: 1 }}>
                    <Gift size={16} color="#6B7280" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                    <input
                      value={coupon}
                      onChange={e => setCoupon(e.target.value.toUpperCase())}
                      placeholder="Discount Code"
                      className="input-field"
                      style={{ paddingLeft: '36px' }}
                    />
                  </div>
                  <button 
                    onClick={() => validateCouponMutation.mutate(coupon)}
                    disabled={!coupon || validateCouponMutation.isPending}
                    className="btn-ghost"
                    style={{ padding: '0 16px' }}
                  >
                    {validateCouponMutation.isPending ? <Loader2 size={16} className="animate-spin" /> : 'Apply'}
                  </button>
                </div>
              ) : (
                <div style={{ background: 'rgba(0,200,83,0.1)', padding: '12px 16px', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#00C853', fontSize: '0.9rem', fontWeight: 600 }}>
                    <CheckCircle size={16} /> Coupon Applied
                  </div>
                  <button onClick={() => setAppliedCoupon(null)} style={{ background: 'none', border: 'none', color: '#6B7280', fontSize: '0.8rem', cursor: 'pointer' }}>Remove</button>
                </div>
              )}

              <button
                onClick={() => checkoutMutation.mutate()}
                disabled={checkoutMutation.isPending}
                className="btn-primary"
                style={{ width: '100%', justifyContent: 'center', padding: '18px', fontSize: '1rem', height: 'auto' }}
              >
                {checkoutMutation.isPending ? (
                  <Loader2 size={20} className="animate-spin" />
                ) : (
                  <>
                    <Lock size={18} />
                    Complete Payment Securely
                  </>
                )}
              </button>

              <p style={{ textAlign: 'center', color: '#6B7280', fontSize: '0.75rem', marginTop: '16px' }}>
                By proceeding, you agree to our Terms of Service and Refund Policy.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0A0A0A' }}>
        <Loader2 size={48} color="#D4AF37" className="animate-spin" />
      </div>
    }>
      <CheckoutContent />
    </Suspense>
  )
}

