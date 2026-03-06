'use client'

import React, { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useLanguage } from '@/lib/language-context'
import {
  TicketPlus, Send, Upload, X, MapPin, User, Phone, Mail, FileText,
  CheckCircle, ChevronLeft, ChevronRight, AlertTriangle, Paperclip, Clock,
  Briefcase, ClipboardList, Shield, Edit3, CalendarClock,
  CalendarDays, FolderKanban, FileSignature, UserCog, ServerCog, HelpCircle,
  Zap, Building2, Navigation, Timer, StickyNote,
  UserPlus, BadgeCheck, Trash2, Plus, CalendarCheck,
} from 'lucide-react'

/* ─── Static Data ─── */
const getRequestTypes = (t: any) => [
  { value: 'dispatch', label: t('client.dispatch'), desc: t('client.dispatchDesc'), icon: Zap },
  { value: 'hourly', label: t('client.hourly'), desc: t('client.hourlyDesc'), icon: Clock },
  { value: 'half-day', label: t('client.halfDay'), desc: t('client.halfDayDesc'), icon: CalendarClock },
  { value: 'full-day', label: t('client.fullDay'), desc: t('client.fullDayDesc'), icon: CalendarDays },
  { value: 'project', label: t('client.project'), desc: t('client.projectDesc'), icon: FolderKanban },
  { value: 'contract', label: t('client.contract'), desc: t('client.contractDesc'), icon: FileSignature },
  { value: 'fte', label: t('client.fte'), desc: t('client.fteDesc'), icon: UserCog },
  { value: 'msp', label: t('client.msp'), desc: t('client.mspDesc'), icon: ServerCog },
  { value: 'other', label: t('client.other'), desc: t('client.otherDesc'), icon: HelpCircle },
]

const getPriorityOptions = (t: any) => [
  { value: 'low', label: t('client.p4Low') },
  { value: 'medium', label: t('client.p3Medium') },
  { value: 'high', label: t('client.p2High') },
  { value: 'critical', label: t('client.p1Critical') },
]

const COUNTRIES = [
  'United Kingdom', 'United States', 'Germany', 'France', 'Netherlands', 'Belgium',
  'South Africa', 'Nigeria', 'Kenya', 'UAE', 'Saudi Arabia',
  'India', 'Singapore', 'Australia', 'Canada', 'Other',
]

const getActivityTypes = (t: any) => [
  'Hourly', 'Half Day', 'Full Day', 'Project', 'FTE', 'Contract', 'MSP', 'Other',
]

const getSLAOptions = (t: any) => [
  { value: 'p1', label: t('client.p1Critical'), desc: t('client.p1Desc'), tag: t('client.p1Tag'), tagColor: 'bg-red-100 text-red-700', borderColor: 'border-red-200 hover:border-red-400', activeBorder: 'border-red-500 bg-red-50/60' },
  { value: 'p2', label: t('client.p2High'), desc: t('client.p2Desc'), tag: t('client.p2Tag'), tagColor: 'bg-amber-100 text-amber-700', borderColor: 'border-amber-200 hover:border-amber-400', activeBorder: 'border-amber-500 bg-amber-50/60' },
  { value: 'p3', label: t('client.p3Medium'), desc: t('client.p3Desc'), tag: t('client.p3Tag'), tagColor: 'bg-blue-100 text-blue-700', borderColor: 'border-blue-200 hover:border-blue-400', activeBorder: 'border-blue-500 bg-blue-50/60' },
  { value: 'p4', label: t('client.p4Low'), desc: t('client.p4Desc'), tag: t('client.p4Tag'), tagColor: 'bg-gray-100 text-gray-600', borderColor: 'border-gray-200 hover:border-gray-400', activeBorder: 'border-gray-400 bg-gray-50/60' },
]

const getSteps = (t: any) => [
  { num: 1, label: t('client.typeOfRequest'), shortLabel: t('client.stepType'), icon: ClipboardList },
  { num: 2, label: t('client.jobInformation'), shortLabel: t('client.stepDetails'), icon: Briefcase },
  { num: 3, label: t('client.siteDetails'), shortLabel: t('client.stepLocation'), icon: MapPin },
  { num: 4, label: t('client.onSiteContactInformation'), shortLabel: t('client.stepContact'), icon: User },
  { num: 5, label: t('client.scopeOfWork'), shortLabel: t('client.stepScope'), icon: FileText },
  { num: 6, label: t('client.slaSelection'), shortLabel: t('client.stepSLA'), icon: Shield },
  { num: 7, label: t('client.reviewYourTicket'), shortLabel: t('client.stepReview'), icon: CheckCircle },
]

/* ─── Shared Input Classes ─── */
const inputClass = 'w-full px-4 py-3 border border-gray-300 rounded-xl bg-white text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-colors'
const selectClass = 'w-full px-4 py-3 border border-gray-300 rounded-xl bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-colors appearance-none'
const labelClass = 'block text-sm font-semibold text-gray-700 mb-1.5'
const hintClass = 'text-xs text-gray-400 mt-1'

/* ─── Contact Type ─── */
interface Contact {
  id: string
  name: string
  role: string
  phone: string
  email: string
  availabilityDate: string
  availabilityTimeFrom: string
  availabilityTimeTo: string
  additionalInstructions: string
  isPrimary: boolean
}

function createContact(isPrimary = false): Contact {
  return {
    id: crypto.randomUUID(),
    name: '',
    role: '',
    phone: '',
    email: '',
    availabilityDate: '',
    availabilityTimeFrom: '',
    availabilityTimeTo: '',
    additionalInstructions: '',
    isPrimary,
  }
}

export default function LogTicketPage() {
  const { t } = useLanguage()
  const [client, setClient] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const [ticketRef, setTicketRef] = useState('')
  const [step, setStep] = useState(1)
  const router = useRouter()

  // Get translated data
  const REQUEST_TYPES = getRequestTypes(t)
  const PRIORITY_OPTIONS = getPriorityOptions(t)
  const ACTIVITY_TYPES = getActivityTypes(t)
  const SLA_OPTIONS = getSLAOptions(t)
  const STEPS = getSteps(t)
  const TOTAL_STEPS = 7

  const [form, setForm] = useState({
    // Step 1
    requestType: '',
    // Step 2
    jobTitle: '',
    clientReference: '',
    priority: 'medium',
    preferredDate: '',
    preferredTime: '',
    estimatedDuration: '',
    internalNotes: '',
    // Step 3
    country: '',
    city: '',
    siteName: '',
    siteAddress: '',
    postalCode: '',
    gpsCoordinates: '',
    accessInstructions: '',
    // Step 5
    description: '',
    activityType: '',
    vendorModel: '',
    referenceTicketNumber: '',
    attachments: [] as { name: string; size: string }[],
    // Step 6
    sla: 'p3',
  })

  // Step 4: contacts array (separate for better management)
  const [contacts, setContacts] = useState<Contact[]>([createContact(true)])

  useEffect(() => {
    const userData = localStorage.getItem('currentUser')
    if (!userData) { router.push('/login'); return }
    const user = JSON.parse(userData)
    if (user.role !== 'client') { router.push('/login'); return }
    setClient(user)
    setLoading(false)
  }, [router])

  const update = useCallback((field: string, value: string) => {
    setForm(p => ({ ...p, [field]: value }))
  }, [])

  /* ─── Contact Helpers ─── */
  const updateContact = (id: string, field: keyof Contact, value: string | boolean) => {
    setContacts(prev => prev.map(c => c.id === id ? { ...c, [field]: value } : c))
  }

  const addContact = () => {
    if (contacts.length >= 5) return
    setContacts(prev => [...prev, createContact()])
  }

  const removeContact = (id: string) => {
    setContacts(prev => {
      const filtered = prev.filter(c => c.id !== id)
      // If we removed the primary, make the first one primary
      if (!filtered.some(c => c.isPrimary) && filtered.length > 0) {
        filtered[0].isPrimary = true
      }
      return filtered
    })
  }

  const setPrimaryContact = (id: string) => {
    setContacts(prev => prev.map(c => ({ ...c, isPrimary: c.id === id })))
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return
    const newAttachments = Array.from(files).map(f => ({
      name: f.name,
      size: `${(f.size / 1024).toFixed(1)} KB`,
    }))
    setForm(p => ({ ...p, attachments: [...p.attachments, ...newAttachments] }))
  }

  const removeAttachment = (index: number) => {
    setForm(p => ({ ...p, attachments: p.attachments.filter((_, i) => i !== index) }))
  }

  const resetForm = () => {
    setForm({
      requestType: '', jobTitle: '', clientReference: '', priority: 'medium',
      preferredDate: '', preferredTime: '', estimatedDuration: '', internalNotes: '',
      country: '', city: '', siteName: '', siteAddress: '', postalCode: '',
      gpsCoordinates: '', accessInstructions: '',
      description: '', activityType: '', vendorModel: '', referenceTicketNumber: '',
      attachments: [],
      sla: 'p3',
    })
    setContacts([createContact(true)])
    setStep(1)
    setSuccess(false)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    const ref = `TKT-${String(Math.floor(Math.random() * 9000) + 1000)}`
    setTimeout(() => {
      setSubmitting(false)
      setTicketRef(ref)
      setSuccess(true)
    }, 1800)
  }

  // Primary contact must have name, role, phone, email, and availability
  const primaryContact = contacts.find(c => c.isPrimary) || contacts[0]
  const step4Valid = primaryContact
    ? primaryContact.name.trim() !== '' &&
      primaryContact.role.trim() !== '' &&
      primaryContact.phone.trim() !== '' &&
      primaryContact.email.trim() !== '' &&
      primaryContact.availabilityDate !== ''
    : false

  const canProceed: Record<number, boolean> = {
    1: form.requestType !== '',
    2: form.jobTitle.trim() !== '' && form.preferredDate !== '',
    3: form.country !== '' && form.city.trim() !== '' && form.siteName.trim() !== '',
    4: step4Valid,
    5: form.description.trim().length >= 10 && form.activityType !== '',
    6: form.sla !== '',
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  /* ─── Success State ─── */
  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-2xl border border-gray-200 shadow-lg p-8 text-center">
          <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-5">
            <CheckCircle size={32} className="text-emerald-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">{t('client.ticketSubmittedSuccessfully')}</h2>
          <p className="text-sm text-gray-500 mb-4 leading-relaxed">
            {t('client.ticketSubmittedMessage')}
          </p>
          <div className="bg-gray-50 rounded-xl p-4 mb-6">
            <p className="text-xs font-semibold text-gray-400 uppercase mb-1">{t('client.referenceNumber')}</p>
            <p className="text-lg font-bold text-teal-700 font-mono">{ticketRef}</p>
          </div>
          <p className="text-xs text-gray-400 mb-6">{t('client.confirmationEmail')}</p>
          <div className="flex gap-3">
            <button
              onClick={resetForm}
              className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
            >
              {t('client.logAnotherTicket')}
            </button>
            <button
              onClick={() => router.push('/client/my-tickets')}
              className="flex-1 px-4 py-2.5 bg-teal-600 text-white rounded-xl text-sm font-semibold hover:bg-teal-700 transition-colors"
            >
              {t('client.viewMyTickets')}
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* ─── Header ─── */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-teal-600 flex items-center justify-center">
              <TicketPlus size={18} className="text-white" />
            </div>
            {t('client.logANewTicket')}
          </h1>
          <p className="text-gray-500 mt-1.5 text-sm">{t('client.completeStepsBelow')}</p>
        </div>

        {/* ─── Stepper ─── */}
        <div className="mb-8 bg-white rounded-2xl border border-gray-200 p-4 sm:p-5 shadow-sm">
          {/* Desktop stepper */}
          <div className="hidden md:flex items-center justify-between">
            {STEPS.map((s, i) => {
              const isActive = s.num === step
              const isDone = s.num < step
              const Icon = s.icon
              return (
                <React.Fragment key={s.num}>
                  <button
                    type="button"
                    onClick={() => { if (isDone) setStep(s.num) }}
                    disabled={!isDone}
                    className={`flex flex-col items-center gap-1.5 ${isDone ? 'cursor-pointer' : 'cursor-default'}`}
                  >
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                      isDone
                        ? 'bg-teal-600 text-white shadow-sm'
                        : isActive
                          ? 'bg-teal-600 text-white shadow-md ring-4 ring-teal-100'
                          : 'bg-gray-100 text-gray-400 border border-gray-200'
                    }`}>
                      {isDone ? <CheckCircle size={16} /> : <Icon size={16} />}
                    </div>
                    <span className={`text-[10px] font-semibold leading-tight text-center ${
                      isActive ? 'text-teal-700' : isDone ? 'text-teal-600' : 'text-gray-400'
                    }`}>
                      {s.shortLabel}
                    </span>
                  </button>
                  {i < STEPS.length - 1 && (
                    <div className="flex-1 mx-1.5 mt-[-18px]">
                      <div className="h-0.5 rounded-full bg-gray-200 relative overflow-hidden">
                        <div
                          className="absolute inset-y-0 left-0 bg-teal-500 rounded-full transition-all duration-500"
                          style={{ width: s.num < step ? '100%' : '0%' }}
                        />
                      </div>
                    </div>
                  )}
                </React.Fragment>
              )
            })}
          </div>
          {/* Mobile stepper */}
          <div className="md:hidden">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-teal-700">{t('client.stepOf')} {step} of {TOTAL_STEPS}</span>
              <span className="text-xs font-semibold text-gray-500">{STEPS[step - 1].label}</span>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-teal-600 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${((step - 1) / (TOTAL_STEPS - 1)) * 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* ─── Form Steps ─── */}
        <form onSubmit={handleSubmit}>

          {/* ═══════ Step 1: Request Type Selection ═══════ */}
          {step === 1 && (
            <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-7 shadow-sm">
              <StepHeader icon={ClipboardList} title={t('client.typeOfRequest')} subtitle={t('client.typeOfRequestDesc')} />
              <div className="space-y-2.5">
                {REQUEST_TYPES.map((type) => {
                  const TypeIcon = type.icon
                  const selected = form.requestType === type.value
                  return (
                    <label
                      key={type.value}
                      className={`group flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 ${
                        selected
                          ? 'border-teal-500 bg-teal-50/60 shadow-sm'
                          : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50/50'
                      }`}
                    >
                      <input type="radio" name="requestType" value={type.value} checked={selected} onChange={(e) => update('requestType', e.target.value)} className="sr-only" />
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${
                        selected ? 'bg-teal-100' : 'bg-gray-100 group-hover:bg-gray-200/60'
                      }`}>
                        <TypeIcon size={20} className={selected ? 'text-teal-600' : 'text-gray-400'} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-semibold ${selected ? 'text-teal-900' : 'text-gray-900'}`}>{type.label}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{type.desc}</p>
                      </div>
                      <div className={`w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-colors ${
                        selected ? 'border-teal-500 bg-teal-500' : 'border-gray-300'
                      }`}>
                        {selected && <div className="w-2 h-2 bg-white rounded-full" />}
                      </div>
                    </label>
                  )
                })}
              </div>
            </div>
          )}

          {/* ═══════ Step 2: Job & Ticket Details ═══════ */}
          {step === 2 && (
            <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-7 shadow-sm">
              <StepHeader icon={Briefcase} title={t('client.jobInformation')} subtitle={t('client.jobInformationDesc')} />
              <div className="space-y-5">
                <div>
                  <label className={labelClass}>{t('client.jobTitle')} *</label>
                  <input
                    type="text"
                    value={form.jobTitle}
                    onChange={(e) => update('jobTitle', e.target.value)}
                    placeholder={t('client.jobTitlePlaceholder')}
                    className={inputClass}
                    required
                  />
                  <p className={hintClass}>{t('client.jobTitleHint')}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>{t('client.clientReference')}</label>
                    <input
                      type="text"
                      value={form.clientReference}
                      onChange={(e) => update('clientReference', e.target.value)}
                      placeholder={t('client.clientReferencePlaceholder')}
                      className={inputClass}
                    />
                    <p className={hintClass}>{t('client.clientReferenceHint')}</p>
                  </div>
                  <div>
                    <label className={labelClass}>{t('client.priority')} *</label>
                    <select value={form.priority} onChange={(e) => update('priority', e.target.value)} className={selectClass} required>
                      {PRIORITY_OPTIONS.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
                    </select>
                    <p className={hintClass}>{t('client.priorityHint')}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>{t('client.preferredDate')} *</label>
                    <input type="date" value={form.preferredDate} onChange={(e) => update('preferredDate', e.target.value)} className={inputClass} required />
                  </div>
                  <div>
                    <label className={labelClass}>{t('client.preferredTimeWindow')}</label>
                    <select value={form.preferredTime} onChange={(e) => update('preferredTime', e.target.value)} className={selectClass}>
                      <option value="">{t('client.noPreference')}</option>
                      <option value="morning">{t('client.morning')}</option>
                      <option value="afternoon">{t('client.afternoon')}</option>
                      <option value="evening">{t('client.evening')}</option>
                      <option value="overnight">{t('client.overnight')}</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className={labelClass}>{t('client.estimatedDuration')}</label>
                  <div className="relative">
                    <Timer size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      value={form.estimatedDuration}
                      onChange={(e) => update('estimatedDuration', e.target.value)}
                      placeholder={t('client.estimatedDurationPlaceholder')}
                      className={`${inputClass} pl-10`}
                    />
                  </div>
                  <p className={hintClass}>{t('client.estimatedDurationHint')}</p>
                </div>

                <div>
                  <label className={labelClass}>
                    <span className="flex items-center gap-1.5">
                      <StickyNote size={14} className="text-gray-400" />
                      {t('client.internalNotesClientOnly')}
                    </span>
                  </label>
                  <textarea
                    value={form.internalNotes}
                    onChange={(e) => update('internalNotes', e.target.value)}
                    placeholder={t('client.internalNotesPlaceholder')}
                    className={`${inputClass} resize-none`}
                    rows={3}
                  />
                  <p className={hintClass}>{t('client.internalNotesHint')}</p>
                </div>
              </div>
            </div>
          )}

          {/* ═══════ Step 3: Location & Site Information ═══════ */}
          {step === 3 && (
            <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-7 shadow-sm">
              <StepHeader icon={MapPin} title={t('client.siteDetails')} subtitle={t('client.siteDetailsDesc')} />
              <div className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>{t('client.country')} *</label>
                    <select value={form.country} onChange={(e) => update('country', e.target.value)} className={selectClass} required>
                      <option value="">{t('client.selectCountry')}</option>
                      {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>{t('client.cityRegion')} *</label>
                    <input type="text" value={form.city} onChange={(e) => update('city', e.target.value)} placeholder={t('client.cityPlaceholder')} className={inputClass} required />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>{t('client.siteName')} *</label>
                  <div className="relative">
                    <Building2 size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      value={form.siteName}
                      onChange={(e) => update('siteName', e.target.value)}
                      placeholder={t('client.siteNamePlaceholder')}
                      className={`${inputClass} pl-10`}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>{t('client.fullSiteAddress')}</label>
                  <textarea
                    value={form.siteAddress}
                    onChange={(e) => update('siteAddress', e.target.value)}
                    placeholder={t('client.fullSiteAddressPlaceholder')}
                    className={`${inputClass} resize-none`}
                    rows={2}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>{t('client.postcodeZip')}</label>
                    <input type="text" value={form.postalCode} onChange={(e) => update('postalCode', e.target.value)} placeholder={t('client.postalCodePlaceholder')} className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>{t('client.gpsCoordinates')}</label>
                    <div className="relative">
                      <Navigation size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        value={form.gpsCoordinates}
                        onChange={(e) => update('gpsCoordinates', e.target.value)}
                        placeholder={t('client.gpsCoordinatesPlaceholder')}
                        className={`${inputClass} pl-10`}
                      />
                    </div>
                    <p className={hintClass}>{t('client.gpsCoordinatesHint')}</p>
                  </div>
                </div>

                <div>
                  <label className={labelClass}>{t('client.accessInstructions')}</label>
                  <textarea
                    value={form.accessInstructions}
                    onChange={(e) => update('accessInstructions', e.target.value)}
                    placeholder={t('client.accessInstructionsPlaceholder')}
                    className={`${inputClass} resize-none`}
                    rows={3}
                  />
                </div>
              </div>
            </div>
          )}

          {/* ═══════ Step 4: On-Site Contact Details ═══════ */}
          {step === 4 && (
            <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-7 shadow-sm">
              <StepHeader icon={User} title={t('client.onSiteContactInformation')} subtitle={t('client.onSiteContactDesc')} />
              <div className="space-y-4">
                {contacts.map((contact, idx) => (
                  <div key={contact.id} className={`rounded-xl border-2 transition-colors ${contact.isPrimary ? 'border-teal-200 bg-teal-50/20' : 'border-gray-200 bg-white'}`}>
                    {/* Contact Header */}
                    <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                      <div className="flex items-center gap-2">
                        {contact.isPrimary ? (
                          <span className="flex items-center gap-1.5 text-xs font-bold text-teal-700 uppercase tracking-wider">
                            <BadgeCheck size={14} className="text-teal-600" />
                            Primary Contact
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setPrimaryContact(contact.id)}
                            className="flex items-center gap-1.5 text-xs font-semibold text-gray-400 hover:text-teal-600 uppercase tracking-wider transition-colors"
                          >
                            <UserPlus size={14} />
                            Contact {idx + 1} - Set as Primary
                          </button>
                        )}
                      </div>
                      {contacts.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeContact(contact.id)}
                          className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          title="Remove contact"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>

                    {/* Contact Fields */}
                    <div className="p-4 space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className={labelClass}>{t('client.contactName')} *</label>
                          <div className="relative">
                            <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                              type="text"
                              value={contact.name}
                              onChange={(e) => updateContact(contact.id, 'name', e.target.value)}
                              placeholder="Full name"
                              className={`${inputClass} pl-10`}
                            />
                          </div>
                        </div>
                        <div>
                          <label className={labelClass}>{t('client.jobTitleRole')} *</label>
                          <input
                            type="text"
                            value={contact.role}
                            onChange={(e) => updateContact(contact.id, 'role', e.target.value)}
                            placeholder="e.g., IT Manager, Store Manager"
                            className={inputClass}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className={labelClass}>{t('client.phoneNumber')} *</label>
                          <div className="relative">
                            <Phone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                              type="tel"
                              value={contact.phone}
                              onChange={(e) => updateContact(contact.id, 'phone', e.target.value)}
                              placeholder="+44 7xxx xxx xxx"
                              className={`${inputClass} pl-10`}
                            />
                          </div>
                          <p className={hintClass}>Include country code; preferred direct line</p>
                        </div>
                        <div>
                          <label className={labelClass}>{t('client.emailAddress')} *</label>
                          <div className="relative">
                            <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                              type="email"
                              value={contact.email}
                              onChange={(e) => updateContact(contact.id, 'email', e.target.value)}
                              placeholder="john.smith@company.com"
                              className={`${inputClass} pl-10`}
                            />
                          </div>
                          <p className={hintClass}>For notifications or approvals</p>
                        </div>
                      </div>

                      {/* Availability Window */}
                      <div>
                        <label className={labelClass}>
                          <span className="flex items-center gap-1.5">
                            <CalendarCheck size={14} className="text-gray-400" />
                            Availability Window *
                          </span>
                        </label>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          <div>
                            <input
                              type="date"
                              value={contact.availabilityDate}
                              onChange={(e) => updateContact(contact.id, 'availabilityDate', e.target.value)}
                              className={inputClass}
                            />
                            <p className={hintClass}>Date available</p>
                          </div>
                          <div>
                            <input
                              type="time"
                              value={contact.availabilityTimeFrom}
                              onChange={(e) => updateContact(contact.id, 'availabilityTimeFrom', e.target.value)}
                              className={inputClass}
                            />
                            <p className={hintClass}>From</p>
                          </div>
                          <div>
                            <input
                              type="time"
                              value={contact.availabilityTimeTo}
                              onChange={(e) => updateContact(contact.id, 'availabilityTimeTo', e.target.value)}
                              className={inputClass}
                            />
                            <p className={hintClass}>To</p>
                          </div>
                        </div>
                        <p className={hintClass}>Specific time range when the engineer can access the site</p>
                      </div>

                      <div>
                        <label className={labelClass}>{t('client.additionalInstructions')}</label>
                        <textarea
                          value={contact.additionalInstructions}
                          onChange={(e) => updateContact(contact.id, 'additionalInstructions', e.target.value)}
                          placeholder="e.g., security clearance, parking instructions, entry badge..."
                          className={`${inputClass} resize-none`}
                          rows={2}
                        />
                      </div>
                    </div>
                  </div>
                ))}

                {/* Add Contact Button */}
                {contacts.length < 5 && (
                  <button
                    type="button"
                    onClick={addContact}
                    className="w-full flex items-center justify-center gap-2 py-3 border-2 border-dashed border-gray-300 rounded-xl text-sm font-semibold text-gray-500 hover:border-teal-400 hover:text-teal-600 hover:bg-teal-50/30 transition-all"
                  >
                    <Plus size={16} />
                    Add Another Contact
                  </button>
                )}

                {/* Validation hint */}
                {!step4Valid && (
                  <div className="flex items-start gap-2.5 p-3.5 bg-amber-50 border border-amber-200 rounded-xl">
                    <AlertTriangle size={14} className="text-amber-600 flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-amber-700 leading-relaxed">
                      The primary contact must have Name, Job Title, Phone, Email, and Availability Date filled in before proceeding.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ═══════ Step 5: Task Description & Attachments ═══════ */}
          {step === 5 && (
            <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-7 shadow-sm">
              <StepHeader icon={FileText} title={t('client.scopeOfWork')} subtitle={t('client.scopeOfWorkDesc')} />
              <div className="space-y-5">
                <div>
                  <label className={labelClass}>{t('client.taskDescription')} *</label>
                  <textarea
                    value={form.description}
                    onChange={(e) => update('description', e.target.value)}
                    placeholder={"Describe the issue or requirement in detail:\n\n- What is the current situation?\n- What outcome is expected?\n- Any special instructions or constraints?\n- Number of devices / endpoints affected?"}
                    className={`${inputClass} resize-none`}
                    rows={7}
                    required
                  />
                  <div className="flex items-center justify-between mt-1.5">
                    <p className={hintClass}>Minimum 10 characters required</p>
                    <p className={`text-xs ${form.description.length >= 10 ? 'text-teal-500' : 'text-gray-400'}`}>
                      {form.description.length} characters
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>{t('client.activityType')} *</label>
                    <select
                      value={form.activityType}
                      onChange={(e) => update('activityType', e.target.value)}
                      className={selectClass}
                      required
                    >
                      <option value="">Select activity type</option>
                      {ACTIVITY_TYPES.map(a => <option key={a} value={a}>{a}</option>)}
                    </select>
                    <p className={hintClass}>How the engineer will be engaged for this task</p>
                  </div>
                  <div>
                    <label className={labelClass}>{t('client.vendorModel')}</label>
                    <input
                      type="text"
                      value={form.vendorModel}
                      onChange={(e) => update('vendorModel', e.target.value)}
                      placeholder="e.g., Cisco Catalyst 9300, Dell R740"
                      className={inputClass}
                    />
                    <p className={hintClass}>Equipment model or vendor if relevant (optional)</p>
                  </div>
                </div>

                <div>
                  <label className={labelClass}>{t('client.referenceTicketNumber')}</label>
                  <input
                    type="text"
                    value={form.referenceTicketNumber}
                    onChange={(e) => update('referenceTicketNumber', e.target.value)}
                    placeholder="e.g., INC-00234, your internal tracking reference"
                    className={inputClass}
                  />
                  <p className={hintClass}>Optional internal client reference for cross-tracking</p>
                </div>

                {/* File Upload */}
                <div>
                  <label className={labelClass}>{t('client.attachDocuments')}</label>
                  <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 hover:border-teal-400 hover:bg-teal-50/30 transition-all cursor-pointer group">
                    <label className="flex flex-col items-center gap-2.5 cursor-pointer">
                      <div className="w-12 h-12 rounded-full bg-gray-100 group-hover:bg-teal-100 flex items-center justify-center transition-colors">
                        <Upload size={20} className="text-gray-400 group-hover:text-teal-600 transition-colors" />
                      </div>
                      <div className="text-center">
                        <span className="text-sm font-medium text-gray-600 block">Click to upload or drag and drop</span>
                        <span className="text-xs text-gray-400 mt-0.5 block">PDF, PNG, JPG, DOCX, XLSX up to 10MB each</span>
                      </div>
                      <input type="file" multiple onChange={handleFileUpload} className="hidden" accept=".pdf,.png,.jpg,.jpeg,.docx,.xlsx,.csv" />
                    </label>
                  </div>
                  {form.attachments.length > 0 && (
                    <div className="mt-3 space-y-2">
                      {form.attachments.map((file, i) => (
                        <div key={i} className="flex items-center justify-between px-3.5 py-2.5 bg-gray-50 rounded-lg border border-gray-100">
                          <div className="flex items-center gap-2.5 text-sm text-gray-700 min-w-0">
                            <Paperclip size={14} className="text-teal-500 flex-shrink-0" />
                            <span className="font-medium truncate">{file.name}</span>
                            <span className="text-gray-400 flex-shrink-0">({file.size})</span>
                          </div>
                          <button type="button" onClick={() => removeAttachment(i)} className="p-1 hover:bg-gray-200 rounded transition-colors ml-2 flex-shrink-0">
                            <X size={14} className="text-gray-400" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ═══════ Step 6: SLA / Priority Selection ═══════ */}
          {step === 6 && (
            <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-7 shadow-sm">
              <StepHeader icon={Shield} title={t('client.slaSelection')} subtitle={t('client.slaSelectionDesc')} />
              <div className="space-y-3">
                {SLA_OPTIONS.map((sla) => (
                  <label
                    key={sla.value}
                    className={`flex items-start gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 ${
                      form.sla === sla.value ? sla.activeBorder + ' shadow-sm' : sla.borderColor
                    }`}
                  >
                    <input type="radio" name="sla" value={sla.value} checked={form.sla === sla.value} onChange={(e) => update('sla', e.target.value)} className="sr-only" />
                    <div className={`w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-colors mt-0.5 ${
                      form.sla === sla.value ? 'border-teal-500 bg-teal-500' : 'border-gray-300'
                    }`}>
                      {form.sla === sla.value && <div className="w-2 h-2 bg-white rounded-full" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-sm font-bold text-gray-900">{sla.label}</p>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${sla.tagColor}`}>{sla.tag}</span>
                      </div>
                      <p className="text-xs text-gray-500 leading-relaxed">{sla.desc}</p>
                    </div>
                  </label>
                ))}
              </div>

              <div className="mt-5 p-3.5 bg-blue-50 border border-blue-200 rounded-xl flex items-start gap-2.5">
                <Shield size={14} className="text-blue-500 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-blue-700 leading-relaxed">
                  SLA tiers determine response and resolution commitments. If you are unsure which level to select, our team will review and advise after submission.
                </p>
              </div>
            </div>
          )}

          {/* ═══════ Step 7: Review & Submit ═══════ */}
          {step === 7 && (
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="p-5 sm:p-7 pb-4">
                <StepHeader icon={CheckCircle} title="Review Your Ticket" subtitle="Please verify all details are correct before submitting. Click 'Edit' on any section to make changes." />
              </div>

              <div className="px-5 sm:px-7 pb-5 sm:pb-7">
                {/* Section 1: Request Type */}
                <ReviewSection title="Request Type" stepNum={1} onEdit={() => setStep(1)}>
                  <ReviewField label="Type" value={REQUEST_TYPES.find(t => t.value === form.requestType)?.label} />
                </ReviewSection>

                {/* Section 2: Job Details */}
                <ReviewSection title="Job & Ticket Details" stepNum={2} onEdit={() => setStep(2)}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2">
                    <ReviewField label="Job Title" value={form.jobTitle} />
                    <ReviewField label="Priority" value={PRIORITY_OPTIONS.find(p => p.value === form.priority)?.label} />
                    {form.clientReference && <ReviewField label="Client Reference" value={form.clientReference} />}
                    <ReviewField label="Preferred Date" value={form.preferredDate} />
                    {form.preferredTime && <ReviewField label="Time Window" value={form.preferredTime === 'morning' ? 'Morning (08:00-12:00)' : form.preferredTime === 'afternoon' ? 'Afternoon (12:00-17:00)' : form.preferredTime === 'evening' ? 'Evening (17:00-21:00)' : 'Overnight (21:00-08:00)'} />}
                    {form.estimatedDuration && <ReviewField label="Estimated Duration" value={form.estimatedDuration} />}
                  </div>
                  {form.internalNotes && (
                    <div className="mt-2 p-3 bg-amber-50 rounded-lg border border-amber-100">
                      <p className="text-[10px] font-bold text-amber-500 uppercase tracking-wider mb-0.5">Internal Notes (Client Only)</p>
                      <p className="text-xs text-gray-700">{form.internalNotes}</p>
                    </div>
                  )}
                </ReviewSection>

                {/* Section 3: Location */}
                <ReviewSection title="Location & Site Information" stepNum={3} onEdit={() => setStep(3)}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2">
                    <ReviewField label="Site Name" value={form.siteName} />
                    <ReviewField label="Location" value={`${form.city}, ${form.country}`} />
                    {form.siteAddress && <ReviewField label="Address" value={form.siteAddress} />}
                    {form.postalCode && <ReviewField label="Postcode" value={form.postalCode} />}
                    {form.gpsCoordinates && <ReviewField label="GPS" value={form.gpsCoordinates} />}
                  </div>
                  {form.accessInstructions && <ReviewField label="Access Instructions" value={form.accessInstructions} />}
                </ReviewSection>

                {/* Section 4: Contacts */}
                <ReviewSection title="On-Site Contact Details" stepNum={4} onEdit={() => setStep(4)}>
                  {contacts.map((contact, idx) => (
                    <div key={contact.id} className={`${idx > 0 ? 'mt-3 pt-3 border-t border-gray-100' : ''}`}>
                      <div className="flex items-center gap-2 mb-2">
                        {contact.isPrimary ? (
                          <span className="text-[10px] font-bold text-teal-600 uppercase tracking-wider flex items-center gap-1">
                            <BadgeCheck size={11} /> Primary Contact
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Contact {idx + 1}</span>
                        )}
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2">
                        <ReviewField label="Name" value={contact.name} />
                        <ReviewField label="Role" value={contact.role} />
                        <ReviewField label="Phone" value={contact.phone} />
                        <ReviewField label="Email" value={contact.email} />
                        {contact.availabilityDate && (
                          <ReviewField
                            label="Availability"
                            value={`${contact.availabilityDate}${contact.availabilityTimeFrom ? ` ${contact.availabilityTimeFrom}` : ''}${contact.availabilityTimeTo ? ` - ${contact.availabilityTimeTo}` : ''}`}
                          />
                        )}
                      </div>
                      {contact.additionalInstructions && <ReviewField label="Instructions" value={contact.additionalInstructions} />}
                    </div>
                  ))}
                </ReviewSection>

                {/* Section 5: Description & Attachments */}
                <ReviewSection title="Task Description & Attachments" stepNum={5} onEdit={() => setStep(5)}>
                  <div className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed mb-2">{form.description}</div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2 mt-2">
                    <ReviewField label="Activity Type" value={form.activityType} />
                    {form.vendorModel && <ReviewField label="Vendor / Model" value={form.vendorModel} />}
                    {form.referenceTicketNumber && <ReviewField label="Reference / Ticket No." value={form.referenceTicketNumber} />}
                  </div>
                  {form.attachments.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {form.attachments.map((file, i) => (
                        <span key={i} className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-gray-100 rounded-lg text-xs text-gray-600 font-medium">
                          <Paperclip size={11} className="text-gray-400" />
                          {file.name}
                        </span>
                      ))}
                    </div>
                  )}
                </ReviewSection>

                {/* Section 6: SLA */}
                <ReviewSection title="SLA / Priority" stepNum={6} onEdit={() => setStep(6)} isLast>
                  <ReviewField label="SLA Tier" value={SLA_OPTIONS.find(s => s.value === form.sla)?.label} />
                  <p className="text-xs text-gray-500 mt-1">{SLA_OPTIONS.find(s => s.value === form.sla)?.desc}</p>
                </ReviewSection>

                {/* Disclaimer */}
                <div className="mt-5 p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3">
                  <AlertTriangle size={16} className="text-amber-600 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-amber-700 leading-relaxed">
                    By submitting this ticket, you confirm that all information provided is accurate.
                    A confirmation email with your reference number will be sent to your registered email address.
                    FixoreIT will review your request and provide a quotation or feedback within the stated SLA timeframe.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ─── Navigation Buttons ─── */}
          <div className="flex items-center justify-between mt-6 pb-8">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep(s => s - 1)}
                className="flex items-center gap-2 px-5 py-2.5 text-gray-600 hover:text-gray-900 font-medium transition-colors rounded-xl hover:bg-gray-100"
              >
                <ChevronLeft size={18} />
                {t('common.back')}
              </button>
            ) : <div />}

            {step < TOTAL_STEPS ? (
              <button
                type="button"
                onClick={() => setStep(s => s + 1)}
                disabled={!canProceed[step]}
                className="flex items-center gap-2 px-7 py-2.5 bg-teal-600 text-white rounded-xl font-semibold hover:bg-teal-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
              >
                {t('common.continue')}
                <ChevronRight size={18} />
              </button>
            ) : (
              <button
                type="submit"
                disabled={submitting}
                className="flex items-center gap-2 px-7 py-3 bg-teal-600 text-white rounded-xl font-semibold hover:bg-teal-700 transition-colors disabled:opacity-50 shadow-sm"
              >
                <Send size={16} />
                {submitting ? t('common.submitting') : t('common.submitTicket')}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}

/* ─── Shared Subcomponents ─── */

function StepHeader({ icon: Icon, title, subtitle }: { icon: React.ElementType; title: string; subtitle: string }) {
  return (
    <div className="mb-6">
      <div className="flex items-center gap-3 mb-1.5">
        <div className="w-8 h-8 rounded-lg bg-teal-50 flex items-center justify-center">
          <Icon size={16} className="text-teal-600" />
        </div>
        <h2 className="text-lg font-bold text-gray-900">{title}</h2>
      </div>
      <p className="text-sm text-gray-500 ml-11 leading-relaxed">{subtitle}</p>
    </div>
  )
}

function ReviewSection({ title, stepNum, onEdit, isLast, children }: {
  title: string
  stepNum: number
  onEdit: () => void
  isLast?: boolean
  children: React.ReactNode
}) {
  return (
    <div className={`py-4 ${!isLast ? 'border-b border-gray-100' : ''}`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="w-5 h-5 rounded-full bg-teal-100 text-teal-700 text-[10px] font-bold flex items-center justify-center">{stepNum}</span>
          <h3 className="text-sm font-bold text-gray-900">{title}</h3>
        </div>
        <button
          type="button"
          onClick={onEdit}
          className="flex items-center gap-1 text-xs font-semibold text-teal-600 hover:text-teal-700 transition-colors"
        >
          <Edit3 size={12} />
          Edit
        </button>
      </div>
      <div className="ml-7">{children}</div>
    </div>
  )
}

function ReviewField({ label, value }: { label: string; value?: string }) {
  return (
    <div className="mb-1">
      <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wide">{label}</p>
      <p className="text-sm font-medium text-gray-800">{value || '-'}</p>
    </div>
  )
}
