'use client'

import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { useParams, useRouter } from 'next/navigation'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts'
import { motion } from 'framer-motion'
import { ArrowLeft, Target, TrendingUp, AlertCircle, Clock, Shield, Percent, Activity } from 'lucide-react'
import { formatCurrency, formatDate } from '@/lib/utils'

export default function AccountMetricsPage() {
  const params = useParams()
  const router = useRouter()
  const id = params.id as string

  const { data, isLoading } = useQuery({
    queryKey: ['account', id, 'metrics'],
    queryFn: () => axios.get(`/api/accounts/${id}/metrics`).then(r => r.data),
  })

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="skeleton md:col-span-4" style={{ height: '100px', borderRadius: '16px' }} />
        <div className="skeleton md:col-span-3" style={{ height: '400px', borderRadius: '16px' }} />
        <div className="skeleton" style={{ height: '400px', borderRadius: '16px' }} />
      </div>
    )
  }

  const { account, analytics } = data || {}

  if (!analytics) {
    return (
      <div className="card-premium" style={{ padding: '64px', textAlign: 'center' }}>
        <Activity size={48} color="#D4AF37" style={{ margin: '0 auto 16px' }} />
        <h2 style={{ fontSize: '1.4rem', marginBottom: '8px' }}>Syncing Account Data</h2>
        <p style={{ color: '#9CA3AF' }}>Please wait while we connect to cTrader and sync your trading history.</p>
      </div>
    )
  }

  const { challengeStatus } = analytics

  return (
    <div style={{ paddingBottom: '60px' }}>
      <button 
        onClick={() => router.back()} 
        style={{ background: 'none', border: 'none', color: '#9CA3AF', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', marginBottom: '24px', fontSize: '0.9rem' }}
      >
        <ArrowLeft size={16} /> Back to Challenges
      </button>

      {/* Header */}
      <div className="card-premium" style={{ padding: '24px', marginBottom: '24px', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <span style={{ 
              padding: '4px 10px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700,
              background: 'rgba(212,175,55,0.1)', color: '#D4AF37', textTransform: 'uppercase'
            }}>
              {account.challengeType}
            </span>
            <span style={{ color: '#9CA3AF', fontSize: '0.9rem', fontFamily: 'monospace' }}>#{account.accountNumber}</span>
          </div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>{formatCurrency(account.accountSize)} <span style={{ fontSize: '1.2rem', color: '#6B7280', fontWeight: 500 }}>Account</span></h1>
        </div>

        <div style={{ display: 'flex', gap: '16px', textAlign: 'right' }}>
          <div>
            <p style={{ color: '#6B7280', fontSize: '0.8rem', marginBottom: '4px' }}>Balance</p>
            <p style={{ fontSize: '1.4rem', fontWeight: 700, color: '#fff' }}>{formatCurrency(analytics.balance)}</p>
          </div>
          <div>
            <p style={{ color: '#6B7280', fontSize: '0.8rem', marginBottom: '4px' }}>Equity</p>
            <p style={{ fontSize: '1.4rem', fontWeight: 700, color: analytics.equity >= account.accountSize ? '#00C853' : '#FF5252' }}>
              {formatCurrency(analytics.equity)}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Main Chart Area */}
        <div className="lg:col-span-3" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card-premium" style={{ padding: '24px' }}>
            <h2 style={{ fontSize: '1.2rem', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <TrendingUp size={18} color="#D4AF37" /> Equity Curve
            </h2>
            <div style={{ height: '300px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analytics.equityCurve}>
                  <defs>
                    <linearGradient id="equityGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#D4AF37" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" hide />
                  <YAxis domain={['dataMin - 100', 'dataMax + 100']} hide />
                  <Tooltip 
                    contentStyle={{ background: '#111', border: '1px solid #333', borderRadius: '8px' }}
                    itemStyle={{ color: '#D4AF37', fontWeight: 700 }}
                    formatter={(val: any) => formatCurrency(val as number)}
                  />
                  <Area type="monotone" dataKey="equity" stroke="#D4AF37" strokeWidth={2} fillOpacity={1} fill="url(#equityGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-6">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card-premium" style={{ padding: '24px' }}>
              <h2 style={{ fontSize: '1.1rem', marginBottom: '16px' }}>Win Rate</h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{ flex: 1, height: '12px', background: 'rgba(255,82,82,0.2)', borderRadius: '6px', overflow: 'hidden', display: 'flex' }}>
                  <div style={{ width: `${analytics.winRate}%`, background: '#00C853', height: '100%' }} />
                </div>
                <span style={{ fontSize: '1.2rem', fontWeight: 700, color: '#fff' }}>{analytics.winRate.toFixed(1)}%</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '12px', fontSize: '0.85rem', color: '#9CA3AF' }}>
                <span style={{ color: '#00C853' }}>{analytics.winningTrades} Wins</span>
                <span style={{ color: '#FF5252' }}>{analytics.losingTrades} Losses</span>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="card-premium" style={{ padding: '24px' }}>
              <h2 style={{ fontSize: '1.1rem', marginBottom: '16px' }}>Profit Factor</h2>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                <span style={{ fontSize: '2rem', fontWeight: 800, color: analytics.profitFactor >= 1.5 ? '#00C853' : analytics.profitFactor >= 1 ? '#D4AF37' : '#FF5252' }}>
                  {analytics.profitFactor.toFixed(2)}
                </span>
              </div>
              <p style={{ fontSize: '0.85rem', color: '#9CA3AF', marginTop: '4px' }}>
                Gross Profit: {formatCurrency(analytics.grossProfit || 0)} <br/>
                Gross Loss: {formatCurrency(analytics.grossLoss || 0)}
              </p>
            </motion.div>
          </div>

        </div>

        {/* Sidebar - Challenge Status & Rules */}
        <div className="lg:col-span-1" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="card-premium" style={{ padding: '24px', background: 'linear-gradient(180deg, rgba(212,175,55,0.05) 0%, #111 100%)' }}>
            <h2 style={{ fontSize: '1.2rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Target size={18} color="#D4AF37" /> Objectives
            </h2>

            <div style={{ marginBottom: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ fontSize: '0.85rem', color: '#9CA3AF' }}>Profit Target ({challengeStatus.target}%)</span>
                <span style={{ fontSize: '0.85rem', color: challengeStatus.passed ? '#00C853' : '#fff', fontWeight: 600 }}>
                  {formatCurrency(Math.max(0, analytics.profitLoss))} / {formatCurrency(account.accountSize * (challengeStatus.target / 100))}
                </span>
              </div>
              <div style={{ height: '8px', background: '#1a1a1a', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ height: '100%', background: challengeStatus.passed ? '#00C853' : '#D4AF37', width: `${Math.min(100, (Math.max(0, analytics.profitLoss) / (account.accountSize * (challengeStatus.target / 100))) * 100)}%` }} />
              </div>
            </div>

            <div style={{ marginBottom: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ fontSize: '0.85rem', color: '#9CA3AF' }}>Daily Drawdown ({challengeStatus.dailyLossLimit}%)</span>
                <span style={{ fontSize: '0.85rem', color: analytics.dailyDrawdown >= challengeStatus.dailyLossLimit ? '#FF5252' : '#fff', fontWeight: 600 }}>
                  {analytics.dailyDrawdown.toFixed(2)}% / {challengeStatus.dailyLossLimit}%
                </span>
              </div>
              <div style={{ height: '8px', background: '#1a1a1a', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ height: '100%', background: analytics.dailyDrawdown >= challengeStatus.dailyLossLimit ? '#FF5252' : '#2979FF', width: `${Math.min(100, (analytics.dailyDrawdown / challengeStatus.dailyLossLimit) * 100)}%` }} />
              </div>
            </div>

            <div style={{ marginBottom: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ fontSize: '0.85rem', color: '#9CA3AF' }}>Max Drawdown ({challengeStatus.maxLossLimit}%)</span>
                <span style={{ fontSize: '0.85rem', color: analytics.maxDrawdown >= challengeStatus.maxLossLimit ? '#FF5252' : '#fff', fontWeight: 600 }}>
                  {analytics.maxDrawdown.toFixed(2)}% / {challengeStatus.maxLossLimit}%
                </span>
              </div>
              <div style={{ height: '8px', background: '#1a1a1a', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ height: '100%', background: analytics.maxDrawdown >= challengeStatus.maxLossLimit ? '#FF5252' : '#FFB300', width: `${Math.min(100, (analytics.maxDrawdown / challengeStatus.maxLossLimit) * 100)}%` }} />
              </div>
            </div>

            <div style={{ padding: '16px', background: 'rgba(0,0,0,0.3)', borderRadius: '8px', border: '1px solid #1a1a1a', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: '#9CA3AF', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '6px' }}><Clock size={14}/> Trading Days</span>
              <span style={{ color: '#fff', fontWeight: 600 }}>{analytics.tradingDays} Days</span>
            </div>

          </motion.div>

          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }} className="card-premium" style={{ padding: '24px' }}>
            <h2 style={{ fontSize: '1.2rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Shield size={18} color="#D4AF37" /> Statistics
            </h2>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {[
                { label: 'Total Trades', value: analytics.totalTrades },
                { label: 'Average Win', value: formatCurrency(analytics.averageWin), color: '#00C853' },
                { label: 'Average Loss', value: formatCurrency(analytics.averageLoss), color: '#FF5252' },
                { label: 'Average R:R', value: `1:${analytics.averageRR.toFixed(2)}` },
                { label: 'Best Trade', value: formatCurrency(analytics.bestTrade), color: '#00C853' },
                { label: 'Worst Trade', value: formatCurrency(analytics.worstTrade), color: '#FF5252' },
              ].map(stat => (
                <div key={stat.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #1a1a1a', paddingBottom: '8px' }}>
                  <span style={{ color: '#9CA3AF', fontSize: '0.85rem' }}>{stat.label}</span>
                  <span style={{ color: stat.color || '#fff', fontWeight: 600, fontSize: '0.9rem' }}>{stat.value}</span>
                </div>
              ))}
            </div>
          </motion.div>

        </div>
      </div>
    </div>
  )
}
