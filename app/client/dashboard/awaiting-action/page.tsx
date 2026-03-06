'use client'

import SubpageLayout from '@/components/subpage-layout'
import Link from 'next/link'
import { AlertCircle, ArrowRight, Clock, MessageSquare } from 'lucide-react'
import { useTranslation } from '@/hooks/useTranslation'

export default function AwaitingActionPage() {
  const { t } = useTranslation()

  const AWAITING = [
    { id: 'TKT-002', subject: t('client.dashboard.ticketSubject2'), action: t('client.dashboard.ticketAction1'), since: '1 day ago', type: 'response-needed' },
    { id: 'TKT-005', subject: t('client.dashboard.ticketSubject4'), action: t('client.dashboard.ticketAction2'), since: '3 days ago', type: 'approval-needed' },
  ]

  return (
    <SubpageLayout
      title={t('client.dashboard.awaitingClientAction')}
      description={t('client.dashboard.awaitingClientActionDesc')}
      icon={AlertCircle}
      parentHref="/client/dashboard"
      parentLabel={t('nav.dashboard')}
    >
      {AWAITING.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center">
          <AlertCircle size={40} className="mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500 font-medium">{t('client.dashboard.noAwaitingTickets')}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {AWAITING.map((item) => (
            <div key={item.id} className="bg-white border border-amber-200 rounded-xl p-5 flex items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center flex-shrink-0">
                  {item.type === 'response-needed' ? <MessageSquare size={18} className="text-amber-600" /> : <AlertCircle size={18} className="text-amber-600" />}
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">{item.subject}</p>
                  <p className="text-xs text-amber-700 font-medium mt-0.5">{item.action}</p>
                  <p className="text-xs text-gray-400 mt-1 flex items-center gap-1"><Clock size={10} /> {t('client.dashboard.waitingSince')} {item.since} - {item.id}</p>
                </div>
              </div>
              <Link href="/client/dashboard/active-tickets" className="flex items-center gap-1 px-3 py-1.5 bg-amber-50 text-amber-700 rounded-lg text-xs font-semibold hover:bg-amber-100 transition-colors flex-shrink-0">
                {t('client.dashboard.takeAction')} <ArrowRight size={12} />
              </Link>
            </div>
          ))}
        </div>
      )}
    </SubpageLayout>
  )
}
