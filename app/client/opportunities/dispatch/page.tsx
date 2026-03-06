'use client'

import React, { useState } from 'react'
import SubpageLayout from '@/components/subpage-layout'
import { Truck, Plus, MapPin, Clock, Calendar, AlertCircle, CheckCircle, User } from 'lucide-react'
import { useLanguage } from '@/lib/language-context'
import { portalTranslations } from '@/lib/portal-translations'

const DISPATCH_REQUESTS = [
  { id: 'DSP-0041', title: 'Server rack cabling - Lagos Office', location: 'Lagos, Nigeria', engineer: 'Adebayo K.', date: '2026-02-10', status: 'confirmed', urgency: 'standard', eta: '09:00' },
  { id: 'DSP-0040', title: 'UPS battery replacement - Nairobi DC', location: 'Nairobi, Kenya', engineer: 'Pending', date: '2026-02-11', status: 'pending', urgency: 'urgent', eta: 'TBD' },
  { id: 'DSP-0039', title: 'Wi-Fi AP installation - Cape Town', location: 'Cape Town, South Africa', engineer: 'Sipho M.', date: '2026-02-08', status: 'completed', urgency: 'standard', eta: '14:00' },
  { id: 'DSP-0038', title: 'Switch replacement - Accra HQ', location: 'Accra, Ghana', engineer: 'Kwame A.', date: '2026-02-07', status: 'completed', urgency: 'emergency', eta: '07:30' },
]

const getStatusStyles = (t: any) => ({
  confirmed: { label: t('confirmed'), classes: 'bg-blue-100 text-blue-700' },
  pending: { label: t('pending'), classes: 'bg-amber-100 text-amber-700' },
  completed: { label: t('completed'), classes: 'bg-emerald-100 text-emerald-700' },
  cancelled: { label: t('cancelled'), classes: 'bg-gray-100 text-gray-500' },
})

const urgencyStyles: Record<string, string> = {
  standard: 'bg-gray-100 text-gray-600',
  urgent: 'bg-orange-100 text-orange-700',
  emergency: 'bg-red-100 text-red-700',
}

export default function DispatchPage() {
  const { language } = useLanguage()
  const t = (key: string) => {
    const keys = key.split('.')
    let value: any = portalTranslations[language as keyof typeof portalTranslations]
    for (const k of keys) {
      value = value?.[k as any]
    }
    return value || key
  }

  const [showForm, setShowForm] = useState(false)
  const statusStyles = getStatusStyles(t)

  return (
    <SubpageLayout title={t('submenus.dispatchOnDemand')} description={t('submenus.dispatchOnDemandDesc')} icon={Truck} parentHref="/client/opportunities" parentLabel={t('submenus.opportunities')}>
      {/* New Request Button */}
      <div className="flex justify-end mb-5">
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 px-4 py-2.5 bg-teal-600 text-white rounded-lg text-sm font-medium hover:bg-teal-700 transition-colors">
          <Plus size={16} />
          {t('submenus.newDispatchRequest')}
        </button>
      </div>

      {/* Quick Form */}
      {showForm && (
        <div className="bg-white border border-gray-200 rounded-2xl p-6 mb-6 shadow-sm">
          <h3 className="text-sm font-bold text-gray-900 mb-4">{t('submenus.submitDispatchRequest')}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">{t('submenus.subject')}</label>
              <input type="text" placeholder={t('submenus.briefDescription')} className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-400" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">{t('submenus.location')}</label>
              <input type="text" placeholder={t('submenus.cityCityOrSiteAddress')} className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-400" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">{t('preferredDate')}</label>
              <input type="date" className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-400" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">{t('submenus.urgency')}</label>
              <select className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-400">
                <option>{t('submenus.standard')}</option>
                <option>{t('submenus.urgent24h')}</option>
                <option>{t('submenus.emergency4h')}</option>
              </select>
            </div>
          </div>
          <div className="mb-4">
            <label className="block text-xs font-medium text-gray-600 mb-1">{t('submenus.details')}</label>
            <textarea rows={3} placeholder={t('submenus.workScopePlaceholder')} className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-400 resize-none" />
          </div>
          <div className="flex justify-end gap-3">
            <button onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 transition-colors">{t('common.cancel')}</button>
            <button className="px-5 py-2 bg-teal-600 text-white text-sm font-medium rounded-lg hover:bg-teal-700 transition-colors">{t('submenus.submitRequest')}</button>
          </div>
        </div>
      )}

      {/* Requests List */}
      <div className="space-y-3">
        {DISPATCH_REQUESTS.map((req) => {
          const status = statusStyles[req.status as keyof typeof statusStyles]
          return (
            <div key={req.id} className="bg-white border border-gray-200 rounded-xl p-5 hover:border-teal-200 hover:shadow-sm transition-all">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-sm font-mono font-bold text-teal-700">{req.id}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${status.classes}`}>{status.label}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${urgencyStyles[req.urgency]}`}>{req.urgency}</span>
                  </div>
                  <h4 className="text-sm font-semibold text-gray-900 mb-2">{req.title}</h4>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500">
                    <span className="flex items-center gap-1"><MapPin size={12} className="text-gray-400" />{req.location}</span>
                    <span className="flex items-center gap-1"><Calendar size={12} className="text-gray-400" />{req.date}</span>
                    <span className="flex items-center gap-1"><Clock size={12} className="text-gray-400" />{t('submenus.eta')}: {req.eta}</span>
                    <span className="flex items-center gap-1"><User size={12} className="text-gray-400" />{req.engineer}</span>
                  </div>
                </div>
                <div className="flex-shrink-0">
                  {req.status === 'completed' ? (
                    <CheckCircle size={20} className="text-emerald-500" />
                  ) : req.status === 'pending' ? (
                    <AlertCircle size={20} className="text-amber-500" />
                  ) : (
                    <Clock size={20} className="text-blue-500" />
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </SubpageLayout>
  )
}
