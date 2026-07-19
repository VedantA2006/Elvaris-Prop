'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Activity, TrendingUp, TrendingDown, Target, Clock, AlertTriangle, Crosshair, BarChart3 } from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts'
import { formatCurrency } from '@/lib/utils'

export default function TraderAnalyticsPage() {
  const [equityCurve] = useState([
    { day: 'Day 1', equity: 100000, balance: 100000 },
    { day: 'Day 2', equity: 100500, balance: 100200 },
    { day: 'Day 3', equity: 101200, balance: 101000 },
    { day: 'Day 4', equity: 99800, balance: 101000 },
    { day: 'Day 5', equity: 100100, balance: 100050 },
    { day: 'Day 6', equity: 101800, balance: 100500 },
    { day: 'Day 7', equity: 102450, balance: 102450 },
  ])

  const [tradeDistribution] = useState([
    { name: 'XAUUSD', value: 45, color: '#D4AF37' },
    { name: 'EURUSD', value: 30, color: '#3B82F6' },
    { name: 'GBPUSD', value: 15, color: '#00C853' },
    { name: 'US30', value: 10, color: '#FF5252' },
  ])

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div style={{ background: '#111', border: '1px solid rgba(255,255,255,0.1)', padding: '12px', borderRadius: '8px', boxShadow: '0 10px 25px rgba(0,0,0,0.5)' }}>
          <p style={{ color: '#fff', fontWeight: 600, marginBottom: '8px' }}>{label}</p>
          {payload.map((entry: any, index: number) => (
            <div key={index} style={{ display: 'flex', justifyContent: 'space-between', gap: '24px', marginBottom: '4px' }}>
              <span style={{ color: entry.color, fontSize: '0.875rem' }}>{entry.name}:</span>
              <span style={{ color: '#fff', fontWeight: 600, fontSize: '0.875rem' }}>{formatCurrency(entry.value)}</span>
            </div>
          ))}
        </div>
      )
    }
    return null
  }

  return (
    <div style={{ paddingBottom: '64px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#fff', marginBottom: '8px', letterSpacing: '-0.5px' }}>Trading Analytics</h1>
          <p style={{ color: '#A1A1AA', fontSize: '1rem' }}>Deep dive into your performance, risk metrics, and trade distribution.</p>
        </div>
        <select style={{ background: '#111', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '10px 16px', borderRadius: '8px', fontSize: '0.9rem', outline: 'none' }}>
          <option>Account #948210 (Active)</option>
          <option>Account #412993 (Violated)</option>
        </select>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div style={{ background: '#111', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)', padding: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <Crosshair size={16} color="#A1A1AA" />
            <span style={{ color: '#A1A1AA', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase' }}>Win Rate</span>
          </div>
          <h3 style={{ color: '#fff', fontSize: '1.8rem', fontWeight: 700 }}>64.2%</h3>
        </div>
        <div style={{ background: '#111', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)', padding: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <BarChart3 size={16} color="#A1A1AA" />
            <span style={{ color: '#A1A1AA', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase' }}>Profit Factor</span>
          </div>
          <h3 style={{ color: '#00C853', fontSize: '1.8rem', fontWeight: 700 }}>2.14</h3>
        </div>
        <div style={{ background: '#111', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)', padding: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <TrendingUp size={16} color="#A1A1AA" />
            <span style={{ color: '#A1A1AA', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase' }}>Average Win</span>
          </div>
          <h3 style={{ color: '#00C853', fontSize: '1.8rem', fontWeight: 700 }}>$450.50</h3>
        </div>
        <div style={{ background: '#111', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)', padding: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <TrendingDown size={16} color="#A1A1AA" />
            <span style={{ color: '#A1A1AA', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase' }}>Average Loss</span>
          </div>
          <h3 style={{ color: '#FF5252', fontSize: '1.8rem', fontWeight: 700 }}>-$210.20</h3>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Equity Curve */}
        <div style={{ background: '#111', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.05)', padding: '24px', gridColumn: 'span 2' }}>
          <h3 style={{ color: '#fff', fontSize: '1.1rem', fontWeight: 700, marginBottom: '24px' }}>Equity & Balance Curve</h3>
          <div style={{ height: '350px', width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={equityCurve} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorEquity" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#D4AF37" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.02)" vertical={false} />
                <XAxis dataKey="day" stroke="#6B7280" tick={{ fill: '#6B7280', fontSize: 11 }} tickMargin={12} axisLine={false} tickLine={false} />
                <YAxis domain={['dataMin - 1000', 'dataMax + 1000']} stroke="#6B7280" tick={{ fill: '#6B7280', fontSize: 11 }} tickMargin={12} axisLine={false} tickLine={false} tickFormatter={(val) => "$" + (val / 1000) + "k"} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="equity" name="Equity" stroke="#D4AF37" strokeWidth={3} fillOpacity={1} fill="url(#colorEquity)" />
                <Area type="stepAfter" dataKey="balance" name="Balance" stroke="#00C853" strokeWidth={2} fill="none" strokeDasharray="5 5" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Trade Distribution */}
        <div style={{ background: '#111', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.05)', padding: '24px', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ color: '#fff', fontSize: '1.1rem', fontWeight: 700, marginBottom: '24px' }}>Symbols Traded</h3>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={tradeDistribution} innerRadius={70} outerRadius={100} paddingAngle={5} dataKey="value" stroke="none">
                  {tradeDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center' }}>
              <p style={{ color: '#fff', fontSize: '1.2rem', fontWeight: 700 }}>48</p>
              <p style={{ color: '#A1A1AA', fontSize: '0.75rem' }}>Total Trades</p>
            </div>
          </div>
          <div style={{ marginTop: '24px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {tradeDistribution.map((item, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ width: 12, height: 12, borderRadius: '4px', background: item.color }} />
                  <span style={{ color: '#A1A1AA', fontSize: '0.875rem' }}>{item.name}</span>
                </div>
                <span style={{ color: '#fff', fontWeight: 600, fontSize: '0.875rem' }}>{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
