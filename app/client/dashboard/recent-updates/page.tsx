'use client'

import React from 'react'
import SubpageLayout from '@/components/subpage-layout'
import { Bell, Ticket, FileText, Briefcase, CheckCircle, Clock } from 'lucide-react'
import { useTranslation } from '@/hooks/useTranslation'

const iconMap: Record<string, { icon: React.ComponentType<{ size?: number; className?: string }>; bg: string; color: string }> = {
  ticket: { icon: Ticket, bg: 'bg-blue-50', color: 'text-blue-600' },
  billing: { icon: FileText, bg: 'bg-amber-50', color: 'text-amber-600' },
  opportunity: { icon: Briefcase, bg: 'bg-indigo-50', color: 'text-indigo-600' },
  system: { icon: CheckCircle, bg: 'bg-emerald-50', color: 'text-emerald-600' },
}

export default function RecentUpdatesPage() {
  const { t } = useTranslation()

  const notifications = [
    { id: '1', message: t('client.dashboard.notif1'), time: '2 hours ago', type: 'ticket', read: false },
    { id: '2', message: t('client.dashboard.notif2'), time: '1 day ago', type: 'billing', read: false },
    { id: '3', message: t('client.dashboard.notif3'), time: '2 days ago', type: 'opportunity', read: true },
    { id: '4', message: t('client.dashboard.notif4'), time: '3 days ago', type: 'ticket', read: true },
    { id: '5', message: t('client.dashboard.notif5'), time: 'Feb 1', type: 'system', read: true },
    { id: '6', message: t('client.dashboard.notif6'), time: 'Jan 30', type: 'ticket', read: true },
  ]

  return (
    <SubpageLayout
      title={t('client.dashboard.recentUpdates')}
      description={t('client.dashboard.recentUpdatesDesc')}
      icon={Bell}
      parentHref="/client/dashboard"
      parentLabel={t('nav.dashboard')}
    >
      <div className="space-y-2">
        {notifications.map((notif) => {
          const config = iconMap[notif.type] || iconMap.system
          const Icon = config.icon
          return (
            <div key={notif.id} className={`flex items-start gap-4 p-4 rounded-xl border transition-colors ${notif.read ? 'bg-white border-gray-200' : 'bg-teal-50/30 border-teal-200'}`}>
              <div className={`w-9 h-9 rounded-lg ${config.bg} flex items-center justify-center flex-shrink-0`}>
                <Icon size={16} className={config.color} />
              </div>
              <div className="flex-1">
                <p className={`text-sm leading-relaxed ${notif.read ? 'text-gray-600' : 'text-gray-900 font-medium'}`}>{notif.message}</p>
                <p className="text-xs text-gray-400 mt-1 flex items-center gap-1"><Clock size={10} />{notif.time}</p>
              </div>
              {!notif.read && <span className="w-2.5 h-2.5 rounded-full bg-teal-500 mt-1.5 flex-shrink-0" />}
            </div>
          )
        })}
      </div>
    </SubpageLayout>
  )
}
