'use client'

import React, { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  ShieldCheck, ChevronRight, Check, Clock, AlertTriangle,
  Crown, BarChart3, Zap, Users, Calendar, Activity,
  TrendingUp, Star, XCircle,
} from 'lucide-react'

const SLA_TIERS = [
  {
    value: 'standard',
    label: 'Standard',
    icon: Star,
    description: 'Business-hours support with 24h response SLA',
    features: ['Business hours support (8am-6pm)', '24-hour response time', 'Email support channel', 'Monthly reporting'],
  },
  {
    value: 'premium',
    label: 'Premium',
    icon: Zap,
    description: 'Extended support with 8h response SLA and priority queue',
    features: ['Extended hours support (6am-10pm)', '8-hour response time', 'Email + phone support', 'Bi-weekly reporting', 'Priority ticket queue'],
  },
  {
    value: 'enterprise',
    label: 'Enterprise',
    icon: Crown,
    description: '24/7 dedicated support with 2h critical response SLA',
    features: ['24/7 dedicated support', '2-hour critical response time', 'All support channels', 'Weekly reporting', 'Dedicated account manager', 'Custom SLA terms'],
  },
]

const statusConfig: Record<string, { label: string; icon: React.ComponentType<any>; color: string; bg: string; text: string; dot: string; description: string }> = {
  active: { label: 'Active', icon: Check, color: 'text-emerald-600', bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-500', description: 'Your account is fully active with all services operational.' },
  pending: { label: 'Pending Activation', icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50', text: 'text-amber-700', dot: 'bg-amber-500', description: 'Your account is awaiting activation. Some features may be limited.' },
  suspended: { label: 'Suspended', icon: XCircle, color: 'text-red-600', bg: 'bg-red-50', text: 'text-red-700', dot: 'bg-red-500', description: 'Your account is currently suspended. Please contact support.' },
  inactive: { label: 'Inactive', icon: AlertTriangle, color: 'text-gray-500', bg: 'bg-gray-100', text: 'text-gray-600', dot: 'bg-gray-400', description: 'Your account is inactive. Contact your coordinator to reactivate.' },
}

export default function AccountStatusPage() {
  const [loading, setLoading] = useState(true)
  const [company, setCompany] = useState<any>(null)
  const router = useRouter()

  const fetchCompany = useCallback(async (clientId: string) => {
    try {
      const res = await fetch(`/api/client/profile?clientId=${clientId}`)
      const data = await res.json()
      if (data.success) setCompany(data.company)
    } catch { /* ignore */ }
  }, [])

  useEffect(() => {
    const userData = localStorage.getItem('currentUser')
    if (!userData) { router.push('/login'); return }
    const user = JSON.parse(userData)
    if (user.role !== 'client') { router.push('/login'); return }
    fetchCompany(user.id).finally(() => setLoading(false))
  }, [router, fetchCompany])

  if (loading) return <div className="min-h-screen bg-gray-50 flex items-center justify-center"><div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" /></div>

  const accountStatus = company?.account_status || 'active'
  const status = statusConfig[accountStatus] || statusConfig.active
  const StatusIcon = status.icon
  const currentTier = SLA_TIERS.find((t) => t.value === (company?.sla_tier || 'standard')) || SLA_TIERS[0]
  const TierIcon = currentTier.icon

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-6 py-8">
        <nav className="flex items-center gap-1.5 text-sm text-gray-400 mb-6">
          <Link href="/client/company-profile" className="hover:text-teal-600 transition-colors font-medium">Company Profile</Link>
          <ChevronRight size={14} />
          <span className="text-gray-700 font-medium">Account Status</span>
        </nav>

        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center">
            <ShieldCheck size={20} className="text-amber-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Account Status</h1>
            <p className="text-sm text-gray-500">Subscription plan, account health, and SLA overview</p>
          </div>
        </div>

        {/* Account Status Card */}
        <div className={`${status.bg} border rounded-xl p-6 mb-6`} style={{ borderColor: 'transparent' }}>
          <div className="flex items-start gap-4">
            <div className={`w-14 h-14 rounded-xl bg-white/80 flex items-center justify-center flex-shrink-0`}>
              <StatusIcon size={26} className={status.color} />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-1">
                <h2 className={`text-lg font-bold ${status.text}`}>{status.label}</h2>
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-white/60 ${status.text}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
                  {status.label}
                </span>
              </div>
              <p className={`text-sm ${status.text} opacity-80`}>{status.description}</p>
            </div>
          </div>
        </div>

        {/* SLA Tier */}
        <div className="bg-white border border-gray-200 rounded-xl mb-6">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
            <Crown size={16} className="text-gray-400" />
            <h2 className="text-sm font-bold text-gray-900">Current SLA Tier</h2>
          </div>
          <div className="p-6">
            <div className="flex items-start gap-4 mb-6">
              <div className="w-12 h-12 rounded-xl bg-teal-50 flex items-center justify-center flex-shrink-0">
                <TierIcon size={24} className="text-teal-600" />
              </div>
              <div>
                <p className="text-lg font-bold text-gray-900">{currentTier.label}</p>
                <p className="text-sm text-gray-500 mt-0.5">{currentTier.description}</p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {currentTier.features.map((feature) => (
                <div key={feature} className="flex items-center gap-2 text-sm text-gray-600">
                  <Check size={14} className="text-teal-500 flex-shrink-0" />
                  {feature}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* All SLA Tiers Comparison */}
        <div className="bg-white border border-gray-200 rounded-xl mb-6">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
            <BarChart3 size={16} className="text-gray-400" />
            <h2 className="text-sm font-bold text-gray-900">SLA Tier Comparison</h2>
          </div>
          <div className="p-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {SLA_TIERS.map((tier) => {
              const Icon = tier.icon
              const isCurrent = tier.value === (company?.sla_tier || 'standard')
              return (
                <div key={tier.value} className={`rounded-xl border-2 p-4 transition-all ${isCurrent ? 'border-teal-500 bg-teal-50/50' : 'border-gray-200'}`}>
                  <div className="flex items-center gap-2 mb-2">
                    <Icon size={18} className={isCurrent ? 'text-teal-600' : 'text-gray-400'} />
                    <h3 className={`text-sm font-bold ${isCurrent ? 'text-teal-700' : 'text-gray-900'}`}>{tier.label}</h3>
                    {isCurrent && (
                      <span className="ml-auto text-[10px] font-bold text-teal-600 bg-teal-100 px-2 py-0.5 rounded-full">CURRENT</span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mb-3">{tier.description}</p>
                  <ul className="space-y-1.5">
                    {tier.features.map((f) => (
                      <li key={f} className="text-xs text-gray-600 flex items-start gap-1.5">
                        <Check size={10} className={`mt-0.5 flex-shrink-0 ${isCurrent ? 'text-teal-500' : 'text-gray-300'}`} />
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
              )
            })}
          </div>
        </div>

        {/* Account Details */}
        <div className="bg-white border border-gray-200 rounded-xl">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
            <Activity size={16} className="text-gray-400" />
            <h2 className="text-sm font-bold text-gray-900">Account Details</h2>
          </div>
          <div className="divide-y divide-gray-100">
            {[
              { label: 'Account Created', value: company?.created_at ? new Date(company.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A', icon: Calendar },
              { label: 'Last Updated', value: company?.updated_at ? new Date(company.updated_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A', icon: Clock },
              { label: 'Company Size', value: company?.company_size ? `${company.company_size} employees` : 'Not set', icon: Users },
              { label: 'Industry', value: company?.industry || 'Not set', icon: TrendingUp },
            ].map((item) => {
              const Icon = item.icon
              return (
                <div key={item.label} className="flex items-center gap-4 px-6 py-4">
                  <div className="w-9 h-9 rounded-lg bg-gray-50 flex items-center justify-center flex-shrink-0">
                    <Icon size={16} className="text-gray-400" />
                  </div>
                  <div className="flex-1">
                    <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">{item.label}</span>
                    <p className="text-sm font-medium text-gray-900 mt-0.5">{item.value}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Upgrade notice */}
        {(company?.sla_tier || 'standard') !== 'enterprise' && (
          <div className="mt-6 flex items-start gap-3 p-4 bg-teal-50 border border-teal-200 rounded-xl">
            <TrendingUp size={18} className="text-teal-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-semibold text-teal-800">Upgrade Your SLA Tier</p>
              <p className="text-xs text-teal-600 mt-0.5">
                Contact your FixoreIT coordinator to discuss upgrading to a higher SLA tier for faster response times and dedicated support.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
