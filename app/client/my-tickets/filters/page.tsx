'use client'

import React, { useState } from 'react'
import SubpageLayout from '@/components/subpage-layout'
import { Filter, Search, X, RotateCcw } from 'lucide-react'
import { useTranslation } from '@/hooks/useTranslation'
import { getTranslatedCountryName } from '@/lib/countries-cities'

export default function FiltersPage() {
  const [status, setStatus] = useState('all')
  const [type, setType] = useState('all')
  const [country, setCountry] = useState('all')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [keyword, setKeyword] = useState('')
  const { t, language } = useTranslation()

  // Get translatable status, type, and country options
  const STATUSES = [
    { key: 'all', label: t('client.filters.all') },
    { key: 'open', label: t('client.tickets.open') },
    { key: 'inProgress', label: t('client.tickets.inProgress') },
    { key: 'awaitingAction', label: t('client.tickets.awaitingAction') },
    { key: 'resolved', label: t('client.tickets.resolved') },
    { key: 'closed', label: t('client.tickets.closed') },
  ]
  
  const TYPES = [
    { key: 'all', label: t('client.filters.all') },
    { key: 'incident', label: t('client.tickets.incident') },
    { key: 'request', label: t('client.tickets.request') },
    { key: 'change', label: t('client.tickets.change') },
    { key: 'project', label: t('client.tickets.project') },
  ]
  
  const COUNTRIES = [
    { key: 'all', label: t('client.filters.all'), englishName: 'All' },
    { key: 'southAfrica', label: getTranslatedCountryName('South Africa', language), englishName: 'South Africa' },
    { key: 'nigeria', label: getTranslatedCountryName('Nigeria', language), englishName: 'Nigeria' },
    { key: 'kenya', label: getTranslatedCountryName('Kenya', language), englishName: 'Kenya' },
    { key: 'ghana', label: getTranslatedCountryName('Ghana', language), englishName: 'Ghana' },
    { key: 'egypt', label: getTranslatedCountryName('Egypt', language), englishName: 'Egypt' },
    { key: 'tanzania', label: getTranslatedCountryName('Tanzania', language), englishName: 'Tanzania' },
  ]

  const activeFilters = [status, type, country, dateFrom, dateTo, keyword].filter(v => v && v !== 'all').length

  const resetAll = () => {
    setStatus('all')
    setType('all')
    setCountry('all')
    setDateFrom('')
    setDateTo('')
    setKeyword('')
  }

  // Map language codes to locale strings for date inputs
  const dateLocale = language === 'uz' ? 'uz-UZ' : language === 'ru' ? 'ru-RU' : 'en-US'

  return (
    <SubpageLayout title={t('client.filters.filtersSearch')} description={t('client.filters.narrowDownTickets')} icon={Filter} parentHref="/client/my-tickets" parentLabel={t('nav.myTickets')}>
      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-6">
        {/* Keyword Search */}
        <div className="mb-6">
          <label className="block text-sm font-semibold text-gray-700 mb-2">{t('client.filters.keywordSearch')}</label>
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder={t('client.filters.searchByTicketId')}
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-400"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
          {/* Status */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">{t('client.filters.statusLabel')}</label>
            <div className="space-y-1.5">
              {STATUSES.map((s) => (
                <button
                  key={s.key}
                  onClick={() => setStatus(s.key)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${status === s.key ? 'bg-teal-600 text-white' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'}`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Type */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">{t('client.filters.ticketTypeLabel')}</label>
            <div className="space-y-1.5">
              {TYPES.map((ty) => (
                <button
                  key={ty.key}
                  onClick={() => setType(ty.key)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${type === ty.key ? 'bg-teal-600 text-white' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'}`}
                >
                  {ty.label}
                </button>
              ))}
            </div>
          </div>

          {/* Country */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">{t('client.filters.countryLabel')}</label>
            <div className="space-y-1.5">
              {COUNTRIES.map((c) => (
                <button
                  key={c.key}
                  onClick={() => setCountry(c.key)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${country === c.key ? 'bg-teal-600 text-white' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'}`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          {/* Date Range */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">{t('client.filters.updatedLabel')}</label>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-gray-400 mb-1 block">{t('client.filters.fromDate')}</label>
                <input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-400"
                  lang={dateLocale}
                />
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">{t('client.filters.toDate')}</label>
                <input
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-400"
                  lang={dateLocale}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
          <p className="text-sm text-gray-400">
            {activeFilters > 0 ? `${activeFilters} ${activeFilters > 1 ? t('client.filters.filtersApplied') : 'filter applied'}` : t('client.filters.noFiltersApplied')}
          </p>
          <div className="flex gap-2">
            <button onClick={resetAll} className="flex items-center gap-1.5 px-4 py-2 bg-transparent text-sm font-medium text-gray-500 hover:text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
              <RotateCcw size={14} /> {t('client.filters.reset')}
            </button>
            <button className="px-5 py-2 bg-teal-600 text-white text-sm font-medium rounded-lg hover:bg-teal-700 transition-colors">
              {t('client.filters.applyFilters')}
            </button>
          </div>
        </div>
      </div>
    </SubpageLayout>
  )
}
