'use client'

import SubpageLayout from '@/components/subpage-layout'
import Link from 'next/link'
import { Zap, TicketPlus, Briefcase, MessageSquare, CreditCard, FileText, Globe, ArrowRight } from 'lucide-react'
import { useTranslation } from '@/hooks/useTranslation'

const colorMap: Record<string, { bg: string; icon: string; hoverBorder: string }> = {
  teal: { bg: 'bg-teal-50', icon: 'text-teal-600', hoverBorder: 'hover:border-teal-300' },
  blue: { bg: 'bg-blue-50', icon: 'text-blue-600', hoverBorder: 'hover:border-blue-300' },
  indigo: { bg: 'bg-indigo-50', icon: 'text-indigo-600', hoverBorder: 'hover:border-indigo-300' },
  amber: { bg: 'bg-amber-50', icon: 'text-amber-600', hoverBorder: 'hover:border-amber-300' },
  emerald: { bg: 'bg-emerald-50', icon: 'text-emerald-600', hoverBorder: 'hover:border-emerald-300' },
  cyan: { bg: 'bg-cyan-50', icon: 'text-cyan-600', hoverBorder: 'hover:border-cyan-300' },
}

export default function QuickActionsPage() {
  const { t } = useTranslation()

  const actions = [
    { href: '/client/log-ticket', icon: TicketPlus, label: t('client.logNewTicketAction'), desc: t('client.logNewTicketActionDesc'), color: 'teal' },
    { href: '/client/dashboard/new-opportunity', icon: Briefcase, label: t('client.startNewOpportunityAction'), desc: t('client.startNewOpportunityActionDesc'), color: 'blue' },
    { href: '/client/dashboard/coordinator', icon: MessageSquare, label: t('client.contactCoordinator'), desc: t('client.contactCoordinatorDesc'), color: 'indigo' },
    { href: '/client/dashboard/account-status', icon: CreditCard, label: t('client.accountBilling'), desc: t('client.accountBillingDesc'), color: 'amber' },
    { href: '/client/dashboard/active-tickets', icon: FileText, label: t('client.viewActiveTickets'), desc: t('client.viewActiveTicketsDesc'), color: 'emerald' },
    { href: '/client/dashboard/recent-updates', icon: Globe, label: t('client.recentUpdatesAction'), desc: t('client.recentUpdatesActionDesc'), color: 'cyan' },
  ]

  return (
    <SubpageLayout
      title={t('client.quickActionsPageTitle')}
      description={t('client.quickActionsPageDesc')}
      icon={Zap}
      parentHref="/client/dashboard"
      parentLabel={t('nav.dashboard')}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {actions.map((action) => {
          const Icon = action.icon
          const colors = colorMap[action.color]
          return (
            <Link key={action.label} href={action.href} className={`group flex items-start gap-4 p-5 bg-white border border-gray-200 rounded-xl ${colors.hoverBorder} hover:shadow-md transition-all`}>
              <div className={`w-11 h-11 rounded-lg ${colors.bg} flex items-center justify-center flex-shrink-0`}>
                <Icon size={20} className={colors.icon} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900 group-hover:text-teal-700 transition-colors">{action.label}</p>
                <p className="text-xs text-gray-500 mt-0.5">{action.desc}</p>
              </div>
              <ArrowRight size={16} className="text-gray-300 group-hover:text-teal-500 mt-1 flex-shrink-0 transition-colors" />
            </Link>
          )
        })}
      </div>
    </SubpageLayout>
  )
}
