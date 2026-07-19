'use client'

import { useParams, useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { motion } from 'framer-motion'
import {
  ArrowLeft, TrendingUp, TrendingDown, Activity, DollarSign, Target,
  ShieldAlert, BarChart3, Clock, AlertCircle, Wifi, WifiOff, RefreshCw,
  ChevronRight, Layers, CheckCircle2
} from 'lucide-react'
import { formatCurrency } from '@/lib/utils'
import { format } from 'date-fns'
import { useState } from 'react'
import { toast } from '@/components/ui/toaster'

// ── Metric Card Component ─────────────────────────────────────────────────────

function MetricCard({ title, value, icon, color = '#fff', subtitle, delay = 0 }: {
  title: string, value: string, icon: React.ReactNode, color?: string, subtitle?: string, delay?: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}
      className="card-premium" style={{ padding: '24px' }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
        <div style={{ background: 'rgba(212,175,55,0.1)', padding: '10px', borderRadius: '10px' }}>{icon}</div>
        <p style={{ color: '#A1A1AA', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{title}</p>
      </div>
      <h3 style={{ fontSize: '1.75rem', fontWeight: 800, color }}>{value}</h3>
      {subtitle && <p style={{ color: '#6B7280', fontSize: '0.8rem', marginTop: '6px' }}>{subtitle}</p>}
    </motion.div>
  )
}

// ── Progress Bar Component ────────────────────────────────────────────────────

function ProgressBar({ pct, color = '#D4AF37' }: { pct: number, color?: string }) {
  return (
    <div style={{ width: '100%', height: '10px', background: '#1a1a1a', borderRadius: '6px', overflow: 'hidden', marginTop: '16px' }}>
      <div style={{
        height: '100%', width: `${Math.max(0, Math.min(pct, 100))}%`,
        background: color, borderRadius: '6px', transition: 'width 1s ease'
      }} />
    </div>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function DetailedChallengeDashboard() {
  const params = useParams()
  const router = useRouter()
  const accountId = params.id as string

  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ['dashboard-account-detail', accountId],
    queryFn: () => axios.get(`/api/dashboard/accounts/${accountId}`).then(r => r.data),
    refetchInterval: 60_000, // Auto-refresh every 60 seconds
  })

  if (isLoading) {
    return (
      <div style={{ minHeight: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '16px' }}>
        <div className="animate-spin" style={{ width: 40, height: 40, border: '3px solid #222', borderTopColor: '#D4AF37', borderRadius: '50%' }} />
        <p style={{ color: '#A1A1AA' }}>Loading live account data…</p>
      </div>
    )
  }

  if (error || !data?.account) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <AlertCircle size={48} color="#FF5252" style={{ margin: '0 auto 16px' }} />
        <h2 style={{ color: '#fff', fontSize: '1.5rem', marginBottom: '8px' }}>Account Not Found</h2>
        <p style={{ color: '#A1A1AA', marginBottom: '24px' }}>This account may not exist or you don't have access to it.</p>
        <button onClick={() => router.push('/dashboard/challenges')} style={{ background: '#D4AF37', color: '#050505', border: 'none', padding: '12px 24px', borderRadius: '8px', fontWeight: 700, cursor: 'pointer' }}>
          Back to Challenges
        </button>
      </div>
    )
  }

  const [isSigning, setIsSigning] = useState(false)

  const handleSignContract = async () => {
    setIsSigning(true)
    try {
      await axios.post(`/api/dashboard/accounts/${accountId}/sign-contract`)
      toast({ title: 'Contract Signed', description: 'Your trading account is now active!', variant: 'success' })
      refetch()
    } catch (err: any) {
      toast({ title: 'Failed to sign contract', description: err.response?.data?.error || err.message, variant: 'destructive' })
    } finally {
      setIsSigning(false)
    }
  }

  const { account } = data
  const { metrics, challengeName, dataSource } = account
  const isLive = dataSource === 'bybit_live'
  const isCached = dataSource === 'bybit_cached'
  const drawdownPct = metrics.maxDrawdownLimit > 0 ? (metrics.currentDrawdown / metrics.maxDrawdownLimit) * 100 : 0
  const profitPct = metrics.profitTarget > 0 ? (metrics.currentProfit / metrics.profitTarget) * 100 : 0
  const pnlColor = (metrics.realizedPnl || 0) >= 0 ? '#00C853' : '#FF5252'
  const equityColor = (metrics.equity || 0) >= (metrics.balance || 0) ? '#00C853' : '#FF5252'

  return (
    <div style={{ paddingBottom: '64px' }}>

      {/* ── Header ─────────────────────────────────────────────── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '32px', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button onClick={() => router.push('/dashboard/challenges')}
            style={{ background: '#111', border: '1px solid #222', borderRadius: '8px', padding: '10px', color: '#fff', cursor: 'pointer' }}>
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#fff', letterSpacing: '-0.5px', margin: 0 }}>
              Account #{account.accountNumber}
            </h1>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '4px', flexWrap: 'wrap' }}>
              <span style={{ color: '#D4AF37', fontWeight: 600 }}>{challengeName}</span>
              <span style={{ color: '#333' }}>•</span>
              <span style={{ color: '#A1A1AA' }}>{formatCurrency(account.accountSize)} Account</span>
              <span style={{ color: '#333' }}>•</span>
              <span style={{ color: '#A1A1AA' }}>{account.platform} ({account.server})</span>
            </div>
          </div>
        </div>

        {/* Sync status + refresh */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', borderRadius: '20px', background: isLive ? 'rgba(0,200,83,0.1)' : 'rgba(255,200,0,0.1)', border: `1px solid ${isLive ? 'rgba(0,200,83,0.2)' : 'rgba(255,200,0,0.2)'}` }}>
            {isLive ? <Wifi size={14} color="#00C853" /> : <WifiOff size={14} color="#FFC800" />}
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: isLive ? '#00C853' : '#FFC800' }}>
              {isLive ? 'Live' : isCached ? 'Cached' : 'Manual'}
            </span>
          </div>
          <button onClick={() => refetch()} disabled={isFetching}
            style={{ background: '#111', border: '1px solid #222', borderRadius: '8px', padding: '8px 14px', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem' }}>
            <RefreshCw size={14} className={isFetching ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {account.status === 'assigned' && !account.contractSigned ? (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card-premium" style={{ padding: '40px', textAlign: 'center', maxWidth: '600px', margin: '0 auto' }}>
          <div style={{ background: 'rgba(212,175,55,0.1)', width: '80px', height: '80px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
            <Target size={40} color="#D4AF37" />
          </div>
          <h2 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#fff', marginBottom: '16px' }}>Action Required: Sign Contract</h2>
          <p style={{ color: '#A1A1AA', fontSize: '1rem', lineHeight: '1.6', marginBottom: '32px' }}>
            Your <strong>{formatCurrency(account.accountSize)} {challengeName}</strong> account has been successfully allocated. Before you can receive your trading credentials and begin trading, you must review and sign the Elvaris Trading Agreement.
          </p>
          <div style={{ background: '#1a1a1a', padding: '24px', borderRadius: '12px', textAlign: 'left', marginBottom: '32px', border: '1px solid #222' }}>
            <h3 style={{ fontSize: '1.1rem', color: '#fff', marginBottom: '12px' }}>Trading Agreement Terms</h3>
            <ul style={{ color: '#A1A1AA', fontSize: '0.9rem', paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <li>I will not share my account credentials with third parties.</li>
              <li>I will adhere to the maximum drawdown and daily loss limits.</li>
              <li>I understand that breaching any rule will result in immediate termination of the account.</li>
              <li>I confirm that all trading will be executed manually or via approved EAs only.</li>
            </ul>
          </div>
          <button 
            onClick={handleSignContract}
            disabled={isSigning}
            style={{ background: '#D4AF37', color: '#050505', border: 'none', padding: '16px 32px', borderRadius: '8px', fontSize: '1.1rem', fontWeight: 700, cursor: isSigning ? 'not-allowed' : 'pointer', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
          >
            {isSigning ? <RefreshCw className="animate-spin" size={20} /> : <CheckCircle2 size={20} />}
            {isSigning ? 'Signing Contract...' : 'I Agree & Sign Contract'}
          </button>
        </motion.div>
      ) : (
        <>
          {/* ── 4 Main Metric Cards ─────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <MetricCard title="Balance" value={formatCurrency(metrics.balance)} icon={<DollarSign size={20} color="#D4AF37" />} delay={0} subtitle="Account balance" />
        <MetricCard title="Equity" value={formatCurrency(metrics.equity)} color={equityColor} icon={<Activity size={20} color="#D4AF37" />} delay={0.05}
          subtitle={`${metrics.floatingPnl >= 0 ? '+' : ''}${formatCurrency(metrics.floatingPnl)} floating PnL`} />
        <MetricCard title="Realized PnL" value={`${metrics.realizedPnl >= 0 ? '+' : ''}${formatCurrency(metrics.realizedPnl)}`} color={pnlColor} icon={<TrendingUp size={20} color="#D4AF37" />} delay={0.1} subtitle={`${metrics.tradingDays} trading days`} />
        <MetricCard title="Available" value={formatCurrency(metrics.availableBalance)} icon={<BarChart3 size={20} color="#D4AF37" />} delay={0.15} subtitle="Available margin" />
      </div>

      {/* ── 4 Secondary Metric Cards ────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-6">
        <MetricCard title="Win Rate" value={`${metrics.winRate}%`} color={metrics.winRate >= 50 ? '#00C853' : '#FF5252'} icon={<Target size={20} color="#D4AF37" />} delay={0.2} subtitle={`${metrics.winTrades}W / ${metrics.lossTrades}L`} />
        <MetricCard title="Total Trades" value={metrics.totalTrades.toString()} icon={<Layers size={20} color="#D4AF37" />} delay={0.25} />
        <MetricCard title="Profit Factor" value={metrics.profitFactor} color={parseFloat(metrics.profitFactor) >= 1 ? '#00C853' : '#FF5252'} icon={<BarChart3 size={20} color="#D4AF37" />} delay={0.3} />
        <MetricCard title="Current Drawdown" value={formatCurrency(metrics.currentDrawdown)} color={drawdownPct > 80 ? '#FF5252' : '#FFC800'} icon={<ShieldAlert size={20} color="#D4AF37" />} delay={0.35} />
      </div>

      {/* ── Progress Trackers ───────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Drawdown */}
        <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4 }} className="card-premium" style={{ padding: '28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShieldAlert color="#FF5252" size={18} /> Max Drawdown Limit
            </h2>
            <span style={{ color: drawdownPct > 80 ? '#FF5252' : '#FFC800', fontWeight: 700, fontSize: '0.9rem' }}>
              {formatCurrency(metrics.currentDrawdown)} / {formatCurrency(metrics.maxDrawdownLimit)}
            </span>
          </div>
          <ProgressBar pct={drawdownPct} color={drawdownPct > 80 ? '#FF5252' : drawdownPct > 50 ? '#FFC800' : '#D4AF37'} />
          <p style={{ color: '#6B7280', fontSize: '0.8rem', marginTop: '12px' }}>
            Account will be breached if drawdown reaches {formatCurrency(metrics.maxDrawdownLimit)} ({(drawdownPct).toFixed(1)}% used)
          </p>
        </motion.div>

        {/* Profit Target or No Target card */}
        {metrics.profitTarget > 0 ? (
          <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.45 }} className="card-premium" style={{ padding: '28px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <TrendingUp color="#00C853" size={18} /> Profit Target
              </h2>
              <span style={{ color: '#00C853', fontWeight: 700, fontSize: '0.9rem' }}>
                {formatCurrency(Math.max(0, metrics.currentProfit))} / {formatCurrency(metrics.profitTarget)}
              </span>
            </div>
            <ProgressBar pct={profitPct} color="#00C853" />
            <p style={{ color: '#6B7280', fontSize: '0.8rem', marginTop: '12px' }}>
              Reach {formatCurrency(metrics.profitTarget)} profit to pass this challenge ({profitPct.toFixed(1)}% complete)
            </p>
          </motion.div>
        ) : (
          <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.45 }}
            className="card-premium" style={{ padding: '28px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
            <div style={{ background: 'rgba(0,200,83,0.1)', padding: '16px', borderRadius: '50%', marginBottom: '12px' }}>
              <Target size={28} color="#00C853" />
            </div>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#fff', marginBottom: '6px' }}>No Profit Target</h2>
            <p style={{ color: '#A1A1AA', fontSize: '0.9rem' }}>Instant Funding — trade at your own pace!</p>
          </motion.div>
        )}
      </div>

      {/* ── Open Positions ──────────────────────────────────────── */}
      {metrics.openPositions && metrics.openPositions.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
          className="card-premium" style={{ overflow: 'hidden', marginBottom: '24px' }}>
          <div style={{ padding: '20px 24px', borderBottom: '1px solid #1a1a1a', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Open Positions ({metrics.openPositions.length})</h2>
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#00C853', fontSize: '0.8rem' }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#00C853', display: 'inline-block' }} />
              Live
            </span>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: '#0a0a0a', color: '#A1A1AA', fontSize: '0.8rem', textTransform: 'uppercase' }}>
                  {['Symbol', 'Side', 'Size', 'Entry', 'Mark Price', 'Unrealized PnL', 'Leverage'].map(h => (
                    <th key={h} style={{ padding: '12px 20px', fontWeight: 600 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {metrics.openPositions.map((pos: any, i: number) => (
                  <tr key={i} style={{ borderBottom: '1px solid #1a1a1a' }}>
                    <td style={{ padding: '14px 20px', fontWeight: 700, color: '#fff' }}>{pos.symbol}</td>
                    <td style={{ padding: '14px 20px' }}>
                      <span style={{ padding: '3px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 700, background: pos.side === 'Buy' ? 'rgba(0,200,83,0.1)' : 'rgba(255,82,82,0.1)', color: pos.side === 'Buy' ? '#00C853' : '#FF5252' }}>{pos.side}</span>
                    </td>
                    <td style={{ padding: '14px 20px', color: '#A1A1AA' }}>{pos.size}</td>
                    <td style={{ padding: '14px 20px', color: '#A1A1AA' }}>{pos.avgPrice}</td>
                    <td style={{ padding: '14px 20px', color: '#fff' }}>{pos.markPrice}</td>
                    <td style={{ padding: '14px 20px', fontWeight: 700, color: parseFloat(pos.unrealisedPnl) >= 0 ? '#00C853' : '#FF5252' }}>
                      {parseFloat(pos.unrealisedPnl) >= 0 ? '+' : ''}{parseFloat(pos.unrealisedPnl).toFixed(2)}
                    </td>
                    <td style={{ padding: '14px 20px', color: '#A1A1AA' }}>{pos.leverage}x</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {/* ── Trade History ───────────────────────────────────────── */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="card-premium" style={{ overflow: 'hidden' }}>
        <div style={{ padding: '20px 24px', borderBottom: '1px solid #1a1a1a', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Trade History</h2>
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#6B7280', fontSize: '0.8rem' }}>
            <Clock size={13} />
            {account.lastBybitSync ? `Synced ${format(new Date(account.lastBybitSync), 'HH:mm')}` : isLive ? 'Just fetched' : 'Not yet synced'}
          </span>
        </div>

        {!metrics.trades || metrics.trades.length === 0 ? (
          <div style={{ padding: '48px', textAlign: 'center' }}>
            <BarChart3 size={40} color="#333" style={{ margin: '0 auto 12px' }} />
            <p style={{ color: '#6B7280' }}>No trades yet. Start trading on your Bybit demo account!</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: '#0a0a0a', color: '#A1A1AA', fontSize: '0.8rem', textTransform: 'uppercase' }}>
                  {['Symbol', 'Side', 'Volume', 'Entry Price', 'Exit Price', 'Profit/Loss', 'Closed'].map(h => (
                    <th key={h} style={{ padding: '12px 20px', fontWeight: 600 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {metrics.trades.map((trade: any, i: number) => (
                  <tr key={trade.id || i} style={{ borderBottom: '1px solid #1a1a1a', background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)' }}>
                    <td style={{ padding: '14px 20px', fontWeight: 700, color: '#fff' }}>{trade.symbol}</td>
                    <td style={{ padding: '14px 20px' }}>
                      <span style={{ padding: '3px 8px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 700, background: trade.type === 'BUY' ? 'rgba(0,200,83,0.1)' : 'rgba(255,82,82,0.1)', color: trade.type === 'BUY' ? '#00C853' : '#FF5252' }}>
                        {trade.type}
                      </span>
                    </td>
                    <td style={{ padding: '14px 20px', color: '#A1A1AA' }}>{trade.volume}</td>
                    <td style={{ padding: '14px 20px', color: '#A1A1AA' }}>{trade.openPrice}</td>
                    <td style={{ padding: '14px 20px', color: '#A1A1AA' }}>{trade.closePrice}</td>
                    <td style={{ padding: '14px 20px', fontWeight: 700, color: trade.pnl >= 0 ? '#00C853' : '#FF5252', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      {trade.pnl >= 0 ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
                      {trade.pnl >= 0 ? '+' : ''}{typeof trade.pnl === 'number' ? trade.pnl.toFixed(2) : trade.pnl}
                    </td>
                    <td style={{ padding: '14px 20px', color: '#6B7280', fontSize: '0.82rem' }}>
                      {trade.closeTime ? format(new Date(trade.closeTime), 'MMM dd, HH:mm') : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>
      </>
      )}
    </div>
  )
}
