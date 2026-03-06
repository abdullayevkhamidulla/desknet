'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useTranslation } from '@/hooks/useTranslation'
import {
  Briefcase, ChevronRight, Monitor, Server, Globe, Shield, Code, Wrench,
  Users, Layers, Building2, Zap, MapPin, DollarSign, FileText, AlertTriangle,
} from 'lucide-react'

interface Section {
  href: string
  label: string
  description: string
  icon: React.ComponentType<{ size: number; className?: string }>
  color: string
}

interface ServiceHighlight {
  icon: React.ComponentType<{ size: number; className?: string }>
  label: string
  count: number
}

function getSections(t: any): Section[] {
  return [
    { href: '/client/services-rates/services-catalog', label: t('submenus.servicesCatalog'), description: t('submenus.servicesCatalogDesc'), icon: Monitor, color: 'bg-teal-50 text-teal-600' },
    { href: '/client/services-rates/engagement-models', label: t('submenus.engagementModels'), description: t('submenus.engagementModelsDesc'), icon: Users, color: 'bg-blue-50 text-blue-600' },
    { href: '/client/services-rates/country-coverage', label: t('submenus.countryCoverage'), description: t('submenus.countryCoverageDesc'), icon: Globe, color: 'bg-emerald-50 text-emerald-600' },
    { href: '/client/services-rates/rate-guidelines', label: t('submenus.standardRateGuidelines'), description: t('submenus.standardRateGuidelinesDesc'), icon: DollarSign, color: 'bg-amber-50 text-amber-600' },
    { href: '/client/services-rates/commercial-notes', label: t('submenus.commercialNotes'), description: t('submenus.commercialNotesDesc'), icon: FileText, color: 'bg-rose-50 text-rose-600' },
  ]
}

function getServiceHighlights(t: any): ServiceHighlight[] {
  return [
    { icon: Monitor, label: t('client.stats.desktopEndpoint'), count: 4 },
    { icon: Server, label: t('client.stats.dataCentre'), count: 4 },
    { icon: Globe, label: t('client.stats.networkEngineering'), count: 4 },
    { icon: Shield, label: t('client.stats.cybersecurity'), count: 4 },
    { icon: Code, label: t('client.stats.cloudDevops'), count: 4 },
    { icon: Wrench, label: t('client.stats.projectDelivery'), count: 4 },
  ]
}

export default function ServicesRatesPage() {
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const { t } = useTranslation()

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

  const sections = getSections(t)
  const serviceHighlights = getServiceHighlights(t)

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-lg bg-teal-50 flex items-center justify-center">
              <Briefcase size={20} className="text-teal-600" />
            </div>
            {t('nav.servicesRates')}
          </h1>
          <p className="text-gray-500 mt-2 ml-[52px]">{t('submenus.servicesRatesDesc')}</p>
        </div>

        {/* Quick stats strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
          {[
            { value: '6', label: t('submenus.serviceLines'), icon: Layers },
            { value: '4', label: t('submenus.engagementModels'), icon: Zap },
            { value: '92+', label: t('submenus.countries'), icon: MapPin },
            { value: '4', label: t('submenus.rateTiers'), icon: DollarSign },
          ].map((stat) => (
            <div key={stat.label} className="bg-white border border-gray-200 rounded-xl p-4 text-center hover:border-teal-300 hover:shadow-sm transition-all">
              <stat.icon size={18} className="mx-auto text-teal-600 mb-2" />
              <p className="text-xl font-bold text-gray-900">{stat.value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Section cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          {sections.map((section) => {
            const Icon = section.icon
            return (
              <Link
                key={section.href}
                href={section.href}
                className="group bg-white border border-gray-200 rounded-2xl p-5 shadow-sm hover:border-teal-300 hover:shadow-md transition-all"
              >
                <div className="flex items-start gap-4">
                  <div className={`w-11 h-11 rounded-xl ${section.color} flex items-center justify-center flex-shrink-0`}>
                    <Icon size={20} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-gray-900 group-hover:text-teal-700 transition-colors">{section.label}</h3>
                      <ChevronRight size={14} className="text-gray-300 group-hover:text-teal-500 group-hover:translate-x-0.5 transition-all" />
                    </div>
                    <p className="text-xs text-gray-400 mt-1 leading-relaxed">{section.description}</p>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>

        {/* Services overview grid */}
        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-gray-900">{t('submenus.serviceLinesOverview')}</h3>
              <p className="text-xs text-gray-400 mt-0.5">{t('submenus.serviceLinesOverviewDesc')}</p>
            </div>
            <Link href="/client/services-rates/services-catalog" className="text-xs text-teal-600 font-semibold hover:text-teal-700 transition-colors flex items-center gap-1">
              {t('submenus.viewFullCatalog')} <ChevronRight size={12} />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 divide-x divide-y divide-gray-100">
            {serviceHighlights.map((svc) => {
              const Icon = svc.icon
              return (
                <div key={svc.label} className="p-5 hover:bg-gray-50 transition-colors">
                  <Icon size={22} className="text-teal-600 mb-2" />
                  <p className="text-sm font-semibold text-gray-900">{svc.label}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{svc.count} {t('submenus.keyCapabilities')}</p>
                </div>
              )
            })}
          </div>
        </div>

        {/* Important note */}
        <div className="mt-6 bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle size={18} className="text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-amber-900">{t('submenus.importantNote')}</p>
            <p className="text-xs text-amber-700 mt-1 leading-relaxed">
              {t('submenus.pricingDisclaimer')}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
