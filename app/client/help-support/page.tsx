'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useLanguage } from '@/lib/language-context'
import {
  HelpCircle, ChevronRight, PlayCircle, Lightbulb,
  Headphones, ScrollText, Mail, Phone, MessageSquare,
  ChevronDown, ChevronUp, Search, ArrowRight,
} from 'lucide-react'

const HELP_SECTIONS = [
  {
    href: '/client/help-support/how-it-works',
    labelKey: 'howDesknetWorks',
    descKey: 'howDesknetWorksDesc',
    icon: PlayCircle,
    color: 'bg-teal-50 text-teal-600',
    border: 'hover:border-teal-300',
  },
  {
    href: '/client/help-support/faqs',
    labelKey: 'faqs',
    descKey: 'faqsDesc',
    icon: Lightbulb,
    color: 'bg-blue-50 text-blue-600',
    border: 'hover:border-blue-300',
  },
  {
    href: '/client/help-support/contact',
    labelKey: 'supportContactDetails',
    descKey: 'supportContactDetailsDesc',
    icon: Headphones,
    color: 'bg-emerald-50 text-emerald-600',
    border: 'hover:border-emerald-300',
  },
  {
    href: '/client/help-support/portal-guidelines',
    labelKey: 'portalGuidelinesLabel',
    descKey: 'portalGuidelinesDesc',
    icon: ScrollText,
    color: 'bg-amber-50 text-amber-600',
    border: 'hover:border-amber-300',
  },
]

const QUICK_FAQ_KEYS = [
  { qKey: 'faq.logTicketQuestion', aKey: 'faq.logTicketAnswer' },
  { qKey: 'faq.slaTimesQuestion', aKey: 'faq.slaTimesAnswer' },
  { qKey: 'faq.addTeamMembersQuestion', aKey: 'faq.addTeamMembersAnswer' },
  { qKey: 'faq.viewInvoicesQuestion', aKey: 'faq.viewInvoicesAnswer' },
]

export default function HelpSupportPage() {
  const { t } = useLanguage()
  const [loading, setLoading] = useState(true)
  const [openFaq, setOpenFaq] = useState<number | null>(null)
  const [search, setSearch] = useState('')
  const router = useRouter()

  useEffect(() => {
    const userData = localStorage.getItem('currentUser')
    if (!userData) { router.push('/login'); return }
    const user = JSON.parse(userData)
    if (user.role !== 'client') { router.push('/login'); return }
    setLoading(false)
  }, [router])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (search.trim()) {
      router.push(`/client/help-support/faqs?q=${encodeURIComponent(search.trim())}`)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-6 py-8">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-lg bg-teal-50 flex items-center justify-center">
              <HelpCircle size={20} className="text-teal-600" />
            </div>
            {t('helpSupport')}
          </h1>
          <p className="text-gray-500 mt-2 ml-[52px]">{t('helpSupportDesc')}</p>
        </div>

        {/* Search bar */}
        <form onSubmit={handleSearchSubmit} className="mb-8">
          <div className="relative">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('searchFaqs')}
              className="w-full pl-12 pr-28 py-3.5 border border-gray-200 rounded-xl bg-white text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 transition-colors shadow-sm text-sm"
            />
            <button
              type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-1.5 bg-teal-600 text-white rounded-lg text-sm font-semibold hover:bg-teal-700 transition-colors"
            >
              {t('hiw.ctaButton')}
            </button>
          </div>
        </form>

        {/* Section cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          {HELP_SECTIONS.map((section) => {
            const Icon = section.icon
            return (
              <Link
                key={section.href}
                href={section.href}
                className={`group bg-white border border-gray-200 rounded-2xl p-5 shadow-sm ${section.border} hover:shadow-md transition-all`}
              >
                <div className="flex items-start gap-4">
                  <div className={`w-11 h-11 rounded-xl ${section.color} flex items-center justify-center flex-shrink-0`}>
                    <Icon size={20} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-1">
                      <h3 className="text-sm font-bold text-gray-900 group-hover:text-teal-700 transition-colors">
                        {t(section.labelKey)}
                      </h3>
                      <ChevronRight size={14} className="text-gray-300 group-hover:text-teal-500 group-hover:translate-x-0.5 transition-all" />
                    </div>
                    <p className="text-xs text-gray-400 leading-relaxed">{t(section.descKey)}</p>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>

        {/* Quick contact strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
          <a
            href="mailto:support@desknet.com"
            className="bg-white border border-gray-200 rounded-xl p-4 text-center hover:border-teal-300 hover:shadow-sm transition-all group"
          >
            <Mail size={20} className="mx-auto text-teal-600 mb-2" />
            <p className="text-sm font-semibold text-gray-900">{t('emailLabel')}</p>
            <p className="text-xs text-gray-500 mt-0.5 group-hover:text-teal-600 transition-colors">support@desknet.com</p>
          </a>
          <a
            href="tel:+442071234567"
            className="bg-white border border-gray-200 rounded-xl p-4 text-center hover:border-teal-300 hover:shadow-sm transition-all group"
          >
            <Phone size={20} className="mx-auto text-teal-600 mb-2" />
            <p className="text-sm font-semibold text-gray-900">{t('phoneLabel')}</p>
            <p className="text-xs text-gray-500 mt-0.5 group-hover:text-teal-600 transition-colors">+44 20 7123 4567</p>
          </a>
          <div className="bg-white border border-gray-200 rounded-xl p-4 text-center hover:border-teal-300 hover:shadow-sm transition-all">
            <MessageSquare size={20} className="mx-auto text-teal-600 mb-2" />
            <p className="text-sm font-semibold text-gray-900">{t('liveChatLabel')}</p>
            <p className="text-xs text-gray-500 mt-0.5">{t('hoursMonFri')}</p>
          </div>
        </div>

        {/* Quick FAQs */}
        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-gray-900">{t('faqs')}</h3>
              <p className="text-xs text-gray-400 mt-0.5">{t('faqsDesc')}</p>
            </div>
            <Link
              href="/client/help-support/faqs"
              className="text-xs text-teal-600 font-semibold hover:text-teal-700 transition-colors flex items-center gap-1"
            >
              {t('learnMore')} <ArrowRight size={12} />
            </Link>
          </div>
          <div className="divide-y divide-gray-50">
            {QUICK_FAQ_KEYS.map((faq, i) => (
              <div key={i}>
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-gray-50 transition-colors"
                >
                  <span className="text-sm font-medium text-gray-900 pr-4">{t(faq.qKey)}</span>
                  {openFaq === i
                    ? <ChevronUp size={16} className="text-gray-400 flex-shrink-0" />
                    : <ChevronDown size={16} className="text-gray-400 flex-shrink-0" />
                  }
                </button>
                {openFaq === i && (
                  <div className="px-6 pb-4">
                    <p className="text-sm text-gray-600 leading-relaxed">{t(faq.aKey)}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  )
}
