'use client'

import React, { useState } from 'react'
import SubpageLayout from '@/components/subpage-layout'
import { FileSignature, Plus, Calendar, Shield, RefreshCw, CheckCircle, Clock, AlertTriangle } from 'lucide-react'
import { useLanguage } from '@/lib/language-context'
import { portalTranslations } from '@/lib/portal-translations'

const CONTRACTS = [
  { id: 'CTR-0023', name: '12-Month IT Support - West Africa', region: 'West Africa', type: 'Retainer', start: '2026-01-01', end: '2026-12-31', status: 'active', value: '$96,000/yr', renewal: 'Auto', engineersAllocated: 5 },
  { id: 'CTR-0022', name: 'Break-Fix Coverage - South Africa', region: 'South Africa', type: 'SLA-Based', start: '2025-07-01', end: '2026-06-30', status: 'active', value: '$48,000/yr', renewal: 'Manual', engineersAllocated: 3 },
  { id: 'CTR-0021', name: 'Network Monitoring - East Africa', region: 'East Africa', type: 'Managed', start: '2025-06-01', end: '2026-05-31', status: 'expiring', value: '$72,000/yr', renewal: 'Pending', engineersAllocated: 4 },
  { id: 'CTR-0019', name: 'Ad-Hoc Desktop Support - Ghana', region: 'Ghana', type: 'Pay-Per-Use', start: '2025-01-01', end: '2025-12-31', status: 'expired', value: '$24,000/yr', renewal: 'N/A', engineersAllocated: 2 },
]

const getStatusStyles = (t: any) => ({
  active: { label: t('opportunities.active'), classes: 'bg-emerald-100 text-emerald-700', icon: CheckCircle },
  expiring: { label: t('opportunities.expiringsoon'), classes: 'bg-amber-100 text-amber-700', icon: AlertTriangle },
  expired: { label: t('opportunities.expired'), classes: 'bg-gray-100 text-gray-500', icon: Clock },
})

export default function ContractPage() {
  const { language } = useLanguage()
  const [showForm, setShowForm] = useState(false)

  const t = (key: string) => {
    const keys = key.split('.')
    let value: any = portalTranslations[language as keyof typeof portalTranslations]?.client
    for (const k of keys) {
      value = value?.[k as any]
    }
    return value || key
  }

  const statusStyles = getStatusStyles(t)

  return (
    <SubpageLayout title={t('opportunities.contractBasedEngagements')} description={t('opportunities.contractBasedDesc')} icon={FileSignature} parentHref="/client/opportunities" parentLabel={t('nav.opportunities')}>
      <div className="flex justify-end mb-5">
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 px-4 py-2.5 bg-teal-600 text-white rounded-lg text-sm font-medium hover:bg-teal-700 transition-colors">
          <Plus size={16} />
          {t('opportunities.newContractRequest')}
        </button>
      </div>

      {showForm && (
        <div className="bg-white border border-gray-200 rounded-2xl p-6 mb-6 shadow-sm">
          <h3 className="text-sm font-bold text-gray-900 mb-4">{t('opportunities.requestNewContract')}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">{t('opportunities.contractName')}</label>
              <input type="text" placeholder={t('opportunities.contractNamePlaceholder')} className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-400" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">{t('opportunities.contractType')}</label>
              <select className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-400">
                <option>{t('opportunities.contractTypeRetainer')}</option>
                <option>{t('opportunities.contractTypeSLA')}</option>
                <option>{t('opportunities.contractTypeManaged')}</option>
                <option>{t('opportunities.contractTypePPU')}</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">{t('opportunities.regionCountries')}</label>
              <input type="text" placeholder={t('opportunities.regionCountriesExample')} className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-400" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">{t('opportunities.desiredDuration')}</label>
              <select className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-400">
                <option>{t('opportunities.duration6Months')}</option>
                <option>{t('opportunities.duration12Months')}</option>
                <option>{t('opportunities.duration24Months')}</option>
                <option>{t('opportunities.duration36Months')}</option>
              </select>
            </div>
          </div>
          <div className="mb-4">
            <label className="block text-xs font-medium text-gray-600 mb-1">{t('opportunities.requirements')}</label>
            <textarea rows={3} placeholder={t('opportunities.requirementsPlaceholder')} className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-400 resize-none" />
          </div>
          <div className="flex justify-end gap-3">
            <button onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 transition-colors">{t('common.cancel')}</button>
            <button className="px-5 py-2 bg-teal-600 text-white text-sm font-medium rounded-lg hover:bg-teal-700 transition-colors">{t('submenus.submitRequest')}</button>
          </div>
        </div>
      )}

      {/* Contracts */}
      <div className="space-y-3">
        {CONTRACTS.map((c) => {
          const s = statusStyles[c.status]
          const StatusIcon = s.icon
          return (
            <div key={c.id} className="bg-white border border-gray-200 rounded-xl p-5 hover:border-teal-200 hover:shadow-sm transition-all">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-sm font-mono font-bold text-teal-700">{c.id}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${s.classes}`}>{s.label}</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-600">{c.type}</span>
                  </div>
                  <h4 className="text-sm font-semibold text-gray-900 mb-2">{c.name}</h4>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500">
                    <span className="flex items-center gap-1"><Shield size={12} className="text-gray-400" />{c.region}</span>
                    <span className="flex items-center gap-1"><Calendar size={12} className="text-gray-400" />{c.start} - {c.end}</span>
                    <span className="flex items-center gap-1"><RefreshCw size={12} className="text-gray-400" />Renewal: {c.renewal}</span>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-bold text-gray-900">{c.value}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{c.engineersAllocated} engineers</p>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </SubpageLayout>
  )
}
