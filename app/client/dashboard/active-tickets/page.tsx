'use client'

import SubpageLayout from '@/components/subpage-layout'
import Link from 'next/link'
import { ClipboardList, ArrowRight } from 'lucide-react'
import { useTranslation } from '@/hooks/useTranslation'

const statusColors: Record<string, string> = {
  open: 'bg-blue-100 text-blue-700',
  'in-progress': 'bg-amber-100 text-amber-700',
  resolved: 'bg-emerald-100 text-emerald-700',
}

const priorityColors: Record<string, string> = {
  low: 'bg-gray-400',
  medium: 'bg-amber-500',
  high: 'bg-red-500',
}

export default function ActiveTicketsPage() {
  const { t } = useTranslation()

  const TICKETS = [
    { id: 'TKT-001', subject: t('client.dashboard.ticketSubject1'), status: 'open', priority: 'high', updated: '2 hours ago', assignee: 'Michael Chen' },
    { id: 'TKT-002', subject: t('client.dashboard.ticketSubject2'), status: 'in-progress', priority: 'medium', updated: '1 day ago', assignee: 'James Sullivan' },
    { id: 'TKT-003', subject: t('client.dashboard.ticketSubject3'), status: 'open', priority: 'low', updated: '3 days ago', assignee: 'Unassigned' },
  ]

  const statusLabel = (status: string) => {
    if (status === 'in-progress') return t('client.dashboard.statusInProgress')
    if (status === 'resolved') return t('client.dashboard.statusResolved')
    return t('client.dashboard.statusOpen')
  }

  return (
    <SubpageLayout
      title={t('client.dashboard.activeTicketsSummary')}
      description={t('client.dashboard.activeTicketsSummaryDesc')}
      icon={ClipboardList}
      parentHref="/client/dashboard"
      parentLabel={t('nav.dashboard')}
    >
      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <p className="text-sm font-semibold text-gray-700">{TICKETS.length} {t('client.dashboard.activeTicketsCount')}</p>
          <Link href="/client/log-ticket" className="text-xs text-teal-600 font-medium hover:text-teal-700 flex items-center gap-1">
            {t('client.dashboard.logNewTicketLink')} <ArrowRight size={12} />
          </Link>
        </div>
        <div className="divide-y divide-gray-50">
          {TICKETS.map((ticket) => (
            <div key={ticket.id} className="flex items-center justify-between px-6 py-4 hover:bg-gray-50/50 transition-colors">
              <div className="flex items-center gap-4">
                <span className={`w-2.5 h-2.5 rounded-full ${priorityColors[ticket.priority]}`} />
                <div>
                  <p className="text-sm font-semibold text-gray-900">{ticket.subject}</p>
                  <p className="text-xs text-gray-400">{ticket.id} - {t('client.dashboard.assignedTo')} {ticket.assignee} - {t('client.dashboard.updated')} {ticket.updated}</p>
                </div>
              </div>
              <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${statusColors[ticket.status]}`}>
                {statusLabel(ticket.status)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </SubpageLayout>
  )
}
