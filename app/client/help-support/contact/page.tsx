'use client'

import SubpageLayout from '@/components/subpage-layout'
import {
  Headphones, Mail, Phone, MessageSquare, Clock,
  MapPin, Send, CheckCircle, AlertCircle,
} from 'lucide-react'
import { useState } from 'react'
import { useLanguage } from '@/lib/language-context'

type FormState = {
  subject: string
  message: string
  priority: string
  category: string
}

type SubmitStatus = 'idle' | 'submitting' | 'success' | 'error'

const PRIORITY_LEVELS = [
  { value: 'low', labelKey: 'priorityLow', color: 'text-gray-500' },
  { value: 'medium', labelKey: 'priorityMedium', color: 'text-blue-500' },
  { value: 'high', labelKey: 'priorityHigh', color: 'text-amber-500' },
  { value: 'urgent', labelKey: 'priorityUrgent', color: 'text-red-500' },
]

const CATEGORY_KEYS = [
  'contact.catTickets',
  'contact.catBilling',
  'contact.catAccess',
  'contact.catEngineers',
  'contact.catPortal',
  'contact.catOther',
]

export default function ContactSupportPage() {
  const { t } = useLanguage()

  const [form, setForm] = useState<FormState>({
    subject: '',
    message: '',
    priority: 'medium',
    category: '',
  })
  const [status, setStatus] = useState<SubmitStatus>('idle')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.subject.trim() || !form.message.trim()) return
    setStatus('submitting')
    // Simulate submission
    await new Promise(r => setTimeout(r, 1200))
    setStatus('success')
  }

  const resetForm = () => {
    setForm({ subject: '', message: '', priority: 'medium', category: '' })
    setStatus('idle')
  }

  return (
    <SubpageLayout
      title={t('supportContactDetails')}
      description={t('supportContactDetailsDesc')}
      icon={Headphones}
      parentHref="/client/help-support"
      parentLabel={t('helpSupport')}
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left: Contact Form */}
        <div className="lg:col-span-2 space-y-5">

          {/* Success state */}
          {status === 'success' ? (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-8 text-center">
              <div className="w-14 h-14 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle size={28} className="text-emerald-600" />
              </div>
              <h3 className="text-base font-bold text-emerald-800 mb-2">{t('contact.successTitle')}</h3>
              <p className="text-sm text-emerald-700 leading-relaxed mb-5">{t('contact.successDesc')}</p>
              <button
                onClick={resetForm}
                className="px-5 py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-semibold hover:bg-emerald-700 transition-colors"
              >
                {t('contact.sendAnother')}
              </button>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6">
              <h3 className="text-sm font-bold text-gray-900 mb-5">{t('sendMessage')}</h3>
              <form onSubmit={handleSubmit} className="space-y-4">

                {/* Category */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    {t('contact.category')}
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {CATEGORY_KEYS.map((key) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setForm(p => ({ ...p, category: key }))}
                        className={`px-3 py-2 rounded-lg text-xs font-medium border transition-all text-left ${
                          form.category === key
                            ? 'bg-teal-50 border-teal-400 text-teal-700'
                            : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
                        }`}
                      >
                        {t(key)}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Subject */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    {t('subject')} <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.subject}
                    onChange={(e) => setForm(p => ({ ...p, subject: e.target.value }))}
                    placeholder={t('briefSummaryPlaceholder')}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg bg-white text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 transition-colors text-sm"
                  />
                </div>

                {/* Priority */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">{t('priority')}</label>
                  <div className="flex gap-2">
                    {PRIORITY_LEVELS.map(({ value, labelKey, color }) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setForm(p => ({ ...p, priority: value }))}
                        className={`flex-1 px-3 py-2 rounded-lg text-xs font-semibold border transition-all ${
                          form.priority === value
                            ? 'bg-teal-50 border-teal-400 text-teal-700'
                            : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
                        }`}
                      >
                        {t(labelKey)}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Message */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    {t('message')} <span className="text-red-400">*</span>
                  </label>
                  <textarea
                    required
                    value={form.message}
                    onChange={(e) => setForm(p => ({ ...p, message: e.target.value }))}
                    rows={5}
                    placeholder={t('describeIssuePlaceholder')}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg bg-white text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 transition-colors resize-none text-sm"
                  />
                  <p className="text-[10px] text-gray-400 mt-1">{form.message.length} / 1000</p>
                </div>

                <button
                  type="submit"
                  disabled={status === 'submitting' || !form.subject.trim() || !form.message.trim()}
                  className="flex items-center gap-2 px-5 py-2.5 bg-teal-600 text-white rounded-lg text-sm font-semibold hover:bg-teal-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {status === 'submitting' ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      {t('contact.sending')}
                    </>
                  ) : (
                    <>
                      <Send size={15} />
                      {t('sendMessageButton')}
                    </>
                  )}
                </button>
              </form>
            </div>
          )}

          {/* Response time expectations */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <AlertCircle size={16} className="text-blue-500 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs font-semibold text-blue-800">{t('contact.responseTimeNote')}</p>
                <p className="text-xs text-blue-700 mt-0.5 leading-relaxed">{t('contact.responseTimeDesc')}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Contact Details */}
        <div className="space-y-4">

          {/* Contact channels */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
            <h3 className="text-sm font-bold text-gray-900 mb-4">{t('contactDetails')}</h3>
            <div className="space-y-4">
              <a
                href="mailto:support@desknet.com"
                className="flex items-start gap-3 group"
              >
                <div className="w-9 h-9 rounded-lg bg-teal-50 flex items-center justify-center flex-shrink-0 group-hover:bg-teal-100 transition-colors">
                  <Mail size={16} className="text-teal-600" />
                </div>
                <div>
                  <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wide">{t('emailLabel')}</p>
                  <p className="text-sm text-gray-900 font-medium group-hover:text-teal-600 transition-colors">support@desknet.com</p>
                </div>
              </a>

              <a
                href="tel:+442071234567"
                className="flex items-start gap-3 group"
              >
                <div className="w-9 h-9 rounded-lg bg-teal-50 flex items-center justify-center flex-shrink-0 group-hover:bg-teal-100 transition-colors">
                  <Phone size={16} className="text-teal-600" />
                </div>
                <div>
                  <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wide">{t('phoneLabel')}</p>
                  <p className="text-sm text-gray-900 font-medium group-hover:text-teal-600 transition-colors">+44 20 7123 4567</p>
                </div>
              </a>

              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-teal-50 flex items-center justify-center flex-shrink-0">
                  <MessageSquare size={16} className="text-teal-600" />
                </div>
                <div>
                  <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wide">{t('liveChatLabel')}</p>
                  <p className="text-sm text-gray-900 font-medium">{t('availableMonFri')}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Support hours */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
            <h3 className="text-sm font-bold text-gray-900 mb-3">{t('supportHours')}</h3>
            <div className="space-y-2.5">
              <div className="flex items-center gap-2.5">
                <Clock size={14} className="text-teal-500 flex-shrink-0" />
                <span className="text-xs text-gray-600">{t('hoursMonFri')}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock size={14} className="text-gray-300 flex-shrink-0" />
                <span className="text-xs text-gray-600">{t('hoursSat')}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <MapPin size={14} className="text-gray-400 flex-shrink-0" />
                <span className="text-xs text-gray-600">{t('location')}</span>
              </div>
            </div>
          </div>

          {/* SLA quick reference */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
            <h3 className="text-sm font-bold text-gray-900 mb-3">{t('contact.slaReference')}</h3>
            <div className="space-y-2">
              {[
                { label: t('priorityUrgent'), time: t('contact.sla1h'), color: 'bg-red-100 text-red-700' },
                { label: t('priorityHigh'), time: t('contact.sla4h'), color: 'bg-amber-100 text-amber-700' },
                { label: t('priorityMedium'), time: t('contact.sla8h'), color: 'bg-blue-100 text-blue-700' },
                { label: t('priorityLow'), time: t('contact.sla24h'), color: 'bg-gray-100 text-gray-700' },
              ].map(({ label, time, color }) => (
                <div key={label} className="flex items-center justify-between">
                  <span className="text-xs text-gray-600">{label}</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${color}`}>{time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </SubpageLayout>
  )
}
