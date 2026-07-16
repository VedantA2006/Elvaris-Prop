'use client'

import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { motion } from 'framer-motion'
import {
  Users, ShoppingCart, DollarSign, TrendingUp, AlertCircle, CheckCircle, Clock, 
  ArrowUpRight, ArrowDownRight, CreditCard, Shield, Activity, RefreshCw
} from 'lucide-react'
import { formatCurrency, formatDate } from '@/lib/utils'
import { 
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, 
  PieChart, Pie, Cell, CartesianGrid, FunnelChart, Funnel, LabelList
} from 'recharts'

export default function AdminDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: () => axios.get('/api/admin/stats').then(r => r.data),
  })

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map(i => <div key={i} className="skeleton" style={{ height: '140px', borderRadius: '16px' }} />)}
        <div className="skeleton col-span-1 md:col-span-2 lg:col-span-3" style={{ height: '400px', borderRadius: '16px' }} />
        <div className="skeleton col-span-1" style={{ height: '400px', borderRadius: '16px' }} />
      </div>
    )
  }

  // KPIs
  const kpis = [
    { label: 'Total Revenue', value: formatCurrency(data?.totalRevenue || 0), trend: '+12.5%', isPositive: true, icon: DollarSign, color: '#D4AF37' },
    { label: 'Active Traders', value: (data?.totalUsers || 0).toLocaleString(), trend: '+5.2%', isPositive: true, icon: Users, color: '#3B82F6' },
    { label: 'Funded Accounts', value: ((data?.totalOrders || 0) * 0.15).toFixed(0), trend: '+2.1%', isPositive: true, icon: CheckCircle, color: '#00C853' },
    { label: 'Pending Payouts', value: formatCurrency(data?.pendingPayouts || 0), trend: '-1.5%', isPositive: false, icon: Clock, color: '#FFB300' },
    { label: 'KYC Queue', value: data?.pendingKYC || 0, trend: '+14.2%', isPositive: false, icon: Shield, color: '#FF5252' },
    { label: 'Conversion Rate', value: '4.8%', trend: '+0.4%', isPositive: true, icon: TrendingUp, color: '#8B5CF6' },
  ]

  // Mock Funnel Data
  const funnelData = [
    { name: 'Registrations', value: (data?.totalUsers || 1000), fill: '#111' },
    { name: 'KYC Approved', value: Math.floor((data?.totalUsers || 1000) * 0.8), fill: '#222' },
    { name: 'Challenges Bought', value: data?.totalOrders || 500, fill: '#333' },
    { name: 'Funded Status', value: Math.floor((data?.totalOrders || 500) * 0.15), fill: '#D4AF37' },
  ]

  // Mock Activity Feed
  const activities = [
    { type: 'purchase', text: 'Alex J. purchased $100k Challenge', time: '2 mins ago', icon: ShoppingCart, color: '#3B82F6' },
    { type: 'payout', text: 'Payout of $4,500 requested by Sarah W.', time: '15 mins ago', icon: DollarSign, color: '#FFB300' },
    { type: 'kyc', text: 'KYC document approved for Mike T.', time: '42 mins ago', icon: Shield, color: '#00C853' },
    { type: 'account', text: 'cTrader Account #9942 created', time: '1 hour ago', icon: CheckCircle, color: '#D4AF37' },
    { type: 'violation', text: 'Drawdown violation on Account #4419', time: '2 hours ago', icon: AlertCircle, color: '#FF5252' },
    { type: 'purchase', text: 'David M. purchased $50k Challenge', time: '3 hours ago', icon: ShoppingCart, color: '#3B82F6' },
  ]

  // Chart Tooltips
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div style={{ background: '#111', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '12px', padding: '16px', boxShadow: '0 8px 32px rgba(0,0,0,0.4)' }}>
          <p style={{ color: '#A1A1AA', fontSize: '0.8rem', marginBottom: '8px', fontWeight: 600 }}>{label}</p>
          {payload.map((p: any) => (
            <p key={p.name} style={{ color: p.color || '#D4AF37', fontWeight: 600, fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: p.color || '#D4AF37' }} />
              {p.name === 'revenue' ? formatCurrency(p.value) : p.value.toLocaleString()}
            </p>
          ))}
        </div>
      )
    }
    return null
  }

  return (
    <div style={{ paddingBottom: '64px' }}>
      
      {/* Page Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <h1 style={{ fontSize: '2rem', fontWeight: 700, color: '#fff', letterSpacing: '-0.5px' }}>Executive Overview</h1>
          <p style={{ color: '#A1A1AA', fontSize: '0.95rem', marginTop: '4px' }}>Real-time metrics and platform operations.</p>
        </motion.div>
        
        <div style={{ display: 'flex', gap: '12px' }}>
          <button style={{ padding: '10px 16px', borderRadius: '8px', background: '#111', border: '1px solid rgba(255,255,255,0.06)', color: '#fff', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <RefreshCw size={16} color="#A1A1AA" /> Refresh
          </button>
          <button style={{ padding: '10px 20px', borderRadius: '8px', background: '#D4AF37', border: 'none', color: '#050505', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
            Download Report
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 mb-8">
        {kpis.map((kpi, i) => {
          const Icon = kpi.icon
          return (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              style={{
                background: '#111', borderRadius: '16px', padding: '20px',
                border: '1px solid rgba(255,255,255,0.06)',
                display: 'flex', flexDirection: 'column', gap: '16px'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ width: 36, height: 36, borderRadius: '10px', background: `${kpi.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon size={18} color={kpi.color} />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', background: kpi.isPositive ? 'rgba(0,200,83,0.1)' : 'rgba(255,82,82,0.1)', padding: '4px 8px', borderRadius: '20px' }}>
                  {kpi.isPositive ? <ArrowUpRight size={14} color="#00C853" /> : <ArrowDownRight size={14} color="#FF5252" />}
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, color: kpi.isPositive ? '#00C853' : '#FF5252' }}>{kpi.trend}</span>
                </div>
              </div>
              <div>
                <h3 style={{ color: '#A1A1AA', fontSize: '0.85rem', fontWeight: 500, marginBottom: '4px' }}>{kpi.label}</h3>
                <p style={{ color: '#fff', fontSize: '1.6rem', fontWeight: 700, letterSpacing: '-0.5px' }}>{kpi.value}</p>
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Main Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        
        {/* Revenue Trend Area Chart */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}
          className="lg:col-span-2"
          style={{ background: '#111', borderRadius: '16px', padding: '24px', border: '1px solid rgba(255,255,255,0.06)' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <div>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#fff' }}>Revenue Growth</h2>
              <p style={{ fontSize: '0.85rem', color: '#A1A1AA', marginTop: '4px' }}>30-day revenue performance</p>
            </div>
            <select style={{ background: '#0A0A0A', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '6px 12px', borderRadius: '8px', fontSize: '0.8rem', outline: 'none' }}>
              <option>Last 30 Days</option>
              <option>Last 90 Days</option>
              <option>This Year</option>
            </select>
          </div>
          <div style={{ height: 320, width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.revenueChart || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#D4AF37" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
                <XAxis dataKey="date" stroke="#6B7280" tick={{ fill: '#6B7280', fontSize: 11 }} tickMargin={12} axisLine={false} tickLine={false} />
                <YAxis stroke="#6B7280" tick={{ fill: '#6B7280', fontSize: 11 }} tickMargin={12} axisLine={false} tickLine={false} tickFormatter={(val) => "$" + val} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="revenue" stroke="#D4AF37" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Live Activity Feed */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 }}
          style={{ background: '#111', borderRadius: '16px', padding: '24px', border: '1px solid rgba(255,255,255,0.06)', display: 'flex', flexDirection: 'column' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#FF5252', boxShadow: '0 0 10px #FF5252', animation: 'pulse 2s infinite' }} />
              Live Activity
            </h2>
          </div>
          
          <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '20px', paddingRight: '8px' }} className="custom-scrollbar">
            {activities.map((act, i) => {
              const Icon = act.icon
              return (
                <div key={i} style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                  <div style={{ width: 32, height: 32, borderRadius: '50%', background: `${act.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Icon size={14} color={act.color} />
                  </div>
                  <div>
                    <p style={{ color: '#fff', fontSize: '0.875rem', lineHeight: 1.4 }}>{act.text}</p>
                    <span style={{ color: '#6B7280', fontSize: '0.75rem', marginTop: '4px', display: 'block' }}>{act.time}</span>
                  </div>
                </div>
              )
            })}
          </div>
          <button style={{ width: '100%', padding: '12px', background: '#171717', border: 'none', borderRadius: '8px', color: '#A1A1AA', fontSize: '0.85rem', marginTop: '16px', cursor: 'pointer', transition: 'all 0.2s' }} onMouseEnter={e => e.currentTarget.style.color = '#fff'} onMouseLeave={e => e.currentTarget.style.color = '#A1A1AA'}>
            View All Logs
          </button>
        </motion.div>
      </div>

      {/* Secondary Data Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        
        {/* Recent Orders Table */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          style={{ background: '#111', borderRadius: '16px', padding: '24px', border: '1px solid rgba(255,255,255,0.06)' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#fff' }}>Recent Transactions</h2>
            <a href="/admin/orders" style={{ color: '#D4AF37', fontSize: '0.85rem', fontWeight: 500 }}>View Details</a>
          </div>

          <div style={{ overflowX: 'auto', margin: '-12px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '600px' }}>
              <thead>
                <tr>
                  <th style={{ textAlign: 'left', padding: '12px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>Trader</th>
                  <th style={{ textAlign: 'left', padding: '12px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>Challenge</th>
                  <th style={{ textAlign: 'right', padding: '12px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>Amount</th>
                  <th style={{ textAlign: 'right', padding: '12px', color: '#6B7280', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {(data?.recentOrders || []).slice(0, 5).map((order: any, i: number) => (
                  <tr key={i} style={{ borderBottom: i === 4 ? 'none' : '1px solid rgba(255,255,255,0.03)' }}>
                    <td style={{ padding: '16px 12px' }}>
                      <p style={{ color: '#fff', fontSize: '0.875rem', fontWeight: 500 }}>{order.userName}</p>
                      <p style={{ color: '#6B7280', fontSize: '0.75rem' }}>{formatDate(order.createdAt, 'short')}</p>
                    </td>
                    <td style={{ padding: '16px 12px' }}>
                      <span style={{ color: '#A1A1AA', fontSize: '0.875rem' }}>{order.challengeType}</span>
                    </td>
                    <td style={{ padding: '16px 12px', textAlign: 'right', color: '#fff', fontWeight: 600, fontSize: '0.875rem' }}>
                      {formatCurrency(order.amount)}
                    </td>
                    <td style={{ padding: '16px 12px', textAlign: 'right' }}>
                      <span style={{
                        padding: '4px 10px', borderRadius: '20px', fontSize: '0.7rem', fontWeight: 600, textTransform: 'uppercase',
                        background: order.status === 'completed' || order.status === 'paid' ? 'rgba(0,200,83,0.1)' : 'rgba(255,179,0,0.1)',
                        color: order.status === 'completed' || order.status === 'paid' ? '#00C853' : '#FFB300'
                      }}>
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* Trader Acquisition Funnel */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
          style={{ background: '#111', borderRadius: '16px', padding: '24px', border: '1px solid rgba(255,255,255,0.06)' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 600, color: '#fff' }}>Acquisition Funnel</h2>
            <Activity size={16} color="#6B7280" />
          </div>
          <div style={{ height: 260, width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <FunnelChart>
                <Tooltip content={<CustomTooltip />} />
                <Funnel dataKey="value" data={funnelData} isAnimationActive>
                  <LabelList position="right" fill="#A1A1AA" stroke="none" dataKey="name" fontSize={12} />
                </Funnel>
              </FunnelChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

      </div>
    </div>
  )
}
