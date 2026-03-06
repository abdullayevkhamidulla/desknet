'use client'

import React, { useState } from 'react'
import SubpageLayout from '@/components/subpage-layout'
import { List, Search } from 'lucide-react'
import { useTranslation } from '@/hooks/useTranslation'

type Ticket = {
  id: string
  subject: string
  status: 'open' | 'in-progress' | 'awaiting-client' | 'resolved' | 'closed'
  priority: 'critical' | 'high' | 'medium' | 'low'
  type: 'incident' | 'request' | 'change' | 'project'
  country: string
  created: string
  updated: string
  translationKey: string
}

const TICKETS: Ticket[] = [
  { id: 'TKT-2401', subject: '', status: 'open', priority: 'high', type: 'incident', country: 'southAfrica', created: '2026-02-06', updated: '2h', translationKey: 'vpnGatewayDown' },
  { id: 'TKT-2400', subject: '', status: 'in-progress', priority: 'medium', type: 'request', country: 'nigeria', created: '2026-02-05', updated: '5h', translationKey: 'newLaptopSetup' },
  { id: 'TKT-2399', subject: '', status: 'in-progress', priority: 'high', type: 'change', country: 'kenya', created: '2026-02-04', updated: '1d', translationKey: 'firewallRuleChange' },
  { id: 'TKT-2398', subject: '', status: 'awaiting-client', priority: 'medium', type: 'project', country: 'ghana', created: '2026-02-03', updated: '2d', translationKey: 'emailMigration' },
  { id: 'TKT-2395', subject: '', status: 'resolved', priority: 'low', type: 'request', country: 'southAfrica', created: '2026-01-29', updated: '5d', translationKey: 'printerNetworkConfig' },
  { id: 'TKT-2390', subject: '', status: 'closed', priority: 'critical', type: 'incident', country: 'nigeria', created: '2026-01-25', updated: '1w', translationKey: 'ransomwareAlert' },
  { id: 'TKT-2388', subject: '', status: 'closed', priority: 'low', type: 'request', country: 'kenya', created: '2026-01-20', updated: '2w', translationKey: 'securityAudit' },
]

export default function TicketListPage() {
  const [search, setSearch] = useState('')
  const [tab, setTab] = useState<'active' | 'closed'>('active')
  const { t } = useTranslation()

  // Map translation keys to status labels
  const statusConfig: Record<string, { labelKey: string; bg: string }> = {
    'open': { labelKey: 'open', bg: 'bg-blue-100 text-blue-700' },
    'in-progress': { labelKey: 'inProgress', bg: 'bg-amber-100 text-amber-700' },
    'awaiting-client': { labelKey: 'awaitingAction', bg: 'bg-orange-100 text-orange-700' },
    'resolved': { labelKey: 'resolved', bg: 'bg-emerald-100 text-emerald-700' },
    'closed': { labelKey: 'closed', bg: 'bg-gray-100 text-gray-500' },
  }

  const priorityConfig: Record<string, { dot: string }> = {
    critical: { dot: 'bg-red-600' },
    high: { dot: 'bg-red-500' },
    medium: { dot: 'bg-amber-500' },
    low: { dot: 'bg-gray-400' },
  }

  const typeConfig: Record<string, string> = {
    'incident': 'incident',
    'request': 'request',
    'change': 'change',
    'project': 'project',
  }

  // Build tickets with translated subjects
  const ticketsWithTranslations = TICKETS.map(ticket => ({
    ...ticket,
    subject: t(`client.tickets.${ticket.translationKey}`),
  }))

  const filtered = ticketsWithTranslations.filter((ticket) => {
    const matchSearch = ticket.subject.toLowerCase().includes(search.toLowerCase()) || ticket.id.toLowerCase().includes(search.toLowerCase())
    const matchTab = tab === 'active' ? !['resolved', 'closed'].includes(ticket.status) : ['resolved', 'closed'].includes(ticket.status)
    return matchSearch && matchTab
  })

  return (
    <SubpageLayout title={t('client.tickets.ticketList')} description={t('client.tickets.viewAllActiveTickets')} icon={List} parentHref="/client/my-tickets" parentLabel={t('nav.myTickets')}>
      {/* Search and Tabs */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-5">
        <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
          <button onClick={() => setTab('active')} className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${tab === 'active' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
            {t('client.tickets.active')} ({ticketsWithTranslations.filter(tk => !['resolved', 'closed'].includes(tk.status)).length})
          </button>
          <button onClick={() => setTab('closed')} className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${tab === 'closed' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
            {t('client.tickets.closed')} ({ticketsWithTranslations.filter(tk => ['resolved', 'closed'].includes(tk.status)).length})
          </button>
        </div>
        <div className="relative w-full sm:w-64">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder={t('client.tickets.searchTickets')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-white border border-gray-200 rounded-lg text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-400"
          />
        </div>
      </div>

      {/* Ticket Table */}
      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50/80 border-b border-gray-100">
                <th className="px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('client.tickets.ticket')}</th>
                <th className="px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('client.tickets.subject')}</th>
                <th className="px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('client.tickets.type')}</th>
                <th className="px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('client.tickets.country')}</th>
                <th className="px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('client.tickets.status')}</th>
                <th className="px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">{t('client.tickets.updated')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map((ticket) => {
                const st = statusConfig[ticket.status]
                const priority = priorityConfig[ticket.priority]
                const type = typeConfig[ticket.type]
                return (
                  <tr key={ticket.id} className="hover:bg-gray-50/50 transition-colors cursor-pointer">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${priority.dot}`} />
                        <span className="text-sm font-mono font-semibold text-teal-700">{ticket.id}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-sm font-medium text-gray-900 max-w-xs truncate">{ticket.subject}</td>
                    <td className="px-5 py-4 text-xs text-gray-500 font-medium">{t(`client.tickets.${type}`)}</td>
                    <td className="px-5 py-4 text-xs text-gray-500">{ticket.country}</td>
                    <td className="px-5 py-4"><span className={`px-2.5 py-1 rounded-full text-xs font-medium ${st.bg}`}>{t(`client.tickets.${st.labelKey}`)}</span></td>
                    <td className="px-5 py-4 text-xs text-gray-400">{ticket.updated}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="px-6 py-12 text-center">
            <p className="text-sm text-gray-400">{t('client.tickets.noTicketsMatch')}</p>
          </div>
        )}
      </div>
    </SubpageLayout>
  )
}
