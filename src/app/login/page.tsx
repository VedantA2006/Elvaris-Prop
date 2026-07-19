'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion } from 'framer-motion'
import { Eye, EyeOff, Mail, Lock, ArrowRight, Loader2 } from 'lucide-react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { toast } from '@/components/ui/toaster'

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
})

type LoginForm = z.infer<typeof loginSchema>

import { Suspense } from 'react'

function LoginContent() {
  const [showPassword, setShowPassword] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()
  const queryClient = useQueryClient()
  const callbackUrl = searchParams.get('callbackUrl') || '/dashboard'

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) })

  const loginMutation = useMutation({
    mutationFn: (data: LoginForm) => axios.post('/api/auth/login', data).then(r => r.data),
    onSuccess: (data) => {
      queryClient.setQueryData(['auth', 'me'], data)
      toast({ title: `Welcome back, ${data.user.firstName}!`, variant: 'success' })
      router.push(data.user.role === 'admin' ? '/admin' : callbackUrl)
    },
    onError: (err: unknown) => {
      const message = axios.isAxiosError(err)
        ? err.response?.data?.error || 'Login failed'
        : 'Login failed'
      toast({ title: 'Login Failed', description: message, variant: 'destructive' })
    },
  })

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: '#0A0A0A', padding: '20px',
    }}>
      {/* Background gradient */}
      <div style={{
        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
        background: 'radial-gradient(ellipse at 50% 0%, rgba(212,175,55,0.06) 0%, transparent 60%)',
        pointerEvents: 'none',
      }} />

      <div style={{ width: '100%', maxWidth: '440px', position: 'relative' }}>
        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ textAlign: 'center', marginBottom: '32px' }}
        >
          <Link href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: 44, height: 44, borderRadius: '12px',
              background: 'linear-gradient(135deg, #D4AF37, #E6C66A)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '20px', fontWeight: 800, color: '#0A0A0A',
            }}>
              E
            </div>
            <span style={{ fontSize: '1.6rem', fontWeight: 800, color: '#fff', letterSpacing: '3px' }}>ELVARIS</span>
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card-gold"
          style={{ padding: '40px' }}
        >
          <h1 style={{ fontSize: '1.8rem', textAlign: 'center', marginBottom: '8px' }}>
            Welcome Back
          </h1>
          <p style={{ textAlign: 'center', color: '#6B7280', marginBottom: '32px', fontSize: '0.9rem' }}>
            Sign in to access your trading dashboard
          </p>

          <form onSubmit={handleSubmit(data => loginMutation.mutate(data))}>
            {/* Email */}
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#9CA3AF', marginBottom: '8px' }}>
                Email Address
              </label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} color="#6B7280" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                <input
                  {...register('email')}
                  type="email"
                  placeholder="trader@example.com"
                  className="input-field"
                  style={{ paddingLeft: '40px' }}
                  autoComplete="email"
                />
              </div>
              {errors.email && (
                <p style={{ color: '#FF5252', fontSize: '0.8rem', marginTop: '6px' }}>{errors.email.message}</p>
              )}
            </div>

            {/* Password */}
            <div style={{ marginBottom: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#9CA3AF' }}>Password</label>
                <Link href="/forgot-password" style={{ fontSize: '0.8rem', color: '#D4AF37' }}>
                  Forgot password?
                </Link>
              </div>
              <div style={{ position: 'relative' }}>
                <Lock size={16} color="#6B7280" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                <input
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  className="input-field"
                  style={{ paddingLeft: '40px', paddingRight: '44px' }}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none', cursor: 'pointer', color: '#6B7280',
                    padding: '4px',
                  }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && (
                <p style={{ color: '#FF5252', fontSize: '0.8rem', marginTop: '6px' }}>{errors.password.message}</p>
              )}
            </div>

            <button
              type="submit"
              className="btn-primary"
              style={{ width: '100%', justifyContent: 'center', fontSize: '1rem', padding: '14px' }}
              disabled={loginMutation.isPending}
            >
              {loginMutation.isPending ? (
                <><Loader2 size={18} className="animate-spin" /> Signing In...</>
              ) : (
                <>Sign In <ArrowRight size={18} /></>
              )}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '24px', color: '#6B7280', fontSize: '0.9rem' }}>
            Don&apos;t have an account?{' '}
            <Link href="/register" style={{ color: '#D4AF37', fontWeight: 600 }}>
              Get Funded Today
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div style={{minHeight:'100vh',background:'#0A0A0A'}} />}>
      <LoginContent />
    </Suspense>
  )
}
