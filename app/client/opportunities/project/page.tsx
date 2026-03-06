'use client'

import React, { useState } from 'react'
import SubpageLayout from '@/components/subpage-layout'
import { FolderKanban, Plus, Calendar, Users, Target, Clock, ChevronRight, MapPin } from 'lucide-react'
import { useLanguage } from '@/lib/language-context'
import { portalTranslations } from '@/lib/portal-translations'

const PROJECTS = [
  { id: 'PRJ-012', name: 'Office Network Refresh - Lagos Campus', country: 'Nigeria', phase: 'Scoping', startDate: '2026-03-01', endDate: '2026-05-30', engineers: 4, progress: 15, budget: '$42,000' },
  { id: 'PRJ-011', name: 'Security Infrastructure Upgrade', country: 'Kenya', phase: 'Execution', startDate: '2026-01-15', endDate: '2026-04-15', engineers: 3, progress: 60, budget: '$28,500' },
  { id: 'PRJ-010', name: 'Data Centre Migration Support', country: 'South Africa', phase: 'Execution', startDate: '2026-01-01', endDate: '2026-03-31', engineers: 6, progress: 78, budget: '$65,000' },
  { id: 'PRJ-009', name: 'Cloud Desktop Rollout - Phase 2', country: 'Ghana', phase: 'Completed', startDate: '2025-10-01', endDate: '2026-01-31', engineers: 2, progress: 100, budget: '$18,200' },
]

const phaseStyles: Record<string, { classes: string; labelKey: string }> = {
  Scoping: { classes: 'bg-blue-100 text-blue-700', labelKey: 'scoping' },
  Execution: { classes: 'bg-amber-100 text-amber-700', labelKey: 'execution' },
  Completed: { classes: 'bg-emerald-100 text-emerald-700', labelKey: 'completed' },
  Cancelled: { classes: 'bg-gray-100 text-gray-500', labelKey: 'cancelled' },
}

export default function ProjectPage() {
  const { language } = useLanguage()
  const [showForm, setShowForm] = useState(false)

  const t = (key: string) => {
    const keys = key.split('.')
    let value: any = portalTranslations[language as keyof typeof portalTranslations]
    for (const k of keys) {
      value = value?.[k as any]
    }
    return value || key
  }

  return (
    <SubpageLayout title={t('submenus.projectBasedRequests')} description={t('submenus.projectBasedDesc')} icon={FolderKanban} parentHref="/client/opportunities" parentLabel={t('submenus.opportunities')}>
      <div className="flex justify-end mb-5">
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 px-4 py-2.5 bg-teal-600 text-white rounded-lg text-sm font-medium hover:bg-teal-700 transition-colors">
          <Plus size={16} />
          {t('client.opportunities.newProjectRequest')}
        </button>
      </div>

      {showForm && (
        <div className="bg-white border border-gray-200 rounded-2xl p-6 mb-6 shadow-sm">
          <h3 className="text-sm font-bold text-gray-900 mb-4">{t('client.opportunities.submitAProjectRequest')}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">{t('client.opportunities.projectName')}</label>
              <input type="text" placeholder={t('client.opportunities.descriptiveProjectTitle')} className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-400" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">{t('client.opportunities.countryRegion')}</label>
              <input type="text" placeholder={t('client.opportunities.regionExample')} className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-400" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">{t('client.opportunities.expectedStartDate')}</label>
              <input type="date" className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-400" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">{t('client.opportunities.estimatedDuration')}</label>
              <select className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-400">
                <option>{t('client.opportunities.durationOptions1Week')}</option>
                <option>{t('client.opportunities.durationOptions1Month')}</option>
                <option>{t('client.opportunities.durationOptions3Month')}</option>
                <option>{t('client.opportunities.durationOptions6Month')}</option>
              </select>
            </div>
          </div>
          <div className="mb-4">
            <label className="block text-xs font-medium text-gray-600 mb-1">{t('client.opportunities.scopeOfWork')}</label>
            <textarea rows={3} placeholder={t('client.opportunities.scopePlaceholder')} className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-400 resize-none" />
          </div>
          <div className="flex justify-end gap-3">
            <button onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 transition-colors">{t('common.cancel')}</button>
            <button className="px-5 py-2 bg-teal-600 text-white text-sm font-medium rounded-lg hover:bg-teal-700 transition-colors">{t('client.opportunities.submitRequest')}</button>
          </div>
        </div>
      )}

      {/* Projects List */}
      <div className="space-y-3">
        {PROJECTS.map((proj) => {
          const phase = phaseStyles[proj.phase]
          return (
            <div key={proj.id} className="bg-white border border-gray-200 rounded-xl p-5 hover:border-teal-200 hover:shadow-sm transition-all cursor-pointer group">
              <div className="flex items-start justify-between gap-4 mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-mono font-bold text-teal-700">{proj.id}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${phase.classes}`}>{t(`submenus.${phase.labelKey}`) || proj.phase}</span>
                  </div>
                  <h4 className="text-sm font-semibold text-gray-900 group-hover:text-teal-700 transition-colors">{proj.name}</h4>
                </div>
                <ChevronRight size={16} className="text-gray-300 group-hover:text-teal-500 group-hover:translate-x-0.5 transition-all mt-1" />
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500 mb-3">
                <span className="flex items-center gap-1"><MapPin size={12} className="text-gray-400" />{proj.country}</span>
                <span className="flex items-center gap-1"><Calendar size={12} className="text-gray-400" />{proj.startDate} - {proj.endDate}</span>
                <span className="flex items-center gap-1"><Users size={12} className="text-gray-400" />{proj.engineers} {t('client.opportunities.engineersAllocated')}</span>
                <span className="flex items-center gap-1"><Target size={12} className="text-gray-400" />{proj.budget}</span>
              </div>
              {/* Progress Bar */}
              <div className="flex items-center gap-3">
                <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-teal-500 rounded-full transition-all duration-500" style={{ width: `${proj.progress}%` }} />
                </div>
                <span className="text-xs font-semibold text-gray-600">{proj.progress}%</span>
              </div>
            </div>
          )
        })}
      </div>
    </SubpageLayout>
  )
}
