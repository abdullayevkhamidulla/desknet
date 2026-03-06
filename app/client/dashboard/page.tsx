'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Zap,
  PlusCircle,
  Rocket,
  ClipboardList,
  AlertCircle,
  Bell,
  UserCheck,
  ShieldCheck,
  ArrowRight,
  LayoutDashboard,
} from 'lucide-react'
import { useLanguage } from '@/lib/language-context'

interface ClientUser {
  id: string
  email: string
  firstName: string
  lastName: string
  companyName: string
  role: 'client'
}

const getDashboardSections = (t: any) => [
  {
    href: '/client/dashboard/quick-actions',
    icon: Zap,
    label: t('client.dashboard.quickActions'),
    description: t('client.dashboard.quickActionsDesc'),
    color: 'teal',
    badge: null,
  },
  {
    href: '/client/log-ticket',
    icon: PlusCircle,
    label: t('client.dashboard.logNewTicket'),
    description: t('client.dashboard.logNewTicketDesc'),
    color: 'blue',
    badge: null,
  },
  {
    href: '/client/dashboard/new-opportunity',
    icon: Rocket,
    label: t('client.dashboard.startOpportunity'),
    description: t('client.dashboard.startOpportunityDesc'),
    color: 'indigo',
    badge: null,
  },
  {
    href: '/client/dashboard/active-tickets',
    icon: ClipboardList,
    label: t('client.dashboard.activeTickets'),
    description: t('client.dashboard.activeTicketsDesc'),
    color: 'emerald',
    badge: '3',
  },
  {
    href: '/client/dashboard/awaiting-action',
    icon: AlertCircle,
    label: t('client.dashboard.awaitingAction'),
    description: t('client.dashboard.awaitingActionDesc'),
    color: 'amber',
    badge: '2',
  },
  {
    href: '/client/dashboard/recent-updates',
    icon: Bell,
    label: t('client.dashboard.recentUpdates'),
    description: t('client.dashboard.recentUpdatesDesc'),
    color: 'cyan',
    badge: '4',
  },
  {
    href: '/client/dashboard/coordinator',
    icon: UserCheck,
    label: t('client.dashboard.coordinator'),
    description: t('client.dashboard.coordinatorDesc'),
    color: 'rose',
    badge: null,
  },
  {
    href: '/client/dashboard/account-status',
    icon: ShieldCheck,
    label: t('client.dashboard.accountStatus'),
    description: t('client.dashboard.accountStatusDesc'),
    color: 'gray',
    badge: null,
  },
]

const colorMap: Record<string, { bg: string; icon: string; border: string }> = {
  teal:    { bg: 'bg-teal-50',    icon: 'text-teal-600',    border: 'hover:border-teal-300' },
  blue:    { bg: 'bg-blue-50',    icon: 'text-blue-600',    border: 'hover:border-blue-300' },
  indigo:  { bg: 'bg-indigo-50',  icon: 'text-indigo-600',  border: 'hover:border-indigo-300' },
  emerald: { bg: 'bg-emerald-50', icon: 'text-emerald-600', border: 'hover:border-emerald-300' },
  amber:   { bg: 'bg-amber-50',   icon: 'text-amber-600',   border: 'hover:border-amber-300' },
  cyan:    { bg: 'bg-cyan-50',    icon: 'text-cyan-600',    border: 'hover:border-cyan-300' },
  rose:    { bg: 'bg-rose-50',    icon: 'text-rose-600',    border: 'hover:border-rose-300' },
  gray:    { bg: 'bg-gray-100',   icon: 'text-gray-500',    border: 'hover:border-gray-300' },
}

export default function ClientDashboard() {
  const [client, setClient] = useState<ClientUser | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const { t } = useLanguage()

  useEffect(() => {
    const userData = localStorage.getItem('currentUser')
    if (!userData) { router.push('/login'); return }
    const user = JSON.parse(userData)
    if (user.role !== 'client') { router.push('/login'); return }
    setClient(user)
    setLoading(false)
  }, [router])

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-500">{t('common.loading')}</p>
        </div>
      </div>
    )
  }

  if (!client) return null

  const dashboardSections = getDashboardSections(t)

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-5xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-teal-600 flex items-center justify-center">
              <LayoutDashboard size={20} className="text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {t('nav.clientPortal')}, {client.firstName}
              </h1>
              <p className="text-sm text-gray-500">
                {t('client.selectSection')}
              </p>
            </div>
          </div>
        </div>

        {/* Navigation Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {dashboardSections.map((section) => {
            const Icon = section.icon
            const colors = colorMap[section.color]
            return (
              <Link
                key={section.href}
                href={section.href}
                className={`group relative flex items-start gap-4 p-5 bg-white border border-gray-200 rounded-xl ${colors.border} hover:shadow-lg transition-all duration-200`}
              >
                <div className={`w-12 h-12 rounded-xl ${colors.bg} flex items-center justify-center flex-shrink-0`}>
                  <Icon size={22} className={colors.icon} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-gray-900 group-hover:text-teal-700 transition-colors">
                      {section.label}
                    </h3>
                    {section.badge && (
                      <span className="px-1.5 py-0.5 bg-teal-600 text-white text-[10px] font-bold rounded-full leading-none">
                        {section.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                    {section.description}
                  </p>
                </div>
                <ArrowRight size={16} className="text-gray-300 group-hover:text-teal-500 group-hover:translate-x-0.5 mt-1 flex-shrink-0 transition-all" />
              </Link>
            )
          })}
        </div>
      </div>
    </div>
  )
}
