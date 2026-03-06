'use client'

import React, { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useLanguage } from '@/lib/language-context'
import {
  FiFile, FiChevronRight, FiCheck, FiClock, FiAlertTriangle,
  FiShield, FiFileText, FiLock, FiCalendar, FiLoader, FiX,
} from 'react-icons/fi'

export default function TermsPage() {
  const { t } = useLanguage()
  const [loading, setLoading] = useState(true)
  const [company, setCompany] = useState<any>(null)
  const [accepting, setAccepting] = useState(false)
  const [showTermsModal, setShowTermsModal] = useState(false)
  const [success, setSuccess] = useState('')
  const router = useRouter()
  const [clientId, setClientId] = useState('')

  const fetchCompany = useCallback(async (id: string) => {
    try {
      const res = await fetch(`/api/client/profile?clientId=${id}`)
      const data = await res.json()
      if (data.success) setCompany(data.company)
    } catch { /* ignore */ }
  }, [])

  useEffect(() => {
    const userData = localStorage.getItem('currentUser')
    if (!userData) { router.push('/login'); return }
    const user = JSON.parse(userData)
    if (user.role !== 'client') { router.push('/login'); return }
    setClientId(user.id)
    fetchCompany(user.id).finally(() => setLoading(false))
  }, [router, fetchCompany])

  const handleAcceptTerms = async () => {
    setAccepting(true)
    try {
      const res = await fetch('/api/client/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientId: company.id,
          terms_accepted: true,
          terms_accepted_at: new Date().toISOString(),
          terms_version: '2.0',
        }),
      })
      const data = await res.json()
      if (data.success) {
        setCompany(data.company)
        setShowTermsModal(false)
        setSuccess(t('client.acceptTermsSuccess'))
        setTimeout(() => setSuccess(''), 3000)
      }
    } catch { /* ignore */ } finally { setAccepting(false) }
  }

  const handleSignNDA = async () => {
    setAccepting(true)
    try {
      const res = await fetch('/api/client/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientId: company.id,
          nda_signed: true,
          nda_signed_at: new Date().toISOString(),
        }),
      })
      const data = await res.json()
      if (data.success) {
        setCompany(data.company)
        setSuccess(t('client.acceptNdaSuccess'))
        setTimeout(() => setSuccess(''), 3000)
      }
    } catch { /* ignore */ } finally { setAccepting(false) }
  }

  if (loading) return <div className="min-h-screen bg-gray-50 flex items-center justify-center"><div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" /></div>

  const agreements = [
    {
      key: 'terms',
      title: t('client.serviceAgreement'),
      description: t('client.serviceAgreementText'),
      icon: FiFileText,
      accepted: company?.terms_accepted,
      acceptedAt: company?.terms_accepted_at,
      version: company?.terms_version || '2.0',
      color: 'teal',
      action: () => setShowTermsModal(true),
      actionLabel: t('common.reviewAccept'),
    },
    {
      key: 'nda',
      title: t('client.ndaDocument'),
      description: t('client.ndaText'),
      icon: FiShield,
      accepted: company?.nda_signed,
      acceptedAt: company?.nda_signed_at,
      version: null,
      color: 'blue',
      action: handleSignNDA,
      actionLabel: t('common.acknowledge'),
    },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-6 py-8">
        <nav className="flex items-center gap-1.5 text-sm text-gray-400 mb-6">
          <Link href="/client/company-profile" className="hover:text-teal-600 transition-colors font-medium">{t('nav.companyProfile')}</Link>
          <FiChevronRight size={14} />
          <span className="text-gray-700 font-medium">{t('client.companyProfile.terms')}</span>
        </nav>

        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-lg bg-rose-50 flex items-center justify-center">
            <FiFileSignature size={20} className="text-rose-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{t('client.termsAcknowledgmentsLabel')}</h1>
            <p className="text-sm text-gray-500">{t('client.acceptTermsAndConditions')}</p>
          </div>
        </div>

        {success && (
          <div className="mb-6 flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-sm text-emerald-700">
            <FiCheck size={16} /> {success}
          </div>
        )}

        {/* Completion Banner */}
        {(!company?.terms_accepted || !company?.nda_signed) && (
          <div className="mb-6 flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl">
            <FiAlertTriangle size={18} className="text-amber-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-semibold text-amber-800">{t('common.actionRequired')}</p>
              <p className="text-xs text-amber-600 mt-0.5">
                {t('common.pleaseReviewAcceptAgreements')}
              </p>
            </div>
          </div>
        )}

        {/* Agreements */}
        <div className="space-y-4">
          {agreements.map((agreement) => {
            const Icon = agreement.icon
            return (
              <div key={agreement.key} className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                <div className="p-6">
                  <div className="flex items-start gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
                      agreement.accepted ? 'bg-emerald-50' : agreement.color === 'teal' ? 'bg-teal-50' : 'bg-blue-50'
                    }`}>
                      <Icon size={22} className={
                        agreement.accepted ? 'text-emerald-600' : agreement.color === 'teal' ? 'text-teal-600' : 'text-blue-600'
                      } />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-1 flex-wrap">
                        <h3 className="text-base font-bold text-gray-900">{agreement.title}</h3>
                        {agreement.accepted ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
                            <FiCheck size={12} /> {t('common.accepted')}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700">
                            <FiClock size={12} /> {t('common.pending')}
                          </span>
                        )}
                        {agreement.version && (
                          <span className="text-[10px] font-medium text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                            v{agreement.version}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-500 leading-relaxed">{agreement.description}</p>

                      {agreement.accepted && agreement.acceptedAt && (
                        <div className="flex items-center gap-2 mt-3 text-xs text-gray-400">
                          <FiCalendar size={12} />
                          <span>{t('common.acceptedOn')} {new Date(agreement.acceptedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                        </div>
                      )}
                    </div>
                    {!agreement.accepted && (
                      <button
                        onClick={agreement.action}
                        disabled={accepting}
                        className="flex-shrink-0 flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-lg text-sm font-medium hover:bg-teal-700 transition-colors disabled:opacity-50"
                      >
                        {accepting ? <FiLoader size={14} className="animate-spin" /> : <FiFileSignature size={14} />}
                        {agreement.actionLabel}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Summary Card */}
        <div className="mt-6 bg-white border border-gray-200 rounded-xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <FiLock size={16} className="text-gray-400" />
            <h2 className="text-sm font-bold text-gray-900">{t('common.complianceSummary')}</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-gray-50 rounded-xl">
              <p className="text-2xl font-bold text-gray-900">
                {[company?.terms_accepted, company?.nda_signed].filter(Boolean).length}/2
              </p>
              <p className="text-xs text-gray-500 mt-1">{t('common.agreementsCompleted')}</p>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-xl">
              <p className={`text-2xl font-bold ${company?.terms_accepted && company?.nda_signed ? 'text-emerald-600' : 'text-amber-600'}`}>
                {company?.terms_accepted && company?.nda_signed ? t('common.compliant') : t('common.incomplete')}
              </p>
              <p className="text-xs text-gray-500 mt-1">{t('common.complianceStatus')}</p>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-xl">
              <p className="text-2xl font-bold text-gray-900">
                {company?.sla_tier ? company.sla_tier.charAt(0).toUpperCase() + company.sla_tier.slice(1) : t('common.standard')}
              </p>
              <p className="text-xs text-gray-500 mt-1">{t('common.slaTier')}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Terms Modal */}
      {showTermsModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[80vh] flex flex-col border border-gray-200">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-teal-50 flex items-center justify-center">
                  <FiFileText size={20} className="text-teal-600" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">{t('client.serviceAgreement')}</h3>
                  <p className="text-xs text-gray-500">{t('common.version')} 2.0</p>
                </div>
              </div>
              <button onClick={() => setShowTermsModal(false)} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
                <FiX size={20} className="text-gray-400" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6">
              <div className="prose prose-sm max-w-none text-gray-600">
                <h4 className="text-gray-900 font-bold">1. Scope of Services</h4>
                <p>FixoreIT agrees to provide IT engineering staffing services including dispatch, project-based, contract-based, FTE, and managed services engagements as requested by the Client through the platform.</p>

                <h4 className="text-gray-900 font-bold">2. Service Level Commitments</h4>
                <p>Response times and support availability are determined by the Client's selected SLA tier. FixoreIT will use commercially reasonable efforts to meet the response time commitments outlined in the applicable tier.</p>

                <h4 className="text-gray-900 font-bold">3. Billing & Payment</h4>
                <p>The Client agrees to pay all invoiced amounts within the agreed payment terms. Late payments may incur interest charges as specified in the billing agreement. All rates are subject to the agreed-upon commercial terms.</p>

                <h4 className="text-gray-900 font-bold">4. Confidentiality</h4>
                <p>Both parties agree to maintain the confidentiality of all proprietary information shared during the engagement. This obligation survives termination of this agreement.</p>

                <h4 className="text-gray-900 font-bold">5. Intellectual Property</h4>
                <p>All work product created by FixoreIT engineers during an engagement shall be owned by the Client upon full payment. Pre-existing IP remains the property of its respective owner.</p>

                <h4 className="text-gray-900 font-bold">6. Termination</h4>
                <p>Either party may terminate this agreement with 30 days written notice. Outstanding obligations including payment for services rendered shall survive termination.</p>

                <h4 className="text-gray-900 font-bold">7. Limitation of Liability</h4>
                <p>Neither party shall be liable for indirect, incidental, or consequential damages. Total liability shall not exceed the fees paid in the 12 months preceding the claim.</p>
              </div>
            </div>
            <div className="p-6 border-t border-gray-200 flex items-center justify-end gap-3">
              <button onClick={() => setShowTermsModal(false)} className="px-4 py-2.5 bg-gray-100 text-gray-600 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors">
                {t('common.cancel')}
              </button>
              <button onClick={handleAcceptTerms} disabled={accepting} className="flex items-center gap-2 px-5 py-2.5 bg-teal-600 text-white rounded-lg text-sm font-medium hover:bg-teal-700 transition-colors disabled:opacity-50">
                {accepting ? <FiLoader size={14} className="animate-spin" /> : <FiCheck size={14} />}
                {t('common.acceptAgreement')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
