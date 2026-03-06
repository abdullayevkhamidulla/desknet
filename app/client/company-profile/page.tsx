'use client'

import React, { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useLanguage } from '@/lib/language-context'
import {
  Building2, CreditCard, Globe, Factory, ShieldCheck, FileSignature,
  ArrowRight, Pencil, Save, X, Check, AlertCircle, Loader2,
  Phone, Mail, ExternalLink, MapPin, Calendar, Users,
  Lock, Crown, BarChart3, Clock,
} from 'lucide-react'

/* ── types ── */
interface ClientUser {
  id: string; email: string; firstName: string; lastName: string; companyName: string; role: 'client'
}

interface CompanyData {
  id: string
  company_name: string; company_email: string; email: string; website: string; phone: string
  industry: string; company_size: string; company_description: string; country: string; logo_file: string
  billing_address: string; billing_city: string; billing_state: string
  billing_postal_code: string; billing_country: string
  tax_id: string; vat_number: string; payment_terms: string; preferred_currency: string
  operating_countries: string; account_status: string
  terms_accepted: boolean; terms_accepted_at: string; terms_version: string
  nda_signed: boolean; nda_signed_at: string; sla_tier: string
  contact_first_name: string; contact_last_name: string
  created_at: string; updated_at: string
}

const SECTIONS = (t: any) => [
  { href: '/client/company-profile/details', icon: Building2, label: t('client.companyProfile.details'), description: t('submenus.companyDetails'), color: 'teal' },
  { href: '/client/company-profile/billing-info', icon: CreditCard, label: t('client.companyProfile.billingInfo'), description: t('submenus.billingInformation'), color: 'blue' },
  { href: '/client/company-profile/countries', icon: Globe, label: t('client.companyProfile.countries'), description: t('submenus.operatingCountries'), color: 'indigo' },
  { href: '/client/company-profile/industry', icon: Factory, label: t('client.companyProfile.industry'), description: t('submenus.industry'), color: 'emerald' },
  { href: '/client/company-profile/account-status', icon: ShieldCheck, label: t('client.companyProfile.accountStatus'), description: t('submenus.accountStatus'), color: 'amber' },
  { href: '/client/company-profile/terms', icon: FileSignature, label: t('client.companyProfile.terms'), description: t('submenus.termsAcknowledgments'), color: 'rose' },
]

const colorMap: Record<string, { bg: string; icon: string; border: string }> = {
  teal:    { bg: 'bg-teal-50',    icon: 'text-teal-600',    border: 'hover:border-teal-300' },
  blue:    { bg: 'bg-blue-50',    icon: 'text-blue-600',    border: 'hover:border-blue-300' },
  indigo:  { bg: 'bg-indigo-50',  icon: 'text-indigo-600',  border: 'hover:border-indigo-300' },
  emerald: { bg: 'bg-emerald-50', icon: 'text-emerald-600', border: 'hover:border-emerald-300' },
  amber:   { bg: 'bg-amber-50',   icon: 'text-amber-600',   border: 'hover:border-amber-300' },
  rose:    { bg: 'bg-rose-50',    icon: 'text-rose-600',    border: 'hover:border-rose-300' },
}

const getStatusConfig = (t: any): Record<string, { label: string; dot: string; bg: string; text: string }> => ({
  active:    { label: t('client.activeStatus'),    dot: 'bg-emerald-500', bg: 'bg-emerald-50', text: 'text-emerald-700' },
  pending:   { label: t('client.pendingStatus'),   dot: 'bg-amber-500',   bg: 'bg-amber-50',   text: 'text-amber-700' },
  suspended: { label: t('client.suspendedStatus'), dot: 'bg-red-500',     bg: 'bg-red-50',     text: 'text-red-700' },
  inactive:  { label: t('client.inactiveStatus'),  dot: 'bg-gray-400',    bg: 'bg-gray-100',   text: 'text-gray-600' },
})

export default function CompanyProfilePage() {
  const { t } = useLanguage()
  const [client, setClient] = useState<ClientUser | null>(null)
  const [company, setCompany] = useState<CompanyData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const router = useRouter()

  const fetchCompany = useCallback(async (clientId: string) => {
    try {
      console.log('[v0] Fetching company profile for clientId:', clientId)
      const res = await fetch(`/api/client/profile?clientId=${clientId}`)
      const data = await res.json()
      console.log('[v0] Company profile response:', data)
      if (data.success) {
        console.log('[v0] Company data:', data.company ? 'found' : 'null')
        setCompany(data.company)
      } else {
        setError(data.error || t('common.failedToLoad'))
      }
    } catch (err) {
      console.error('[v0] Error fetching company:', err)
      setError(t('common.failedToLoad'))
    }
  }, [t])

  useEffect(() => {
    const userData = localStorage.getItem('currentUser')
    console.log('[v0] Company profile - userData from localStorage:', userData ? 'found' : 'not found')
    if (!userData) { router.push('/login'); return }
    const user = JSON.parse(userData)
    console.log('[v0] Company profile - user role:', user.role, 'user id:', user.id)
    if (user.role !== 'client') { router.push('/login'); return }
    setClient(user)
    fetchCompany(user.id).finally(() => setLoading(false))
  }, [router, fetchCompany])

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-500">{t('common.loading')}</p>
        </div>
      </div>
    )
  }

  if (!client) {
    console.log('[v0] No client found, redirecting to login')
    return null
  }

  // Show setup message if user is guest or no company data
  if (client.id === 'guest-client') {
    console.log('[v0] Guest account detected')
    return (
      <div className="min-h-screen bg-white">
        <div className="max-w-5xl mx-auto px-6 py-8">
          <div className="mb-8">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gray-600 flex items-center justify-center flex-shrink-0">
                <Building2 size={26} className="text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <h1 className="text-2xl font-bold text-gray-900">
                  {t('client.companyProfileTitle')}
                </h1>
                <p className="text-sm text-gray-500 mt-1">
                  {t('client.manageCompanyInfo')}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white border border-amber-200 rounded-xl p-6 text-center">
            <AlertCircle size={32} className="mx-auto mb-3 text-amber-600" />
            <h2 className="text-lg font-semibold text-gray-900 mb-2">{t('client.guestUserTitle')}</h2>
            <p className="text-gray-600 mb-4">
              {t('client.guestUserDescription')}
            </p>
            <button
              onClick={() => router.push('/login')}
              className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors"
            >
              {t('common.login')}
            </button>
          </div>
        </div>
      </div>
    )
  }

  // If no company data exists, offer to set it up
  if (!company) {
    console.log('[v0] No company data found, showing setup prompt')
    return (
      <div className="min-h-screen bg-white">
        <div className="max-w-5xl mx-auto px-6 py-8">
          <div className="mb-8">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-teal-600 flex items-center justify-center flex-shrink-0">
                <Building2 size={26} className="text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <h1 className="text-2xl font-bold text-gray-900">
                  {t('client.companyProfileTitle')}
                </h1>
                <p className="text-sm text-gray-500 mt-1">
                  {t('client.manageCompanyInfo')}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white border border-blue-200 rounded-xl p-6 text-center">
            <AlertCircle size={32} className="mx-auto mb-3 text-blue-600" />
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Welcome, {client.firstName || client.companyName}!</h2>
            <p className="text-gray-600 mb-4">
              Let's complete your company profile. Start by adding your company details.
            </p>
            <Link
              href="/client/company-profile/details"
              className="inline-block px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors"
            >
              Set Up Company Profile
            </Link>
          </div>
        </div>
      </div>
    )
  }
  const statusConfig = getStatusConfig(t)
  const status = statusConfig[company?.account_status || 'active']

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-5xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-teal-600 flex items-center justify-center flex-shrink-0">
              <Building2 size={26} className="text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl font-bold text-gray-900">
                  {company?.company_name || client.companyName || t('client.companyProfileTitle')}
                </h1>
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${status.bg} ${status.text}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
                  {status.label}
                </span>
              </div>
              <p className="text-sm text-gray-500 mt-1">
                {t('client.manageCompanyInfo')}
              </p>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-6 flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
            <AlertCircle size={16} /> {error}
          </div>
        )}

        {/* Quick Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
          {[
            { label: t('client.industry'), value: company?.industry || t('client.notSet'), icon: Factory },
            { label: t('client.size'), value: company?.company_size ? `${company.company_size} ${t('client.employees')}` : t('client.notSet'), icon: Users },
            { label: t('client.hqCountry'), value: company?.country || t('client.notSet'), icon: MapPin },
            { label: t('client.memberSince'), value: company?.created_at ? new Date(company.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short' }) : 'N/A', icon: Calendar },
          ].map((stat) => {
            const Icon = stat.icon
            return (
              <div key={stat.label} className="bg-white border border-gray-200 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-1">
                  <Icon size={14} className="text-gray-400" />
                  <span className="text-xs text-gray-400 font-medium">{stat.label}</span>
                </div>
                <p className="text-sm font-semibold text-gray-900 truncate">{stat.value}</p>
              </div>
            )
          })}
        </div>

        {/* Completion bar */}
        {company && (
          <div className="bg-white border border-gray-200 rounded-xl p-5 mb-8">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-semibold text-gray-700">{t('client.profileCompleteness')}</span>
              <span className="text-sm font-bold text-teal-600">
                {(() => {
                  let count = 0
                  if (company.company_name) count++
                  if (company.industry) count++
                  if (company.billing_address) count++
                  if (company.tax_id || company.vat_number) count++
                  if (company.operating_countries) count++
                  if (company.terms_accepted) count++
                  return `${Math.round((count / 6) * 100)}%`
                })()}
              </span>
            </div>
            <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-teal-500 rounded-full transition-all duration-700"
                style={{
                  width: `${(() => {
                    let count = 0
                    if (company.company_name) count++
                    if (company.industry) count++
                    if (company.billing_address) count++
                    if (company.tax_id || company.vat_number) count++
                    if (company.operating_countries) count++
                    if (company.terms_accepted) count++
                    return Math.round((count / 6) * 100)
                  })()}%`,
                }}
              />
            </div>
            <div className="flex items-center gap-4 mt-3 text-xs text-gray-400 flex-wrap">
              {[
                { done: !!company.company_name, label: t('client.companyDetailsLabel') },
                { done: !!company.billing_address, label: t('client.billingInfoLabel') },
                { done: !!company.operating_countries, label: t('client.countriesLabel') },
                { done: !!company.industry, label: t('client.industryLabel') },
                { done: !!(company.tax_id || company.vat_number), label: t('client.taxIDsLabel') },
                { done: company.terms_accepted, label: t('client.termsAcceptedLabel') },
              ].map((item) => (
                <span key={item.label} className="flex items-center gap-1">
                  {item.done
                    ? <Check size={12} className="text-teal-500" />
                    : <Clock size={12} className="text-gray-300" />}
                  <span className={item.done ? 'text-gray-600' : ''}>{item.label}</span>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Section Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {SECTIONS(t).map((section) => {
            const Icon = section.icon
            const colors = colorMap[section.color]
            const needsAttention =
              (section.label === t('client.companyProfile.billingInfo') && !company?.billing_address) ||
              (section.label === t('client.companyProfile.terms') && !company?.terms_accepted) ||
              (section.label === t('client.companyProfile.countries') && !company?.operating_countries)
            return (
              <Link
                key={section.href}
                href={section.href}
                className={`group relative flex items-start gap-4 p-5 bg-white border border-gray-200 rounded-xl ${colors.border} hover:shadow-lg transition-all duration-200`}
              >
                {needsAttention && (
                  <span className="absolute top-3 right-3 w-2 h-2 bg-amber-400 rounded-full" />
                )}
                <div className={`w-12 h-12 rounded-xl ${colors.bg} flex items-center justify-center flex-shrink-0`}>
                  <Icon size={22} className={colors.icon} />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-bold text-gray-900 group-hover:text-teal-700 transition-colors">
                    {section.label}
                  </h3>
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed">{section.description}</p>
                </div>
                <ArrowRight size={16} className="text-gray-300 group-hover:text-teal-500 group-hover:translate-x-0.5 mt-1 flex-shrink-0 transition-all" />
              </Link>
            )
          })}
        </div>

        {/* Admin-only notice */}
        <div className="mt-8 flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl">
          <Lock size={18} className="text-amber-600 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-sm font-semibold text-amber-800">{t('clientAdminOnly')}</p>
            <p className="text-xs text-amber-600 mt-0.5">
              {t('companyProfileSettingsAdmin')}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
