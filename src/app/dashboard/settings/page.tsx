'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Save, User, Lock, Bell, Wallet } from 'lucide-react'

export default function SettingsPage() {
  return (
    <div style={{ paddingBottom: '64px' }}>
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#fff', marginBottom: '8px', letterSpacing: '-0.5px' }}>Account Settings</h1>
        <p style={{ color: '#A1A1AA', fontSize: '1rem' }}>Manage your profile, security, and notification preferences.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <button style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', background: 'rgba(212,175,55,0.1)', color: '#D4AF37', borderRadius: '8px', border: 'none', fontSize: '0.9rem', fontWeight: 600, textAlign: 'left', cursor: 'pointer' }}>
              <User size={18} /> Profile
            </button>
            <button style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', background: 'transparent', color: '#A1A1AA', borderRadius: '8px', border: 'none', fontSize: '0.9rem', fontWeight: 500, textAlign: 'left', cursor: 'pointer' }}>
              <Lock size={18} /> Security
            </button>
            <button style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', background: 'transparent', color: '#A1A1AA', borderRadius: '8px', border: 'none', fontSize: '0.9rem', fontWeight: 500, textAlign: 'left', cursor: 'pointer' }}>
              <Wallet size={18} /> Payout Methods
            </button>
            <button style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', background: 'transparent', color: '#A1A1AA', borderRadius: '8px', border: 'none', fontSize: '0.9rem', fontWeight: 500, textAlign: 'left', cursor: 'pointer' }}>
              <Bell size={18} /> Notifications
            </button>
          </div>
        </div>

        <div className="lg:col-span-3">
          <div style={{ background: '#111', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.05)', padding: '32px' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#fff', marginBottom: '24px' }}>Personal Information</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label style={{ display: 'block', color: '#A1A1AA', fontSize: '0.85rem', fontWeight: 600, marginBottom: '8px' }}>First Name</label>
                <input type="text" defaultValue="Sam" style={{ width: '100%', background: '#050505', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '12px 16px', borderRadius: '8px', fontSize: '0.9rem', outline: 'none' }} />
              </div>
              <div>
                <label style={{ display: 'block', color: '#A1A1AA', fontSize: '0.85rem', fontWeight: 600, marginBottom: '8px' }}>Last Name</label>
                <input type="text" defaultValue="Trader" style={{ width: '100%', background: '#050505', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '12px 16px', borderRadius: '8px', fontSize: '0.9rem', outline: 'none' }} />
              </div>
              <div className="md:col-span-2">
                <label style={{ display: 'block', color: '#A1A1AA', fontSize: '0.85rem', fontWeight: 600, marginBottom: '8px' }}>Email Address</label>
                <input type="email" defaultValue="sam@example.com" disabled style={{ width: '100%', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.05)', color: '#6B7280', padding: '12px 16px', borderRadius: '8px', fontSize: '0.9rem', outline: 'none', cursor: 'not-allowed' }} />
              </div>
              <div className="md:col-span-2">
                <label style={{ display: 'block', color: '#A1A1AA', fontSize: '0.85rem', fontWeight: 600, marginBottom: '8px' }}>Phone Number</label>
                <input type="tel" placeholder="+1 (555) 000-0000" style={{ width: '100%', background: '#050505', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '12px 16px', borderRadius: '8px', fontSize: '0.9rem', outline: 'none' }} />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '24px' }}>
              <button style={{ background: '#D4AF37', border: 'none', color: '#050505', padding: '12px 24px', borderRadius: '8px', fontSize: '0.9rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Save size={16} /> Save Changes
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
