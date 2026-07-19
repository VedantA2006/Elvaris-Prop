'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  TrendingUp, TrendingDown, Target, Shield, Clock, 
  ChevronRight, Activity, Zap, Award, ArrowRight
} from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { formatCurrency } from '@/lib/utils'

export default function DashboardHome() {
  const { data: authData } = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: () => axios.get('/api/auth/me').then(r => r.data),
  })
  
  const user = authData?.user

  const { data: accountsData } = useQuery({
    queryKey: ['dashboard-accounts'],
    queryFn: () => axios.get('/api/dashboard/accounts').then(r => r.data),
  })

  // Get the most recent active or funded account
  const activeAccount = accountsData?.accounts?.find((a: any) => a.status === 'active' || a.status === 'funded')

  // Map to command center format or default zero state
  const accountMetrics = {
    balance: activeAccount?.metrics?.balance || 0,
    equity: activeAccount?.metrics?.equity || 0,
    floatingPnL: (activeAccount?.metrics?.equity || 0) - (activeAccount?.metrics?.balance || 0),
    dailyDrawdown: activeAccount?.metrics?.dailyDrawdown || 0,
    dailyDrawdownLimit: activeAccount?.metrics?.dailyDrawdownLimit || 5000,
    maxDrawdown: activeAccount?.metrics?.maxDrawdown || 0,
    maxDrawdownLimit: activeAccount?.metrics?.maxDrawdownLimit || 10000,
    profitTarget: activeAccount?.metrics?.profitTarget || 10000,
    currentProfit: Math.max(0, (activeAccount?.metrics?.balance || 0) - (activeAccount?.accountSize || 0)),
    winRate: 64.2, // Still mock until cTrader integration
    daysTraded: 12,
    minDays: 5
  }

  return (
    <div style={{ paddingBottom: '64px' }}>
      {/* Top Hero Section */}
      <div style={{ 
        background: 'linear-gradient(135deg, #111 0%, #0a0a0a 100%)', 
        borderRadius: '20px', padding: '32px', marginBottom: '32px',
        border: '1px solid rgba(255,255,255,0.05)',
        display: 'flex', flexDirection: 'column', gap: '24px',
        position: 'relative', overflow: 'hidden'
      }}>
        <div style={{ position: 'absolute', top: -100, right: -100, width: 300, height: 300, background: 'radial-gradient(circle, rgba(212,175,55,0.1) 0%, rgba(0,0,0,0) 70%)', zIndex: 0 }} />
        
        <div style={{ position: 'relative', zIndex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '24px' }}>
          <div>
            <h1 style={{ fontSize: '2.5rem', fontWeight: 800, color: '#fff', marginBottom: '8px', letterSpacing: '-0.5px' }}>
              Welcome back, {user?.firstName || 'Trader'}
            </h1>
            <p style={{ color: '#A1A1AA', fontSize: '1.1rem' }}>Your $100k Phase 1 Evaluation is looking highly profitable today.</p>
          </div>
          <div style={{ display: 'flex', gap: '16px' }}>
            <div style={{ background: 'rgba(0,200,83,0.1)', border: '1px solid rgba(0,200,83,0.2)', padding: '12px 20px', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: 12, height: 12, borderRadius: '50%', background: '#00C853', boxShadow: '0 0 10px #00C853', animation: 'pulse 2s infinite' }} />
              <div>
                <p style={{ color: '#00C853', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px' }}>Account Status</p>
                <p style={{ color: '#fff', fontSize: '1rem', fontWeight: 600 }}>Active - Passing</p>
              </div>
            </div>
            <div style={{ background: '#111', border: '1px solid rgba(255,255,255,0.1)', padding: '12px 20px', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Award size={24} color="#D4AF37" />
              <div>
                <p style={{ color: '#A1A1AA', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px' }}>Trader Rank</p>
                <p style={{ color: '#fff', fontSize: '1rem', fontWeight: 600 }}>Elite</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-8">
        {/* Command Center (2/3 width) */}
        <div className="xl:col-span-2" style={{ background: '#111', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.05)', overflow: 'hidden' }}>
          <div style={{ padding: '24px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Activity size={20} color="#3B82F6" /> Command Center
            </h2>
            <select style={{ background: '#050505', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '6px 12px', borderRadius: '6px', fontSize: '0.85rem', outline: 'none' }}>
              {accountsData?.accounts?.map((acc: any) => (
                <option key={acc._id} value={acc._id}>Account #{acc.accountNumber} ({formatCurrency(acc.accountSize)})</option>
              )) || <option>No Accounts</option>}
            </select>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-0">
            {/* Balance */}
            <div style={{ padding: '24px', borderRight: '1px solid rgba(255,255,255,0.05)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
              <p style={{ color: '#A1A1AA', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', marginBottom: '8px' }}>Balance</p>
              <h3 style={{ color: '#fff', fontSize: '1.5rem', fontWeight: 700 }}>{formatCurrency(accountMetrics.balance)}</h3>
            </div>
            {/* Equity */}
            <div style={{ padding: '24px', borderRight: '1px solid rgba(255,255,255,0.05)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
              <p style={{ color: '#A1A1AA', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', marginBottom: '8px' }}>Equity</p>
              <h3 style={{ color: '#D4AF37', fontSize: '1.5rem', fontWeight: 700 }}>{formatCurrency(accountMetrics.equity)}</h3>
            </div>
            {/* Floating PnL */}
            <div style={{ padding: '24px', borderRight: '1px solid rgba(255,255,255,0.05)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
              <p style={{ color: '#A1A1AA', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', marginBottom: '8px' }}>Floating PnL</p>
              <h3 style={{ color: '#00C853', fontSize: '1.5rem', fontWeight: 700 }}>+{formatCurrency(accountMetrics.floatingPnL)}</h3>
            </div>
            {/* Win Rate */}
            <div style={{ padding: '24px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
              <p style={{ color: '#A1A1AA', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', marginBottom: '8px' }}>Win Rate</p>
              <h3 style={{ color: '#fff', fontSize: '1.5rem', fontWeight: 700 }}>{accountMetrics.winRate}%</h3>
            </div>
          </div>

          {/* Progress Visualizations */}
          <div style={{ padding: '24px', background: 'rgba(0,0,0,0.2)' }}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Profit Target */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ color: '#A1A1AA', fontSize: '0.875rem', fontWeight: 600 }}>Profit Target</span>
                  <span style={{ color: '#fff', fontSize: '0.875rem', fontWeight: 700 }}>{formatCurrency(accountMetrics.currentProfit)} / {formatCurrency(accountMetrics.profitTarget)}</span>
                </div>
                <div style={{ height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', overflow: 'hidden' }}>
                  <motion.div initial={{ width: 0 }} animate={{ width: `${(accountMetrics.currentProfit / accountMetrics.profitTarget) * 100}%` }} transition={{ duration: 1, delay: 0.2 }} style={{ height: '100%', background: '#00C853', borderRadius: '4px' }} />
                </div>
              </div>

              {/* Daily Drawdown */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ color: '#A1A1AA', fontSize: '0.875rem', fontWeight: 600 }}>Daily Drawdown Used</span>
                  <span style={{ color: '#fff', fontSize: '0.875rem', fontWeight: 700 }}>{formatCurrency(accountMetrics.dailyDrawdown)} / {formatCurrency(accountMetrics.dailyDrawdownLimit)}</span>
                </div>
                <div style={{ height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', overflow: 'hidden' }}>
                  <motion.div initial={{ width: 0 }} animate={{ width: `${(accountMetrics.dailyDrawdown / accountMetrics.dailyDrawdownLimit) * 100}%` }} transition={{ duration: 1, delay: 0.4 }} style={{ height: '100%', background: '#FFB300', borderRadius: '4px' }} />
                </div>
              </div>

              {/* Max Drawdown */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ color: '#A1A1AA', fontSize: '0.875rem', fontWeight: 600 }}>Max Drawdown Used</span>
                  <span style={{ color: '#fff', fontSize: '0.875rem', fontWeight: 700 }}>{formatCurrency(accountMetrics.maxDrawdown)} / {formatCurrency(accountMetrics.maxDrawdownLimit)}</span>
                </div>
                <div style={{ height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', overflow: 'hidden' }}>
                  <motion.div initial={{ width: 0 }} animate={{ width: `${(accountMetrics.maxDrawdown / accountMetrics.maxDrawdownLimit) * 100}%` }} transition={{ duration: 1, delay: 0.6 }} style={{ height: '100%', background: '#3B82F6', borderRadius: '4px' }} />
                </div>
              </div>

              {/* Trading Days */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ color: '#A1A1AA', fontSize: '0.875rem', fontWeight: 600 }}>Trading Days</span>
                  <span style={{ color: '#fff', fontSize: '0.875rem', fontWeight: 700 }}>{accountMetrics.daysTraded} / {accountMetrics.minDays} Min</span>
                </div>
                <div style={{ height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', overflow: 'hidden' }}>
                  <motion.div initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: 1, delay: 0.8 }} style={{ height: '100%', background: '#D4AF37', borderRadius: '4px' }} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Account Specs & Quick Actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          <div style={{ background: '#111', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.05)', padding: '24px' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#fff', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Shield size={18} color="#D4AF37" /> Account Details
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#A1A1AA', fontSize: '0.9rem' }}>Account Size</span>
                <span style={{ color: '#fff', fontWeight: 600, fontSize: '0.9rem' }}>{activeAccount ? formatCurrency(activeAccount.accountSize) : 'N/A'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#A1A1AA', fontSize: '0.9rem' }}>Account Type</span>
                <span style={{ color: '#fff', fontWeight: 600, fontSize: '0.9rem' }}>{activeAccount?.challenge?.name || 'N/A'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#A1A1AA', fontSize: '0.9rem' }}>Phase</span>
                <span style={{ color: '#fff', fontWeight: 600, fontSize: '0.9rem' }}>Phase 1</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#A1A1AA', fontSize: '0.9rem' }}>Platform</span>
                <span style={{ color: '#fff', fontWeight: 600, fontSize: '0.9rem' }}>{activeAccount?.platform || 'N/A'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#A1A1AA', fontSize: '0.9rem' }}>Leverage</span>
                <span style={{ color: '#fff', fontWeight: 600, fontSize: '0.9rem' }}>1:100</span>
              </div>
            </div>
            <button style={{ marginTop: '24px', width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '10px', borderRadius: '8px', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer', transition: 'background 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'} onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}>
              View Credentials
            </button>
          </div>

          <div style={{ background: 'linear-gradient(135deg, #D4AF37 0%, #E6C66A 100%)', borderRadius: '20px', padding: '24px', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'relative', zIndex: 1 }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#050505', marginBottom: '8px' }}>Ready for Phase 2?</h2>
              <p style={{ color: 'rgba(5,5,5,0.8)', fontSize: '0.9rem', marginBottom: '20px', fontWeight: 500 }}>You are only $7,549 away from passing Phase 1. Keep trading responsibly!</p>
              <button style={{ background: '#050505', border: 'none', color: '#D4AF37', padding: '10px 16px', borderRadius: '8px', fontSize: '0.875rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
                View Trading Journal <ArrowRight size={16} />
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
