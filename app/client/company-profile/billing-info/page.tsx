'use client'

import React, { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useLanguage } from '@/lib/language-context'
import {
  FiCreditCard, FiEdit, FiSave, FiX, FiChevronRight, FiLoader,
  FiMapPin, FiFileText, FiDollarSign, FiCheck, FiClock,
} from 'react-icons/fi'

const CURRENCIES = ['USD', 'EUR', 'GBP', 'ZAR', 'AED', 'AUD', 'CAD', 'CHF', 'JPY', 'INR', 'SGD']
const PAYMENT_TERMS_OPTIONS = [
  { value: 'net_15', label: 'Net 15 days' },
  { value: 'net_30', label: 'Net 30 days' },
  { value: 'net_45', label: 'Net 45 days' },
  { value: 'net_60', label: 'Net 60 days' },
  { value: 'due_on_receipt', label: 'Due on Receipt' },
]

export default function BillingInfoPage() {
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

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/client/profile', {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientId: company.id, ...form }),
      })
      const data = await res.json()
      if (data.success) { setCompany(data.company); setEditing(false); setSuccess(true); setTimeout(() => setSuccess(false), 3000) }
    } catch { /* ignore */ } finally { setSaving(false) }
  }

  if (loading) return <div className="min-h-screen bg-gray-50 flex items-center justify-center"><div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" /></div>

  const addressFields = [
    { key: 'billing_address', label: t('client.streetAddress'), type: 'text' },
    { key: 'billing_city', label: t('client.cityLabel'), type: 'text' },
    { key: 'billing_state', label: t('client.stateProvince'), type: 'text' },
    { key: 'billing_postal_code', label: t('client.postalCode'), type: 'text' },
    { key: 'billing_country', label: t('client.countryLabel'), type: 'text' },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-6 py-8">
        <nav className="flex items-center gap-1.5 text-sm text-gray-400 mb-6">
          <Link href="/client/company-profile" className="hover:text-teal-600 transition-colors font-medium">{t('nav.companyProfile')}</Link>
          <FiChevronRight size={14} />
          <span className="text-gray-700 font-medium">{t('client.companyProfile.billingInfo')}</span>
        </nav>

        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center"><FiCreditCard size={20} className="text-blue-600" /></div>
            <div><h1 className="text-2xl font-bold text-gray-900">{t('client.companyProfile.billingInfo')}</h1><p className="text-sm text-gray-500">{t('client.manageBillingAddressDesc')}</p></div>
          </div>
          {!editing ? (
            <button onClick={() => setEditing(true)} className="flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-lg text-sm font-medium hover:bg-teal-700 transition-colors"><FiEdit size={14} /> {t('client.editInformation')}</button>
          ) : (
            <div className="flex items-center gap-2">
              <button onClick={() => { setEditing(false); setForm(company) }} className="flex items-center gap-1.5 px-3 py-2 bg-gray-100 text-gray-600 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors"><FiX size={14} /> {t('common.cancel')}</button>
              <button onClick={handleSave} disabled={saving} className="flex items-center gap-1.5 px-4 py-2 bg-teal-600 text-white rounded-lg text-sm font-medium hover:bg-teal-700 transition-colors disabled:opacity-50">{saving ? <FiLoader size={14} className="animate-spin" /> : <FiSave size={14} />} {t('client.saveChanges')}</button>
            </div>
          )}
        </div>

        {success && (
          <div className="mb-6 flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-sm text-emerald-700"><FiCheck size={16} /> {t('common.savedSuccessfully')}</div>
        )}

        {/* Billing Address */}
        <div className="bg-white border border-gray-200 rounded-xl mb-6">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
            <FiMapPin size={16} className="text-gray-400" />
            <h2 className="text-sm font-bold text-gray-900">{t('client.billingAddressLabel')}</h2>
          </div>
          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {addressFields.map((f) => (
              <div key={f.key} className={f.key === 'billing_address' ? 'sm:col-span-2' : ''}>
                <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">{f.label}</label>
                {editing ? (
                  <input type={f.type} value={form[f.key] || ''} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-900 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-teal-500" />
                ) : (
                  <p className="text-sm font-medium text-gray-900 mt-1">{company?.[f.key] || <span className="text-gray-300 italic">{t('common.notSet')}</span>}</p>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Tax Identifiers */}
        <div className="bg-white border border-gray-200 rounded-xl mb-6">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
            <FiFileText size={16} className="text-gray-400" />
            <h2 className="text-sm font-bold text-gray-900">{t('common.taxIdentifiers')}</h2>
          </div>
          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[{ key: 'tax_id', label: t('client.taxIdentifier') }, { key: 'vat_number', label: t('client.vatNumber') }].map((f) => (
              <div key={f.key}>
                <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">{f.label}</label>
                {editing ? (
                  <input type="text" value={form[f.key] || ''} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-900 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-teal-500" />
                ) : (
                  <p className="text-sm font-medium text-gray-900 mt-1">{company?.[f.key] || <span className="text-gray-300 italic">{t('common.notSet')}</span>}</p>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Payment Preferences */}
        <div className="bg-white border border-gray-200 rounded-xl">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-2">
            <FiDollarSign size={16} className="text-gray-400" />
            <h2 className="text-sm font-bold text-gray-900">{t('common.paymentPreferences')}</h2>
          </div>
          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">{t('client.paymentTerms')}</label>
              {editing ? (
                <select value={form.payment_terms || 'net_30'} onChange={(e) => setForm({ ...form, payment_terms: e.target.value })} className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-900 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-teal-500">
                  {PAYMENT_TERMS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              ) : (
                <p className="text-sm font-medium text-gray-900 mt-1 flex items-center gap-2">
                  <FiClock size={14} className="text-gray-400" />
                  {PAYMENT_TERMS_OPTIONS.find((o) => o.value === company?.payment_terms)?.label || 'Net 30 days'}
                </p>
              )}
            </div>
            <div>
              <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">{t('client.preferredCurrency')}</label>
              {editing ? (
                <select value={form.preferred_currency || 'USD'} onChange={(e) => setForm({ ...form, preferred_currency: e.target.value })} className="mt-1 w-full px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-900 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-teal-500">
                  {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              ) : (
                <p className="text-sm font-medium text-gray-900 mt-1 flex items-center gap-2">
                  <FiDollarSign size={14} className="text-gray-400" />
                  {company?.preferred_currency || 'USD'}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
