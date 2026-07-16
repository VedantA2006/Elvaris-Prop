'use client'

import { useRef, useEffect } from 'react'
import { motion, useInView } from 'framer-motion'
import Link from 'next/link'
import { ArrowRight, TrendingUp, Shield, Zap, Globe, Award, ChevronDown } from 'lucide-react'
import { formatNumber } from '@/lib/utils'

// ============================================================
// FLOATING PARTICLES
// ============================================================
function Particles() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animationId: number
    const particles: Array<{
      x: number; y: number; vx: number; vy: number
      size: number; opacity: number; color: string
    }> = []

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    const colors = ['#D4AF37', '#E6C66A', '#B8941E', 'rgba(212,175,55,0.4)']

    for (let i = 0; i < 80; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        size: Math.random() * 2 + 0.5,
        opacity: Math.random() * 0.6 + 0.1,
        color: colors[Math.floor(Math.random() * colors.length)],
      })
    }

    function animate() {
      animationId = requestAnimationFrame(animate)
      ctx!.clearRect(0, 0, canvas!.width, canvas!.height)

      particles.forEach(p => {
        p.x += p.vx
        p.y += p.vy
        if (p.x < 0 || p.x > canvas!.width) p.vx *= -1
        if (p.y < 0 || p.y > canvas!.height) p.vy *= -1

        ctx!.beginPath()
        ctx!.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx!.fillStyle = p.color
        ctx!.globalAlpha = p.opacity
        ctx!.fill()
      })
      ctx!.globalAlpha = 1
    }

    animate()
    return () => {
      cancelAnimationFrame(animationId)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none"
      style={{ zIndex: 0 }}
    />
  )
}

// ============================================================
// ANIMATED TRADING CHART
// ============================================================
function TradingChart() {
  const data = [20, 35, 28, 45, 38, 55, 48, 65, 58, 72, 68, 80, 75, 90, 85, 95]

  const maxVal = Math.max(...data)
  const minVal = Math.min(...data)
  const range = maxVal - minVal

  const points = data.map((val, i) => ({
    x: (i / (data.length - 1)) * 100,
    y: 100 - ((val - minVal) / range) * 80 - 10,
  }))

  const pathD = points.reduce((acc, point, i) => {
    if (i === 0) return `M ${point.x} ${point.y}`
    const prev = points[i - 1]
    const cx1 = prev.x + (point.x - prev.x) / 3
    const cx2 = prev.x + (2 * (point.x - prev.x)) / 3
    return `${acc} C ${cx1} ${prev.y} ${cx2} ${point.y} ${point.x} ${point.y}`
  }, '')

  const areaD = `${pathD} L 100 100 L 0 100 Z`

  return (
    <div className="relative w-full h-64 overflow-hidden rounded-xl"
      style={{ background: 'linear-gradient(180deg, #111111 0%, #0A0A0A 100%)', border: '1px solid #222' }}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full">
        <defs>
          <linearGradient id="chartGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#D4AF37" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* Grid lines */}
        {[25, 50, 75].map(y => (
          <line key={y} x1="0" y1={y} x2="100" y2={y}
            stroke="#1a1a1a" strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
        ))}
        {/* Area fill */}
        <motion.path
          d={areaD}
          fill="url(#chartGradient)"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.5 }}
        />
        {/* Line */}
        <motion.path
          d={pathD}
          fill="none"
          stroke="#D4AF37"
          strokeWidth="0.8"
          vectorEffect="non-scaling-stroke"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 2, ease: 'easeInOut' }}
        />
        {/* Current price dot */}
        <motion.circle
          cx={points[points.length - 1].x}
          cy={points[points.length - 1].y}
          r="1.5"
          fill="#D4AF37"
          initial={{ scale: 0 }}
          animate={{ scale: [1, 1.4, 1] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        />
      </svg>
      {/* Chart labels */}
      <div className="absolute top-3 left-4 flex items-center gap-2">
        <span style={{ fontSize: '10px', color: '#9CA3AF' }}>XAUUSD</span>
        <span style={{ fontSize: '11px', fontWeight: 700, color: '#00C853' }}>+2.34%</span>
      </div>
      <div className="absolute top-3 right-4">
        <span style={{ fontSize: '12px', fontWeight: 700, color: '#D4AF37' }}>$2,342.50</span>
      </div>
    </div>
  )
}

// ============================================================
// ANIMATED COUNTER
// ============================================================
function AnimatedCounter({ value, prefix = '', suffix = '', duration = 2000 }: {
  value: number; prefix?: string; suffix?: string; duration?: number
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true })

  useEffect(() => {
    if (!inView || !ref.current) return
    const start = 0
    const end = value
    const increment = end / (duration / 16)
    let current = start

    const timer = setInterval(() => {
      current += increment
      if (current >= end) {
        current = end
        clearInterval(timer)
      }
      if (ref.current) {
        ref.current.textContent = prefix + formatNumber(Math.floor(current)) + suffix
      }
    }, 16)

    return () => clearInterval(timer)
  }, [inView, value, prefix, suffix, duration])

  return <span ref={ref}>{prefix}0{suffix}</span>
}

// ============================================================
// HERO SECTION
// ============================================================
export function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden"
      style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(212,175,55,0.08) 0%, #0A0A0A 60%)' }}>

      <Particles />

      {/* Background grid */}
      <div className="absolute inset-0 pointer-events-none" style={{
        backgroundImage: 'linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)',
        backgroundSize: '60px 60px',
        zIndex: 0,
      }} />

      {/* Radial glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
        style={{
          width: '600px', height: '600px',
          background: 'radial-gradient(circle, rgba(212,175,55,0.06) 0%, transparent 70%)',
          zIndex: 0,
        }} />

      <div className="container relative" style={{ zIndex: 1 }}>
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left: Content */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="badge badge-gold mb-6" style={{ width: 'fit-content' }}>
                <Zap size={12} />
                Elite Prop Trading Firm
              </div>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              style={{ marginBottom: '24px' }}
            >
              Trade with{' '}
              <span className="text-gold-gradient">$200,000</span>
              <br />
              Keep 80% of Profits
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              style={{ fontSize: '1.2rem', marginBottom: '40px', maxWidth: '480px' }}
            >
              Join over <strong style={{ color: '#fff' }}>50,000 traders</strong> worldwide who trust Elvaris for funded accounts, real-time analytics, and instant payouts.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-wrap gap-4"
              style={{ marginBottom: '48px' }}
            >
              <Link href="/challenges" className="btn-primary" style={{ fontSize: '1rem', padding: '14px 32px' }}>
                Start Challenge <ArrowRight size={18} />
              </Link>
              <Link href="/about" className="btn-secondary" style={{ fontSize: '1rem', padding: '14px 32px' }}>
                How It Works
              </Link>
            </motion.div>

            {/* Trust indicators */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="flex flex-wrap gap-6"
            >
              {[
                { icon: Shield, text: 'Regulated & Secure' },
                { icon: Zap, text: 'Instant Payouts' },
                { icon: Globe, text: '150+ Countries' },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-2">
                  <div style={{
                    width: 32, height: 32, borderRadius: '50%',
                    background: 'rgba(212,175,55,0.1)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Icon size={14} color="#D4AF37" />
                  </div>
                  <span style={{ fontSize: '0.9rem', color: '#9CA3AF' }}>{text}</span>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Right: Visual */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <div style={{ position: 'relative' }}>
              {/* Main chart card */}
              <div className="card-premium" style={{ padding: '24px' }}>
                <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <p style={{ fontSize: '0.8rem', color: '#9CA3AF', marginBottom: '4px' }}>Account Balance</p>
                    <p style={{ fontSize: '2rem', fontWeight: 800, color: '#fff' }}>
                      $<AnimatedCounter value={127485} />
                    </p>
                  </div>
                  <div className="badge badge-success">
                    <TrendingUp size={12} />
                    +12.4%
                  </div>
                </div>
                <TradingChart />
                <div className="grid grid-cols-3 gap-4" style={{ marginTop: '16px' }}>
                  {[
                    { label: 'Profit', value: '+$27,485', color: '#00C853' },
                    { label: 'Win Rate', value: '67.3%', color: '#D4AF37' },
                    { label: 'Drawdown', value: '3.2%', color: '#FF5252' },
                  ].map(({ label, value, color }) => (
                    <div key={label} style={{ textAlign: 'center' }}>
                      <p style={{ fontSize: '0.75rem', color: '#9CA3AF', marginBottom: '2px' }}>{label}</p>
                      <p style={{ fontSize: '1rem', fontWeight: 700, color }}>{value}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Floating badge - payout */}
              <motion.div
                animate={{ y: [-8, 8, -8] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                style={{
                  position: 'absolute', top: -20, right: -20,
                  background: '#111', border: '1px solid #D4AF37',
                  borderRadius: '12px', padding: '12px 16px',
                  boxShadow: '0 0 30px rgba(212,175,55,0.2)',
                  whiteSpace: 'nowrap',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#00C853', animation: 'pulse-gold 1.5s infinite' }} />
                  <span style={{ fontSize: '0.8rem', color: '#fff', fontWeight: 600 }}>
                    Payout Approved <span style={{ color: '#D4AF37' }}>$4,200</span>
                  </span>
                </div>
              </motion.div>

              {/* Floating badge - funded */}
              <motion.div
                animate={{ y: [8, -8, 8] }}
                transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
                style={{
                  position: 'absolute', bottom: -20, left: -20,
                  background: '#111', border: '1px solid #222',
                  borderRadius: '12px', padding: '12px 16px',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
                  whiteSpace: 'nowrap',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Award size={16} color="#D4AF37" />
                  <span style={{ fontSize: '0.8rem', color: '#9CA3AF' }}>
                    New Funded Trader <span style={{ color: '#fff' }}>@AlexT</span>
                  </span>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
        >
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            style={{ color: '#9CA3AF', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}
          >
            <span style={{ fontSize: '0.7rem', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Scroll</span>
            <ChevronDown size={16} />
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}

// ============================================================
// TRUST STATISTICS SECTION
// ============================================================
const stats = [
  { value: 50000, label: 'Active Traders', prefix: '', suffix: '+' },
  { value: 12500000, label: 'Total Payouts', prefix: '$', suffix: '+' },
  { value: 8500, label: 'Funded Accounts', prefix: '', suffix: '+' },
  { value: 150, label: 'Countries', prefix: '', suffix: '+' },
]

export function TrustStats() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <section ref={ref} style={{ padding: '80px 0', background: '#111111', borderTop: '1px solid #1a1a1a', borderBottom: '1px solid #1a1a1a' }}>
      <div className="container">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              style={{ textAlign: 'center' }}
            >
              <div className="stat-value" style={{ fontSize: '2.5rem', color: '#D4AF37', marginBottom: '8px' }}>
                {inView && (
                  <AnimatedCounter value={stat.value} prefix={stat.prefix} suffix={stat.suffix} />
                )}
              </div>
              <p className="stat-label" style={{ fontSize: '0.9rem' }}>{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
