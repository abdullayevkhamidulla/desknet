'use client'

import SubpageLayout from '@/components/subpage-layout'
import { BookOpen, Search, ChevronRight, Ticket, CreditCard, Users, Settings, MessageSquare, Shield } from 'lucide-react'
import { useState } from 'react'
import Link from 'next/link'
import { useTranslation } from '@/hooks/useTranslation'

const CATEGORIES = [
  {
    nameKey: 'kb_gettingStarted',
    icon: BookOpen,
    color: 'bg-teal-50 text-teal-600',
    articles: [
      { titleKey: 'kb_logFirstTicket', views: 1240 },
      { titleKey: 'kb_understandingDashboard', views: 980 },
      { titleKey: 'kb_setupCompanyProfile', views: 856 },
    ],
  },
  {
    nameKey: 'kb_ticketsRequests',
    icon: Ticket,
    color: 'bg-blue-50 text-blue-600',
    articles: [
      { titleKey: 'kb_ticketTypesExplained', views: 2130 },
      { titleKey: 'kb_slaLevelsGuide', views: 1870 },
      { titleKey: 'kb_trackTicketStatus', views: 1450 },
      { titleKey: 'kb_addCommentsAttachments', views: 1120 },
    ],
  },
  {
    nameKey: 'kb_billingPayments',
    icon: CreditCard,
    color: 'bg-emerald-50 text-emerald-600',
    articles: [
      { titleKey: 'kb_understandingMonthlyAdvice', views: 1560 },
      { titleKey: 'kb_invoicePaymentMethods', views: 1340 },
      { titleKey: 'kb_disputingCharge', views: 890 },
    ],
  },
  {
    nameKey: 'kb_userManagement',
    icon: Users,
    color: 'bg-amber-50 text-amber-600',
    articles: [
      { titleKey: 'kb_addRemoveTeamMembers', views: 1780 },
      { titleKey: 'kb_rolesPermissionsOverview', views: 1320 },
      { titleKey: 'kb_managingInvitations', views: 670 },
    ],
  },
  {
    nameKey: 'kb_messagingCommunication',
    icon: MessageSquare,
    color: 'bg-purple-50 text-purple-600',
    articles: [
      { titleKey: 'kb_secureMessagingGuide', views: 920 },
      { titleKey: 'kb_fileShareLimits', views: 780 },
      { titleKey: 'kb_notificationPreferences', views: 650 },
    ],
  },
  {
    nameKey: 'kb_securityPrivacy',
    icon: Shield,
    color: 'bg-red-50 text-red-600',
    articles: [
      { titleKey: 'kb_dataProtectionGDPR', views: 1100 },
      { titleKey: 'kb_twoFactorAuth', views: 890 },
      { titleKey: 'kb_accountSecurityBestPractices', views: 760 },
    ],
  },
]

export default function KnowledgeBasePage() {
  const { t } = useTranslation()
  const [search, setSearch] = useState('')

  const translatedCategories = CATEGORIES.map(cat => ({
    ...cat,
    name: t(cat.nameKey),
    articles: cat.articles.map(article => ({
      ...article,
      title: t(article.titleKey),
    }))
  }))

  const filteredCategories = search
    ? translatedCategories.map((cat) => ({
        ...cat,
        articles: cat.articles.filter((a) => a.title.toLowerCase().includes(search.toLowerCase())),
      })).filter((cat) => cat.articles.length > 0)
    : translatedCategories

  return (
    <SubpageLayout
      title={t('kb_knowledgeBase')}
      description={t('kb_browseHelpArticles')}
      icon={BookOpen}
      parentHref="/client/help-support"
      parentLabel={t('nav.helpSupport')}
    >
      <div className="mb-6">
        <div className="relative">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('kb_searchArticles')}
            className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl bg-white text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 transition-colors shadow-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredCategories.map((category) => {
          const Icon = category.icon
          return (
            <div key={category.nameKey} className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="p-5 border-b border-gray-100 flex items-center gap-3">
                <div className={`w-9 h-9 rounded-lg ${category.color} flex items-center justify-center`}>
                  <Icon size={18} />
                </div>
                <h3 className="font-semibold text-gray-900 text-sm">{category.name}</h3>
                <span className="ml-auto text-xs text-gray-400">{category.articles.length} {t('kb_articles')}</span>
              </div>
              <div className="divide-y divide-gray-50">
                {category.articles.map((article) => (
                  <button key={article.titleKey} className="w-full flex items-center gap-2 px-5 py-3 text-left hover:bg-gray-50 transition-colors">
                    <span className="text-sm text-gray-700 flex-1">{article.title}</span>
                    <span className="text-xs text-gray-400">{article.views.toLocaleString()} {t('kb_views')}</span>
                    <ChevronRight size={14} className="text-gray-300" />
                  </button>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </SubpageLayout>
  )
}
