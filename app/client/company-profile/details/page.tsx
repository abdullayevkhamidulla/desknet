'use client'

import React, { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useLanguage } from '@/lib/language-context'
import {
  FiHome, FiEdit, FiSave, FiX, FiChevronRight, FiLoader,
  FiPhone, FiMail, FiGlobe, FiUsers, FiMapPin, FiAlertCircle, FiCheck, FiBriefcase,
} from 'react-icons/fi'

const INDUSTRIES = [
  'Technology', 'Finance & Banking', 'Healthcare', 'Manufacturing',
  'Retail & E-commerce', 'Telecommunications', 'Energy & Utilities',
  'Government', 'Education', 'Consulting', 'Media & Entertainment',
  'Real Estate', 'Transportation & Logistics', 'Other',
]
const SIZES = ['1-10', '11-50', '51-200', '201-500', '501-1000', '1000+']

export default function CompanyDetailsPage() {
  const { t } = useLanguage()
  const [loading, setLoading] = useState(true)
  const [company, setCompany] = useState<any>(null)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)
  const [form, setForm] = useState<any>({})
  const router = useRouter()

  const fetchCompany = useCallback(async (clientId: string) => {
    try {
      const res = await fetch(`/api/client/profile?clientId=${clientId}`)
      const data = await res.json()
      if (data.success) { setCompany(data.company); setForm(data.company) }
    } catch { /* ignore */ }
  }, [])

  useEffect(() => {
    const userData = localStorage.getItem('currentUser')
    if (!userData) { router.push('/login'); return }
    const user = JSON.parse(userData)
    if (user.role !== 'client') { router.push('/login'); return }
    
    fetchCompany(user.id).finally(() => setLoading(false))
  }, [router, fetchCompany])

  // Initialize form with user data if company is null
  useEffect(() => {
    if (!loading && !company) {
      const userData = localStorage.getItem('currentUser')
      if (userData) {
        const user = JSON.parse(userData)
        console.log('[v0] Initializing form with user data')
        setForm({
          company_name: user.companyName || '',
          contact_first_name: user.firstName || '',
          contact_last_name: user.lastName || '',
          company_email: user.email || '',
          company_size: user.companySize || '',
          country: user.country || '',
          industry: user.industry || '',
          website: user.website || '',
        })
      }
    }
  }, [loading, company])

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/client/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientId: company.id, ...form }),
      })
      const data = await res.json()
      if (data.success) { setCompany(data.company); setEditing(false); setSuccess(true); setTimeout(() => setSuccess(false), 3000) }
    } catch { /* ignore */ } finally { setSaving(false) }
  }

  if (loading) return <div className="min-h-screen bg-gray-50 flex items-center justify-center"><div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" /></div>

  if (!company) return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-6 py-8">
        <nav className="flex items-center gap-1.5 text-sm text-gray-400 mb-6">
          <Link href="/client/company-profile" className="hover:text-teal-600 transition-colors font-medium">{t('nav.companyProfile')}</Link>
          <FiChevronRight size={14} />
          <span className="text-gray-700 font-medium">{t('client.companyProfile.details')}</span>
        </nav>
        <div className="flex items-center gap-2 p-4 bg-amber-50 border border-amber-200 rounded-lg text-amber-700">
          <FiAlertCircle size={20} />
          <p className="text-sm font-medium">{t('common.errorLoadingData')}</p>
        </div>
      </div>
    </div>
  )

  const fields = [
    { key: 'company_name', label: t('client.companyLegalName'), icon: FiBriefcase, type: 'text' },
    { key: 'company_email', label: t('client.companyEmail'), icon: FiMail, type: 'email' },
    { key: 'phone', label: t('client.phoneNumber'), icon: FiPhone, type: 'tel' },
    { key: 'website', label: t('client.website'), icon: FiGlobe, type: 'url' },
    { key: 'country', label: t('client.headquartersCountry'), icon: FiMapPin, type: 'text' },
    { key: 'industry', label: t('client.industryLabel'), icon: FiBriefcase, type: 'select', options: INDUSTRIES },
    { key: 'company_size', label: t('client.companySizeLabel'), icon: FiUsers, type: 'select', options: SIZES },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-6 py-8">
        <nav className="flex items-center gap-1.5 text-sm text-gray-400 mb-6">
          <Link href="/client/company-profile" className="hover:text-teal-600 transition-colors font-medium">{t('nav.companyProfile')}</Link>
          <FiChevronRight size={14} />
          <span className="text-gray-700 font-medium">{t('client.companyProfile.details')}</span>
        </nav>

        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-teal-50 flex items-center justify-center">
              <FiBriefcase size={20} className="text-teal-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{t('client.companyProfile.details')}</h1>
              <p className="text-sm text-gray-500">{t('client.submenus.companyDetails')}</p>
            </div>
          </div>
          {!editing ? (
            <button onClick={() => setEditing(true)} className="flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-lg text-sm font-medium hover:bg-teal-700 transition-colors">
              <FiEdit size={14} /> {t('client.editInformation')}
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button onClick={() => { setEditing(false); setForm(company) }} className="flex items-center gap-1.5 px-3 py-2 bg-gray-100 text-gray-600 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors">
                <FiX size={14} /> {t('common.cancel')}
              </button>
              <button onClick={handleSave} disabled={saving} className="flex items-center gap-1.5 px-4 py-2 bg-teal-600 text-white rounded-lg text-sm font-medium hover:bg-teal-700 transition-colors disabled:opacity-50">
                {saving ? <FiLoader size={14} className="animate-spin" /> : <FiSave size={14} />} {t('client.saveChanges')}
              </button>
            </div>
          )}
        </div>

        {success && (
          <div className="mb-6 flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-sm text-emerald-700">
            <FiCheck size={16} /> {t('common.savedSuccessfully')}
          </div>
        )}

        <div className="bg-white border border-gray-200 rounded-xl divide-y divide-gray-100">
          {fields.map((field) => {
            const Icon = field.icon
            return (
              <div key={field.key} className="flex items-center gap-4 px-6 py-5">
                <div className="w-9 h-9 rounded-lg bg-gray-50 flex items-center justify-center flex-shrink-0">
                  <Icon size={16} className="text-gray-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">{field.label}</label>
                  {editing ? (
                    field.type === 'select' ? (
                      <select value={form[field.key] || ''} onChange={(e) => setForm({ ...form, [field.key]: e.target.value })} className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-900 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent">
                        <option value="">{t('common.select')}</option>
                        {field.options?.map((o) => <option key={o} value={o}>{o}</option>)}
                      </select>
                    ) : (
                      <input type={field.type} value={form[field.key] || ''} onChange={(e) => setForm({ ...form, [field.key]: e.target.value })} className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-900 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent" />
                    )
                  ) : (
                    <p className="text-sm font-medium text-gray-900 mt-0.5">{company?.[field.key] || <span className="text-gray-300 italic">{t('common.notSet')}</span>}</p>
                  )}
                </div>
              </div>
            )
          })}

          {/* Description */}
          <div className="px-6 py-5">
            <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">{t('common.description')}</label>
            {editing ? (
              <textarea value={form.company_description || ''} onChange={(e) => setForm({ ...form, company_description: e.target.value })} rows={4} className="mt-2 w-full px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-900 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent resize-none" placeholder={t('common.enterDescription')} />
            ) : (
              <p className="text-sm text-gray-700 mt-1 leading-relaxed">{company?.company_description || <span className="text-gray-300 italic">{t('common.notProvided')}</span>}</p>
            )}
          </div>
        </div>

        {/* Primary Contact */}
        <div className="mt-6 bg-white border border-gray-200 rounded-xl p-6">
          <h3 className="text-sm font-bold text-gray-900 mb-4">{t('client.primaryContact')}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <span className="text-xs text-gray-400 font-medium">{t('common.name')}</span>
              <p className="text-sm font-medium text-gray-900 mt-0.5">
                {company?.contact_first_name} {company?.contact_last_name}
              </p>
            </div>
            <div>
              <span className="text-xs text-gray-400 font-medium">{t('common.email')}</span>
              <p className="text-sm font-medium text-gray-900 mt-0.5">{company?.email || company?.company_email || 'N/A'}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
