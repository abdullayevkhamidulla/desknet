'use client'

import React, { useState } from 'react'
import SubpageLayout from '@/components/subpage-layout'
import {
  Lightbulb, ChevronDown, ChevronUp, Search, Ticket,
  CreditCard, Users, Wrench, Shield, MessageCircle,
} from 'lucide-react'
import { useLanguage } from '@/lib/language-context'

type FaqEntry = {
  qKey: string
  aKey: string
}

type FaqCategory = {
  nameKey: string
  icon: React.ComponentType<{ size?: number; className?: string }>
  color: string
  faqs: FaqEntry[]
}

const FAQ_CATEGORIES: FaqCategory[] = [
  {
    nameKey: 'ticketsRequests',
    icon: Ticket,
    color: 'bg-teal-50 text-teal-600',
    faqs: [
      { qKey: 'faq.logTicketQuestion', aKey: 'faq.logTicketAnswer' },
      { qKey: 'faq.ticketTypesQuestion', aKey: 'faq.ticketTypesAnswer' },
      { qKey: 'faq.trackTicketQuestion', aKey: 'faq.trackTicketAnswer' },
      { qKey: 'faq.slaTimesQuestion', aKey: 'faq.slaTimesAnswer' },
      { qKey: 'faq.cancelTicketQuestion', aKey: 'faq.cancelTicketAnswer' },
    ],
  },
  {
    nameKey: 'billingPayments',
    icon: CreditCard,
    color: 'bg-emerald-50 text-emerald-600',
    faqs: [
      { qKey: 'faq.billingWorkQuestion', aKey: 'faq.billingWorkAnswer' },
      { qKey: 'faq.viewInvoicesQuestion', aKey: 'faq.viewInvoicesAnswer' },
      { qKey: 'faq.disputeChargeQuestion', aKey: 'faq.disputeChargeAnswer' },
      { qKey: 'faq.paymentMethodsQuestion', aKey: 'faq.paymentMethodsAnswer' },
    ],
  },
  {
    nameKey: 'userManagement',
    icon: Users,
    color: 'bg-blue-50 text-blue-600',
    faqs: [
      { qKey: 'faq.addTeamMembersQuestion', aKey: 'faq.addTeamMembersAnswer' },
      { qKey: 'faq.userRolesQuestion', aKey: 'faq.userRolesAnswer' },
      { qKey: 'faq.changeRoleQuestion', aKey: 'faq.changeRoleAnswer' },
      { qKey: 'faq.removeUserQuestion', aKey: 'faq.removeUserAnswer' },
    ],
  },
  {
    nameKey: 'engineersServices',
    icon: Wrench,
    color: 'bg-amber-50 text-amber-600',
    faqs: [
      { qKey: 'faq.engineerMatchingQuestion', aKey: 'faq.engineerMatchingAnswer' },
      { qKey: 'faq.requestSpecificEngineerQuestion', aKey: 'faq.requestSpecificEngineerAnswer' },
      { qKey: 'faq.engineerQualificationsQuestion', aKey: 'faq.engineerQualificationsAnswer' },
    ],
  },
  {
    nameKey: 'securityAccount',
    icon: Shield,
    color: 'bg-gray-100 text-gray-600',
    faqs: [
      { qKey: 'faq.dataSecureQuestion', aKey: 'faq.dataSecureAnswer' },
      { qKey: 'faq.resetPasswordQuestion', aKey: 'faq.resetPasswordAnswer' },
      { qKey: 'faq.twoFactorQuestion', aKey: 'faq.twoFactorAnswer' },
    ],
  },
]

export default function FaqsPage() {
  const { t } = useLanguage()
  const [search, setSearch] = useState('')
  const [openItems, setOpenItems] = useState<Record<string, boolean>>({})

  const toggleItem = (key: string) => {
    setOpenItems(prev => ({ ...prev, [key]: !prev[key] }))
  }

  const totalFaqs = FAQ_CATEGORIES.reduce((acc, cat) => acc + cat.faqs.length, 0)

  const filteredCategories = search.trim()
    ? FAQ_CATEGORIES.map(cat => ({
        ...cat,
        faqs: cat.faqs.filter(f => {
          const q = t(f.qKey).toLowerCase()
          const a = t(f.aKey).toLowerCase()
          const s = search.toLowerCase()
          return q.includes(s) || a.includes(s)
        }),
      })).filter(cat => cat.faqs.length > 0)
    : FAQ_CATEGORIES

  return (
    <SubpageLayout
      title={t('faqs')}
      description={`${totalFaqs} ${t('answersToHelp')}`}
      icon={Lightbulb}
      parentHref="/client/help-support"
      parentLabel={t('helpSupport')}
    >
      {/* Search */}
      <div className="mb-6">
        <div className="relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('searchFaqs')}
            className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl bg-white text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 transition-colors shadow-sm text-sm"
          />
        </div>
      </div>

      {/* Category tabs strip */}
      {!search.trim() && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 mb-6 scrollbar-hide">
          {FAQ_CATEGORIES.map(cat => {
            const Icon = cat.icon
            return (
              <a
                key={cat.nameKey}
                href={`#${cat.nameKey}`}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-gray-200 text-xs font-medium text-gray-600 hover:border-teal-300 hover:text-teal-700 transition-colors whitespace-nowrap flex-shrink-0 shadow-sm"
              >
                <Icon size={12} />
                {t(cat.nameKey)}
              </a>
            )
          })}
        </div>
      )}

      {/* Categories */}
      <div className="space-y-5">
        {filteredCategories.map((category) => {
          const Icon = category.icon
          return (
            <div
              key={category.nameKey}
              id={category.nameKey}
              className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-3">
                <div className={`w-9 h-9 rounded-lg ${category.color} flex items-center justify-center flex-shrink-0`}>
                  <Icon size={16} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900">{t(category.nameKey)}</h3>
                  <p className="text-[10px] text-gray-400">{category.faqs.length} {t('questions')}</p>
                </div>
              </div>
              <div className="divide-y divide-gray-50">
                {category.faqs.map((faq, i) => {
                  const key = `${category.nameKey}-${i}`
                  const isOpen = openItems[key]
                  const question = t(faq.qKey)
                  const answer = t(faq.aKey)
                  return (
                    <div key={key}>
                      <button
                        onClick={() => toggleItem(key)}
                        className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-gray-50 transition-colors"
                      >
                        <span className="text-sm font-medium text-gray-900 pr-4">{question}</span>
                        {isOpen
                          ? <ChevronUp size={16} className="text-gray-400 flex-shrink-0" />
                          : <ChevronDown size={16} className="text-gray-400 flex-shrink-0" />
                        }
                      </button>
                      {isOpen && (
                        <div className="px-6 pb-4">
                          <p className="text-sm text-gray-600 leading-relaxed">{answer}</p>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}

        {filteredCategories.length === 0 && (
          <div className="text-center py-16 bg-white border border-gray-200 rounded-2xl shadow-sm">
            <MessageCircle size={32} className="mx-auto text-gray-300 mb-3" />
            <p className="text-sm font-medium text-gray-500">{t('noFaqsFound')}</p>
            <p className="text-xs text-gray-400 mt-1">{t('faq.tryDifferentSearch')}</p>
          </div>
        )}
      </div>

      {/* Still need help? */}
      <div className="mt-6 bg-gray-50 border border-gray-200 rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-gray-900">{t('faq.stillNeedHelp')}</p>
          <p className="text-xs text-gray-500 mt-0.5">{t('faq.stillNeedHelpDesc')}</p>
        </div>
        <a
          href="/client/help-support/contact"
          className="flex-shrink-0 px-4 py-2 bg-teal-600 text-white rounded-lg text-sm font-semibold hover:bg-teal-700 transition-colors"
        >
          {t('faq.contactSupport')}
        </a>
      </div>
    </SubpageLayout>
  )
}
