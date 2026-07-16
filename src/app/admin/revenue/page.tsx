'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { DollarSign, Download, TrendingUp, TrendingDown, Activity, ArrowUpRight, ArrowDownRight } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts'

export default function AdminRevenuePage() {
  const [revenueData] = useState([
    { month: 'Jan', gross: 120000, net: 85000, payouts: 25000 },
    { month: 'Feb', gross: 145000, net: 98000, payouts: 35000 },
    { month: 'Mar', gross: 190000, net: 130000, payouts: 45000 },
    { month: 'Apr', gross: 175000, net: 115000, payouts: 42000 },
    { month: 'May', gross: 220000, net: 145000, payouts: 55000 },
    { month: 'Jun', gross: 280000, net: 190000, payouts: 65000 },
  ])

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div style={{ background: '#111', border: '1px solid rgba(255,255,255,0.1)', padding: '12px', borderRadius: '8px', boxShadow: '0 10px 25px rgba(0,0,0,0.5)' }}>
          <p style={{ color: '#fff', fontWeight: 600, marginBottom: '8px' }}>{label} 2026</p>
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
          <h1 style={{ fontSize: '1.8rem', fontWeight: 700, color: '#fff' }}>Financial Ledger</h1>
          <p style={{ color: '#A1A1AA', fontSize: '0.9rem', marginTop: '4px' }}>Track gross revenue, net profit margins, and liabilities.</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button style={{ padding: '10px 16px', borderRadius: '8px', background: '#111', border: '1px solid rgba(255,255,255,0.06)', color: '#fff', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <Download size={16} /> Export Financials
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} style={{ background: '#111', borderRadius: '16px', padding: '24px', border: '1px solid rgba(255,255,255,0.06)' }}>
          <p style={{ color: '#A1A1AA', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', marginBottom: '8px' }}>Gross Revenue (YTD)</p>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '12px' }}>
            <h3 style={{ color: '#fff', fontSize: '2rem', fontWeight: 700 }}>$1,130,000</h3>
            <span style={{ display: 'flex', alignItems: 'center', color: '#00C853', fontSize: '0.875rem', fontWeight: 600, marginBottom: '6px' }}>
              <ArrowUpRight size={16} /> 24.5%
            </span>
          </div>
        </motion.div>
        
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} style={{ background: '#111', borderRadius: '16px', padding: '24px', border: '1px solid rgba(255,255,255,0.06)' }}>
          <p style={{ color: '#A1A1AA', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', marginBottom: '8px' }}>Net Profit (YTD)</p>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '12px' }}>
            <h3 style={{ color: '#D4AF37', fontSize: '2rem', fontWeight: 700 }}>$763,000</h3>
            <span style={{ display: 'flex', alignItems: 'center', color: '#00C853', fontSize: '0.875rem', fontWeight: 600, marginBottom: '6px' }}>
              <ArrowUpRight size={16} /> 18.2%
            </span>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} style={{ background: '#111', borderRadius: '16px', padding: '24px', border: '1px solid rgba(255,255,255,0.06)' }}>
          <p style={{ color: '#A1A1AA', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', marginBottom: '8px' }}>Total Payouts (YTD)</p>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '12px' }}>
            <h3 style={{ color: '#FF5252', fontSize: '2rem', fontWeight: 700 }}>$267,000</h3>
            <span style={{ display: 'flex', alignItems: 'center', color: '#FF5252', fontSize: '0.875rem', fontWeight: 600, marginBottom: '6px' }}>
              <ArrowUpRight size={16} /> 42.1%
            </span>
          </div>
        </motion.div>
      </div>

      <div style={{ background: '#111', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.06)', padding: '24px', marginBottom: '32px' }}>
        <h3 style={{ color: '#fff', fontSize: '1.1rem', fontWeight: 600, marginBottom: '24px' }}>Revenue vs Liabilities Breakdown</h3>
        <div style={{ height: '400px', width: '100%' }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={revenueData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
              <XAxis dataKey="month" stroke="#6B7280" tick={{ fill: '#6B7280', fontSize: 11 }} tickMargin={12} axisLine={false} tickLine={false} />
              <YAxis stroke="#6B7280" tick={{ fill: '#6B7280', fontSize: 11 }} tickMargin={12} axisLine={false} tickLine={false} tickFormatter={(val) => "$" + (val / 1000) + "k"} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
              <Bar dataKey="gross" name="Gross Revenue" fill="#3B82F6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="net" name="Net Profit" fill="#D4AF37" radius={[4, 4, 0, 0]} />
              <Bar dataKey="payouts" name="Trader Payouts" fill="#FF5252" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
