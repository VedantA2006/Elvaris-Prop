'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { BarChart3, TrendingUp, Users, Target, Activity, Calendar } from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { formatCurrency } from '@/lib/utils'

export default function AdminAnalyticsPage() {
  const [performanceData] = useState([
    { day: 'Mon', passed: 12, failed: 45 },
    { day: 'Tue', passed: 18, failed: 52 },
    { day: 'Wed', passed: 24, failed: 38 },
    { day: 'Thu', passed: 15, failed: 61 },
    { day: 'Fri', passed: 22, failed: 49 },
    { day: 'Sat', passed: 8, failed: 15 },
    { day: 'Sun', passed: 10, failed: 12 },
  ])

  const [platformDistribution] = useState([
    { name: 'MetaTrader 5', value: 65, color: '#3B82F6' },
    { name: 'cTrader', value: 25, color: '#D4AF37' },
    { name: 'Match-Trader', value: 10, color: '#00C853' },
  ])

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div style={{ background: '#111', border: '1px solid rgba(255,255,255,0.1)', padding: '12px', borderRadius: '8px', boxShadow: '0 10px 25px rgba(0,0,0,0.5)' }}>
          <p style={{ color: '#fff', fontWeight: 600, marginBottom: '8px' }}>{label}</p>
          {payload.map((entry: any, index: number) => (
            <div key={index} style={{ display: 'flex', justifyContent: 'space-between', gap: '24px', marginBottom: '4px' }}>
              <span style={{ color: entry.color, fontSize: '0.875rem' }}>{entry.name}:</span>
              <span style={{ color: '#fff', fontWeight: 600, fontSize: '0.875rem' }}>{entry.value}</span>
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
          <h1 style={{ fontSize: '1.8rem', fontWeight: 700, color: '#fff' }}>Performance Analytics</h1>
          <p style={{ color: '#A1A1AA', fontSize: '0.9rem', marginTop: '4px' }}>Trader success rates, platform distribution, and risk metrics.</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <select style={{ appearance: 'none', background: '#111', border: '1px solid rgba(255,255,255,0.06)', color: '#fff', borderRadius: '8px', padding: '10px 36px 10px 16px', fontSize: '0.875rem', outline: 'none', cursor: 'pointer' }}>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {[
          { label: 'Global Pass Rate', value: '14.2%', icon: Target, color: '#00C853' },
          { label: 'Average Payout', value: '$4,250', icon: BarChart3, color: '#D4AF37' },
          { label: 'Active Traders', value: '8,432', icon: Users, color: '#3B82F6' },
          { label: 'Avg Trade Duration', value: '4.5 hrs', icon: Activity, color: '#9C27B0' }
        ].map((stat, i) => {
          const Icon = stat.icon
          return (
            <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} style={{ background: '#111', borderRadius: '16px', padding: '24px', border: '1px solid rgba(255,255,255,0.06)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '12px' }}>
                <div style={{ width: 44, height: 44, borderRadius: '12px', background: `${stat.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon size={20} color={stat.color} />
                </div>
                <div>
                  <p style={{ color: '#A1A1AA', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase' }}>{stat.label}</p>
                  <h3 style={{ color: '#fff', fontSize: '1.4rem', fontWeight: 700 }}>{stat.value}</h3>
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div style={{ background: '#111', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.06)', padding: '24px', gridColumn: 'span 2' }}>
          <h3 style={{ color: '#fff', fontSize: '1.1rem', fontWeight: 600, marginBottom: '24px' }}>Evaluation Success vs Failure</h3>
          <div style={{ height: '350px', width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={performanceData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorPassed" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00C853" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#00C853" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorFailed" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FF5252" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#FF5252" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
                <XAxis dataKey="day" stroke="#6B7280" tick={{ fill: '#6B7280', fontSize: 11 }} tickMargin={12} axisLine={false} tickLine={false} />
                <YAxis stroke="#6B7280" tick={{ fill: '#6B7280', fontSize: 11 }} tickMargin={12} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="passed" name="Passed" stroke="#00C853" strokeWidth={3} fillOpacity={1} fill="url(#colorPassed)" />
                <Area type="monotone" dataKey="failed" name="Failed" stroke="#FF5252" strokeWidth={3} fillOpacity={1} fill="url(#colorFailed)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div style={{ background: '#111', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.06)', padding: '24px', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ color: '#fff', fontSize: '1.1rem', fontWeight: 600, marginBottom: '24px' }}>Platform Distribution</h3>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={platformDistribution} innerRadius={70} outerRadius={100} paddingAngle={5} dataKey="value" stroke="none">
                  {platformDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center' }}>
              <p style={{ color: '#fff', fontSize: '1.2rem', fontWeight: 700 }}>100%</p>
              <p style={{ color: '#A1A1AA', fontSize: '0.75rem' }}>Total Accounts</p>
            </div>
          </div>
          <div style={{ marginTop: '24px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {platformDistribution.map((item, i) => (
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
