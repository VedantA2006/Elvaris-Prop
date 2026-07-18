'use client'

import { useRef, useEffect } from 'react'
import { motion, useInView } from 'framer-motion'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { formatNumber } from '@/lib/utils'

// ============================================================
// WEBGL GOLD SHIMMER BACKGROUND
// ============================================================
function GoldShaderBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    function syncSize() {
      if (!canvas) return
      const w = canvas.clientWidth || 1280
      const h = canvas.clientHeight || 720
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
      }
    }

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(syncSize)
      ro.observe(canvas)
    }
    syncSize()

    const gl = canvas.getContext('webgl') || (canvas as any).getContext('experimental-webgl') as WebGLRenderingContext | null
    if (!gl) return

    const vs = `attribute vec2 a_position;
varying vec2 v_texCoord;
void main() {
  v_texCoord = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}`
    const fs = `precision highp float;
uniform float u_time;
uniform vec2 u_resolution;
void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution.xy;
    vec3 color2 = vec3(0.96, 0.62, 0.04);
    vec3 color3 = vec3(0.85, 0.47, 0.02);
    float noise = sin(uv.x * 2.0 + u_time * 0.5) * 0.5 + 0.5;
    vec3 baseGold = mix(color2, color3, uv.y + noise * 0.2);
    float shimmer = pow(sin(uv.x * 4.0 - u_time * 2.0 + uv.y * 2.0), 10.0) * 0.15;
    vec3 finalColor = baseGold + shimmer;
    float dist = distance(uv, vec2(0.5));
    finalColor *= smoothstep(1.2, 0.2, dist);
    gl_FragColor = vec4(finalColor, 1.0);
}`

    function cs(type: number, src: string) {
      const s = gl!.createShader(type)!
      gl!.shaderSource(s, src)
      gl!.compileShader(s)
      return s
    }

    const prog = gl.createProgram()!
    gl.attachShader(prog, cs(gl.VERTEX_SHADER, vs))
    gl.attachShader(prog, cs(gl.FRAGMENT_SHADER, fs))
    gl.linkProgram(prog)
    gl.useProgram(prog)

    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const pos = gl.getAttribLocation(prog, 'a_position')
    gl.enableVertexAttribArray(pos)
    gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0)

    const uTime = gl.getUniformLocation(prog, 'u_time')
    const uRes = gl.getUniformLocation(prog, 'u_resolution')

    let rafId: number
    function render(t: number) {
      syncSize()
      gl!.viewport(0, 0, canvas!.width, canvas!.height)
      if (uTime) gl!.uniform1f(uTime, t * 0.001)
      if (uRes) gl!.uniform2f(uRes, canvas!.width, canvas!.height)
      gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, 4)
      rafId = requestAnimationFrame(render)
    }
    rafId = requestAnimationFrame(render)

    return () => cancelAnimationFrame(rafId)
  }, [])

  return (
    <canvas
      ref={canvasRef}
      style={{ display: 'block', width: '100%', height: '100%', position: 'absolute', inset: 0, opacity: 0.4, pointerEvents: 'none', zIndex: 0 }}
    />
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
    const end = value
    const increment = end / (duration / 16)
    let current = 0
    const timer = setInterval(() => {
      current += increment
      if (current >= end) { current = end; clearInterval(timer) }
      if (ref.current) ref.current.textContent = prefix + formatNumber(Math.floor(current)) + suffix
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
    <section
      style={{
        position: 'relative', minHeight: '100vh', overflowX: 'hidden',
        display: 'flex', alignItems: 'center',
        background: '#050505',
        backgroundImage: 'linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)',
        backgroundSize: '20px 20px',
      }}
    >
      {/* WebGL Gold Shimmer */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
        <GoldShaderBackground />
      </div>

      <div style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: '1536px', margin: '0 auto', padding: '0 24px', paddingTop: '120px', paddingBottom: '80px' }}>
        <div className="grid md:grid-cols-2 gap-12 items-center" style={{ minHeight: '70vh' }}>
          {/* Left: Content */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              style={{ width: 'fit-content' }}
            >
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: '8px',
                padding: '6px 12px', borderRadius: '9999px',
                background: 'rgba(42,42,42,0.8)', border: '1px solid rgba(83,68,52,0.3)',
                color: '#ffc174', fontSize: '11px', fontWeight: 600, letterSpacing: '0.05em',
              }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#56e5a9', boxShadow: '0 0 10px #56e5a9', flexShrink: 0 }} />
                150,000+ Funded Traders Worldwide
              </div>
            </motion.div>

            {/* Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              style={{
                fontSize: 'clamp(40px, 6vw, 56px)', lineHeight: 1.1,
                fontWeight: 900, letterSpacing: '-0.04em', color: '#e5e2e1', margin: 0,
              }}
            >
              Trade Like Institutions.<br />
              <span style={{
                background: 'linear-gradient(to right, #ffc174, #e5e2e1)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              }}>
                Funded by Elvaris.
              </span>
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              style={{ color: '#d8c3ad', fontSize: '18px', lineHeight: 1.6, maxWidth: '500px', margin: 0 }}
            >
              Access up to $300,000 in simulated capital. Keep up to 90% of your profits with zero liability for losses. Institutional-grade execution conditions for retail traders.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}
            >
              <Link
                href="/challenges"
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: '8px',
                  background: 'linear-gradient(135deg, #ffc174, #ffb95f)',
                  color: '#131313', padding: '16px 32px', borderRadius: '4px',
                  fontWeight: 600, fontSize: '18px', textDecoration: 'none',
                  boxShadow: '0 0 15px rgba(255,193,116,0.15)',
                  transition: 'all 0.3s',
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLElement).style.boxShadow = '0 0 25px rgba(255,193,116,0.3)'
                  ;(e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)'
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLElement).style.boxShadow = '0 0 15px rgba(255,193,116,0.15)'
                  ;(e.currentTarget as HTMLElement).style.transform = 'translateY(0)'
                }}
              >
                Start Challenge
                <ArrowRight size={20} />
              </Link>
              <Link
                href="/challenges"
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: '8px',
                  background: 'transparent', color: '#ffc174',
                  border: '1px solid rgba(255,193,116,0.5)',
                  padding: '16px 32px', borderRadius: '4px',
                  fontWeight: 600, fontSize: '18px', textDecoration: 'none',
                  transition: 'all 0.3s',
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLElement).style.background = 'rgba(255,193,116,0.1)'
                  ;(e.currentTarget as HTMLElement).style.borderColor = '#ffc174'
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLElement).style.background = 'transparent'
                  ;(e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,193,116,0.5)'
                }}
              >
                View Programs
              </Link>
            </motion.div>
          </div>

          {/* Right: Dashboard Card */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            style={{ position: 'relative', height: '500px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            {/* Glow */}
            <div style={{ position: 'absolute', inset: 0, background: 'rgba(255,193,116,0.05)', borderRadius: '50%', filter: 'blur(100px)' }} />

            {/* Main card */}
            <div style={{
              background: 'rgba(10,10,10,0.6)', backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255,255,255,0.05)', borderRadius: '16px',
              padding: '32px', width: '100%', maxWidth: '420px', position: 'relative', zIndex: 1,
            }}>
              <p style={{ fontSize: '12px', color: '#d8c3ad', marginBottom: '8px' }}>FUNDED ACCOUNT</p>
              <p style={{ fontSize: '2.5rem', fontWeight: 800, color: '#fff', marginBottom: '4px' }}>
                $<AnimatedCounter value={127485} />
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px' }}>
                <span style={{ background: 'rgba(86,229,169,0.1)', color: '#56e5a9', padding: '4px 10px', borderRadius: '999px', fontSize: '12px', fontWeight: 700 }}>+12.4%</span>
                <span style={{ fontSize: '12px', color: '#d8c3ad' }}>this month</span>
              </div>

              {/* Fake sparkline */}
              <svg viewBox="0 0 200 60" style={{ width: '100%', height: '60px', marginBottom: '24px' }}>
                <defs>
                  <linearGradient id="hg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ffc174" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#ffc174" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path d="M0 50 C20 40, 40 45, 60 30 C80 15, 100 20, 120 10 C140 0, 160 5, 180 2 L180 60 L0 60 Z" fill="url(#hg)" />
                <path d="M0 50 C20 40, 40 45, 60 30 C80 15, 100 20, 120 10 C140 0, 160 5, 180 2" fill="none" stroke="#ffc174" strokeWidth="1.5" strokeLinecap="round" />
                <circle cx="180" cy="2" r="3" fill="#ffc174" />
              </svg>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
                {[
                  { label: 'Profit', value: '+$27,485', color: '#56e5a9' },
                  { label: 'Win Rate', value: '67.3%', color: '#ffc174' },
                  { label: 'Drawdown', value: '3.2%', color: '#ffb4ab' },
                ].map(({ label, value, color }) => (
                  <div key={label} style={{ textAlign: 'center' }}>
                    <p style={{ fontSize: '11px', color: '#d8c3ad', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</p>
                    <p style={{ fontSize: '14px', fontWeight: 700, color }}>{value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Floating badge - speed */}
            <motion.div
              animate={{ y: [-8, 8, -8] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              style={{
                position: 'absolute', top: 40, right: 0,
                background: 'rgba(10,10,10,0.6)', backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255,255,255,0.05)', borderRadius: '12px',
                padding: '12px 16px', display: 'flex', alignItems: 'center', gap: '12px', zIndex: 2,
              }}
            >
              <span style={{ fontSize: '20px' }}>⚡</span>
              <div>
                <p style={{ fontSize: '11px', color: '#d8c3ad', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '2px' }}>Execution Speed</p>
                <p style={{ fontSize: '18px', fontWeight: 600, color: '#ffc174' }}>&lt;1ms</p>
              </div>
            </motion.div>

            {/* Floating badge - profit split */}
            <motion.div
              animate={{ y: [8, -8, 8] }}
              transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
              style={{
                position: 'absolute', bottom: 80, left: 0,
                background: 'rgba(10,10,10,0.6)', backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255,255,255,0.05)', borderRadius: '12px',
                padding: '12px 16px', display: 'flex', alignItems: 'center', gap: '12px', zIndex: 2,
              }}
            >
              <span style={{ fontSize: '20px' }}>💰</span>
              <div>
                <p style={{ fontSize: '11px', color: '#d8c3ad', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '2px' }}>Profit Split</p>
                <p style={{ fontSize: '18px', fontWeight: 600, color: '#ffc174' }}>Up to 90%</p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

// ============================================================
// TRUST STATISTICS SECTION
// ============================================================
const stats = [
  { value: 150000, label: 'Funded Traders', prefix: '', suffix: '+' },
  { value: 12500000, label: 'Total Payouts', prefix: '$', suffix: '+' },
  { value: 8500, label: 'Funded Accounts', prefix: '', suffix: '+' },
  { value: 150, label: 'Countries', prefix: '', suffix: '+' },
]

export function TrustStats() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <section ref={ref} style={{ padding: '80px 0', background: '#111111', borderTop: '1px solid #1a1a1a', borderBottom: '1px solid #1a1a1a' }}>
      <div style={{ maxWidth: '1536px', margin: '0 auto', padding: '0 24px' }}>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              style={{ textAlign: 'center' }}
            >
              <div style={{ fontSize: '2.5rem', color: '#ffc174', fontWeight: 800, marginBottom: '8px', fontFamily: 'JetBrains Mono, monospace' }}>
                {inView && (
                  <AnimatedCounter value={stat.value} prefix={stat.prefix} suffix={stat.suffix} />
                )}
              </div>
              <p style={{ fontSize: '0.9rem', color: '#d8c3ad' }}>{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
