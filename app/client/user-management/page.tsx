'use client'

'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import useSWR from 'swr'
import {
  Users, UserPlus, ShieldCheck, Lock, Activity, ChevronRight,
  Shield, Eye, Edit, Clock, AlertTriangle,
} from 'lucide-react'
import { useTranslation } from '@/hooks/useTranslation'

const fetcher = (url: string) => fetch(url).then(r => r.json())

type Member = {
  id: string
  name: string
  email: string
  role: string
  status: string
  last_active: string | null
}

type LogEntry = {
  id: string
  user_name: string
  user_email: string
  action: string
  description: string
  created_at: string
}

export default function UserManagementPage() {
  const [loading, setLoading] = useState(true)
  const [clientId, setClientId] = useState<string | null>(null)
  const router = useRouter()
  const { t } = useTranslation()

  useEffect(() => {
    const userData = localStorage.getItem('currentUser')
    if (!userData) { router.push('/login'); return }
    const user = JSON.parse(userData)
    if (user.role !== 'client') { router.push('/login'); return }
    setClientId(user.clientId || user.id)
    setLoading(false)
  }, [router])

  const { data: membersData } = useSWR(
    clientId ? `/api/client/users?clientId=${clientId}` : null,
    fetcher
  )
  const { data: logsData } = useSWR(
    clientId ? `/api/client/activity-logs?clientId=${clientId}&limit=5` : null,
    fetcher
  )

  const members: Member[] = membersData?.members || []
  const recentLogs: LogEntry[] = logsData?.logs || []

  const adminCount = members.filter(m => m.role === 'admin').length
  const managerCount = members.filter(m => m.role === 'manager').length
  const viewerCount = members.filter(m => m.role === 'viewer').length

  const SECTION_KEYS = [
    {
      href: '/client/user-management/add-remove',
      labelKey: 'addRemoveUsers',
      descKey: 'addRemoveUsersDesc',
      icon: UserPlus,
      color: 'bg-teal-50 text-teal-600',
      statKey: 'users',
    },
    {
      href: '/client/user-management/roles',
      labelKey: 'roleAssignment',
      descKey: 'roleAssignmentDesc',
      icon: ShieldCheck,
      color: 'bg-blue-50 text-blue-600',
      statKey: 'roles',
    },
    {
      href: '/client/user-management/access-control',
      labelKey: 'accessControl',
      descKey: 'accessControlDesc',
      icon: Lock,
      color: 'bg-amber-50 text-amber-600',
      statKey: 'permissions',
    },
    {
      href: '/client/user-management/activity-logs',
      labelKey: 'userActivityLogs',
      descKey: 'userActivityLogsDesc',
      icon: Activity,
      color: 'bg-emerald-50 text-emerald-600',
      statKey: 'logs',
    },
  ]

  const SECTIONS = SECTION_KEYS.map(s => ({
    ...s,
    label: t(s.labelKey),
    description: t(s.descKey),
  }))

  const getStat = (key: string) => {
    switch (key) {
      case 'users': return `${members.length} ${t('totalUsers')}`
      case 'roles': return `3 ${t('rolesDefined')}`
      case 'permissions': return `14 ${t('permissions')}`
      case 'logs': return t('last30Days')
      default: return ''
    }
  }

  function timeAgo(dateStr: string): string {
    const now = new Date()
    const date = new Date(dateStr)
    const diffMs = now.getTime() - date.getTime()
    const mins = Math.floor(diffMs / 60000)
    if (mins < 1) return t('justNow')
    if (mins < 60) return `${mins}m ${t('minutesAgo')}`
    const hours = Math.floor(mins / 60)
    if (hours < 24) return `${hours}h ${t('hoursAgo')}`
    const days = Math.floor(hours / 24)
    if (days < 7) return `${days}d ${t('daysAgo')}`
    return date.toLocaleDateString()
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-lg bg-teal-50 flex items-center justify-center">
              <Users size={20} className="text-teal-600" />
            </div>
            {t('userManagement')}
          </h1>
          <p className="text-gray-500 mt-2 ml-[52px]">{t('userManagementDesc')}</p>
        </div>

        {/* Admin-only notice */}
        <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
          <AlertTriangle size={18} className="text-amber-600 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-sm font-semibold text-amber-800">{t('clientAdminOnly')}</p>
            <p className="text-xs text-amber-600 mt-0.5">{t('clientAdminOnlyDesc')}</p>
          </div>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
          {[
            { label: t('totalUsers'), value: members.length.toString(), icon: Users, color: 'text-teal-600', bg: 'bg-teal-50' },
            { label: t('admins'), value: adminCount.toString(), icon: Shield, color: 'text-blue-600', bg: 'bg-blue-50' },
            { label: t('managers'), value: managerCount.toString(), icon: Edit, color: 'text-amber-600', bg: 'bg-amber-50' },
            { label: t('viewers'), value: viewerCount.toString(), icon: Eye, color: 'text-gray-600', bg: 'bg-gray-100' },
          ].map((card) => {
            const Icon = card.icon
            return (
              <div key={card.label} className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
                <div className="flex items-center gap-2 mb-2">
                  <div className={`w-8 h-8 rounded-lg ${card.bg} flex items-center justify-center`}>
                    <Icon size={16} className={card.color} />
                  </div>
                </div>
                <p className="text-2xl font-bold text-gray-900">{card.value}</p>
                <p className="text-xs text-gray-400 mt-0.5">{card.label}</p>
              </div>
            )
          })}
        </div>

        {/* Section cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          {SECTIONS.map((section) => {
            const Icon = section.icon
            return (
              <Link
                key={section.href}
                href={section.href}
                className="group bg-white border border-gray-200 rounded-2xl p-5 shadow-sm hover:border-teal-300 hover:shadow-md transition-all"
              >
                <div className="flex items-start gap-4">
                  <div className={`w-11 h-11 rounded-xl ${section.color} flex items-center justify-center flex-shrink-0`}>
                    <Icon size={20} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-gray-900 group-hover:text-teal-700 transition-colors">{section.label}</h3>
                      <ChevronRight size={14} className="text-gray-300 group-hover:text-teal-500 group-hover:translate-x-0.5 transition-all" />
                    </div>
                    <p className="text-xs text-gray-400 mt-1 leading-relaxed">{section.description}</p>
                    <span className="inline-block mt-2.5 px-2.5 py-1 rounded-full text-[10px] font-semibold bg-gray-100 text-gray-500">{getStat(section.statKey)}</span>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>

        {/* Recent activity preview */}
        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-gray-900">{t('recentActivity')}</h3>
              <p className="text-xs text-gray-400 mt-0.5">{t('recentActivityDesc')}</p>
            </div>
            <Link href="/client/user-management/activity-logs" className="text-xs text-teal-600 font-semibold hover:text-teal-700 transition-colors flex items-center gap-1">
              {t('viewAll')} <ChevronRight size={12} />
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {recentLogs.length > 0 ? recentLogs.map((log) => (
              <div key={log.id} className="flex items-center gap-4 px-6 py-3.5 hover:bg-gray-50/50 transition-colors">
                <div className="w-8 h-8 rounded-full bg-teal-100 flex items-center justify-center flex-shrink-0">
                  <span className="text-teal-700 font-bold text-xs">
                    {(log.user_name || 'U').split(' ').map(n => n[0]).join('').substring(0, 2)}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-900">
                    <span className="font-semibold">{log.user_name || t('unknown')}</span>{' '}
                    <span className="text-gray-500">{log.action?.replace(/_/g, ' ')}</span>
                  </p>
                  {log.description && <p className="text-xs text-gray-400 truncate">{log.description}</p>}
                </div>
                <span className="text-xs text-gray-400 flex items-center gap-1 flex-shrink-0">
                  <Clock size={10} /> {timeAgo(log.created_at)}
                </span>
              </div>
            )) : (
              <div className="px-6 py-8 text-center text-sm text-gray-400">{t('noActivityRecorded')}</div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
