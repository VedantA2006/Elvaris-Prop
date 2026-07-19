'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion } from 'framer-motion'
import { Eye, EyeOff, Mail, Lock, User, ArrowRight, Loader2, Check } from 'lucide-react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { toast } from '@/components/ui/toaster'

const registerSchema = z.object({
  firstName: z.string().min(2, 'First name must be at least 2 characters').max(50),
  lastName: z.string().min(2, 'Last name must be at least 2 characters').max(50),
  email: z.string().email('Please enter a valid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Must contain an uppercase letter')
    .regex(/[0-9]/, 'Must contain a number'),
  confirmPassword: z.string(),
  referralCode: z.string().optional(),
  agreeToTerms: z.boolean().refine(val => val === true, 'You must agree to the terms'),
}).refine(data => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
})

type RegisterForm = z.infer<typeof registerSchema>

import { Suspense } from 'react'

function RegisterContent() {
  const [showPassword, setShowPassword] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()
  const queryClient = useQueryClient()
  const refCode = searchParams.get('ref') || ''

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: { referralCode: refCode },
  })

  const password = watch('password', '')

  const passwordStrength = {
    hasLength: password.length >= 8,
    hasUpper: /[A-Z]/.test(password),
    hasNumber: /[0-9]/.test(password),
  }

  const registerMutation = useMutation({
    mutationFn: (data: RegisterForm) =>
      axios.post('/api/auth/register', {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        password: data.password,
        referralCode: data.referralCode,
      }).then(r => r.data),
    onSuccess: (data) => {
      queryClient.setQueryData(['auth', 'me'], data)
      toast({
        title: 'Account created!',
        description: 'Please check your email to verify your account.',
        variant: 'success',
      })
      router.push('/dashboard')
    },
    onError: (err: unknown) => {
      const message = axios.isAxiosError(err)
        ? err.response?.data?.error || 'Registration failed'
        : 'Registration failed'
      toast({ title: 'Registration Failed', description: message, variant: 'destructive' })
    },
  })

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: '#0A0A0A', padding: '40px 20px',
    }}>
      <div style={{
        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
        background: 'radial-gradient(ellipse at 50% 0%, rgba(212,175,55,0.06) 0%, transparent 60%)',
        pointerEvents: 'none',
      }} />

      <div style={{ width: '100%', maxWidth: '480px', position: 'relative' }}>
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
            Create Account
          </h1>
          <p style={{ textAlign: 'center', color: '#6B7280', marginBottom: '32px', fontSize: '0.9rem' }}>
            Join 50,000+ traders and get funded today
          </p>

          <form onSubmit={handleSubmit(data => registerMutation.mutate(data))}>
            {/* Name row */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
              {(['firstName', 'lastName'] as const).map((field, i) => (
                <div key={field}>
                  <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#9CA3AF', marginBottom: '6px' }}>
                    {i === 0 ? 'First Name' : 'Last Name'}
                  </label>
                  <div style={{ position: 'relative' }}>
                    <User size={14} color="#6B7280" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
                    <input
                      {...register(field)}
                      placeholder={i === 0 ? 'John' : 'Doe'}
                      className="input-field"
                      style={{ paddingLeft: '34px', fontSize: '0.9rem' }}
                    />
                  </div>
                  {errors[field] && (
                    <p style={{ color: '#FF5252', fontSize: '0.75rem', marginTop: '4px' }}>{errors[field]?.message}</p>
                  )}
                </div>
              ))}
            </div>

            {/* Email */}
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#9CA3AF', marginBottom: '6px' }}>
                Email Address
              </label>
              <div style={{ position: 'relative' }}>
                <Mail size={14} color="#6B7280" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
                <input {...register('email')} type="email" placeholder="trader@example.com" className="input-field" style={{ paddingLeft: '34px' }} />
              </div>
              {errors.email && <p style={{ color: '#FF5252', fontSize: '0.75rem', marginTop: '4px' }}>{errors.email.message}</p>}
            </div>

            {/* Password */}
            <div style={{ marginBottom: '8px' }}>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#9CA3AF', marginBottom: '6px' }}>
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <Lock size={14} color="#6B7280" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  {...register('password')}
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  className="input-field"
                  style={{ paddingLeft: '34px', paddingRight: '40px' }}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#6B7280' }}>
                  {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>

            {/* Password strength */}
            {password && (
              <div style={{ display: 'flex', gap: '16px', marginBottom: '16px', padding: '12px', background: '#1a1a1a', borderRadius: '8px' }}>
                {[
                  { met: passwordStrength.hasLength, label: '8+ chars' },
                  { met: passwordStrength.hasUpper, label: 'Uppercase' },
                  { met: passwordStrength.hasNumber, label: 'Number' },
                ].map(({ met, label }) => (
                  <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Check size={12} color={met ? '#00C853' : '#4B5563'} />
                    <span style={{ fontSize: '0.75rem', color: met ? '#00C853' : '#4B5563' }}>{label}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Confirm Password */}
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#9CA3AF', marginBottom: '6px' }}>
                Confirm Password
              </label>
              <div style={{ position: 'relative' }}>
                <Lock size={14} color="#6B7280" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
                <input {...register('confirmPassword')} type="password" placeholder="••••••••" className="input-field" style={{ paddingLeft: '34px' }} />
              </div>
              {errors.confirmPassword && <p style={{ color: '#FF5252', fontSize: '0.75rem', marginTop: '4px' }}>{errors.confirmPassword.message}</p>}
            </div>

            {/* Referral Code */}
            {refCode && (
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#9CA3AF', marginBottom: '6px' }}>
                  Referral Code
                </label>
                <input {...register('referralCode')} className="input-field" style={{ color: '#D4AF37' }} />
              </div>
            )}

            {/* Terms */}
            <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', marginBottom: '24px' }}>
              <input {...register('agreeToTerms')} type="checkbox" id="terms" style={{ marginTop: '3px', accentColor: '#D4AF37' }} />
              <label htmlFor="terms" style={{ fontSize: '0.82rem', color: '#6B7280', lineHeight: 1.5, cursor: 'pointer' }}>
                I agree to the{' '}
                <Link href="/legal/terms" style={{ color: '#D4AF37' }}>Terms & Conditions</Link>{' '}
                and{' '}
                <Link href="/legal/privacy" style={{ color: '#D4AF37' }}>Privacy Policy</Link>
              </label>
            </div>
            {errors.agreeToTerms && <p style={{ color: '#FF5252', fontSize: '0.75rem', marginBottom: '16px' }}>{errors.agreeToTerms.message}</p>}

            <button
              type="submit"
              className="btn-primary"
              style={{ width: '100%', justifyContent: 'center', fontSize: '1rem', padding: '14px' }}
              disabled={registerMutation.isPending}
            >
              {registerMutation.isPending ? (
                <><Loader2 size={18} className="animate-spin" /> Creating Account...</>
              ) : (
                <>Create Account <ArrowRight size={18} /></>
              )}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '24px', color: '#6B7280', fontSize: '0.9rem' }}>
            Already have an account?{' '}
            <Link href="/login" style={{ color: '#D4AF37', fontWeight: 600 }}>Sign In</Link>
          </p>
        </motion.div>
      </div>
    </div>
  )
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div style={{minHeight:'100vh',background:'#0A0A0A'}} />}>
      <RegisterContent />
    </Suspense>
  )
}
