'use client'

import React, { useEffect, useState, useCallback, useContext } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Factory, ChevronRight, Pencil, Save, X, Loader2, Check,
  Monitor, Building2, Heart, Cog, ShoppingBag, Radio,
  Zap, Landmark, GraduationCap, BarChart3, Tv, Home, Truck, HelpCircle,
} from 'lucide-react'
import { LanguageContext } from '@/lib/language-context'

const INDUSTRIES = [
  { value: 'Technology', key: 'technology', icon: Monitor, descKey: 'tech_desc' },
  { value: 'Finance & Banking', key: 'finance', icon: Building2, descKey: 'finance_desc' },
  { value: 'Healthcare', key: 'healthcare', icon: Heart, descKey: 'healthcare_desc' },
  { value: 'Manufacturing', key: 'manufacturing', icon: Cog, descKey: 'manufacturing_desc' },
  { value: 'Retail & E-commerce', key: 'retail', icon: ShoppingBag, descKey: 'retail_desc' },
  { value: 'Telecommunications', key: 'telecom', icon: Radio, descKey: 'telecom_desc' },
  { value: 'Energy & Utilities', key: 'energy', icon: Zap, descKey: 'energy_desc' },
  { value: 'Government', key: 'government', icon: Landmark, descKey: 'government_desc' },
  { value: 'Education', key: 'education', icon: GraduationCap, descKey: 'education_desc' },
  { value: 'Consulting', key: 'consulting', icon: BarChart3, descKey: 'consulting_desc' },
  { value: 'Media & Entertainment', key: 'media', icon: Tv, descKey: 'media_desc' },
  { value: 'Real Estate', key: 'realestate', icon: Home, descKey: 'realestate_desc' },
  { value: 'Transportation & Logistics', key: 'transport', icon: Truck, descKey: 'transport_desc' },
  { value: 'Other', key: 'other', icon: HelpCircle, descKey: 'other_desc' },
]

export default function IndustryPage() {
  const [loading, setLoading] = useState(true)
  const [company, setCompany] = useState<any>(null)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)
  const [selectedIndustry, setSelectedIndustry] = useState('')
  const router = useRouter()
  const { language } = useContext(LanguageContext) || { language: 'en' }
  
  const getIndustryTranslations = () => {
    const translations = {
      en: {
        companyProfile: 'Company Profile',
        industry: 'Industry',
        yourIndustry: 'Your industry vertical helps us match the best engineers to your needs',
        edit: 'Edit',
        cancel: 'Cancel',
        save: 'Save',
        currentIndustry: 'CURRENT INDUSTRY',
        noIndustry: 'No industry selected',
        success: 'Industry updated successfully',
        technology: 'Technology',
        tech_desc: 'Software, hardware, cloud services, SaaS, and IT consulting',
        finance: 'Finance & Banking',
        finance_desc: 'Banks, insurance, fintech, investment firms, and payment processors',
        healthcare: 'Healthcare',
        healthcare_desc: 'Hospitals, pharmaceuticals, biotech, and health-tech companies',
        manufacturing: 'Manufacturing',
        manufacturing_desc: 'Industrial manufacturing, automotive, aerospace, and production',
        retail: 'Retail & E-commerce',
        retail_desc: 'Online and offline retail, marketplaces, and consumer goods',
        telecom: 'Telecommunications',
        telecom_desc: 'Mobile operators, ISPs, network infrastructure, and communications',
        energy: 'Energy & Utilities',
        energy_desc: 'Oil & gas, renewables, power generation, water, and utilities',
        government: 'Government',
        government_desc: 'Public sector, defence, civic services, and regulatory bodies',
        education: 'Education',
        education_desc: 'Universities, schools, ed-tech, and training organisations',
        consulting: 'Consulting',
        consulting_desc: 'Management consulting, advisory services, and professional services',
        media: 'Media & Entertainment',
        media_desc: 'Broadcasting, streaming, gaming, publishing, and digital media',
        realestate: 'Real Estate',
        realestate_desc: 'Property management, construction, and real estate technology',
        transport: 'Transportation & Logistics',
        transport_desc: 'Shipping, freight, airlines, fleet management, and supply chain',
        other: 'Other',
        other_desc: 'Industries not listed above',
      },
      ru: {
        companyProfile: 'Профиль компании',
        industry: 'Отрасль',
        yourIndustry: 'Ваша отраслевая вертикаль помогает нам подобрать лучших инженеров в соответствии с вашими потребностями',
        edit: 'Редактировать',
        cancel: 'Отменить',
        save: 'Сохранить',
        currentIndustry: 'ТЕКУЩАЯ ОТРАСЛЬ',
        noIndustry: 'Отрасль не выбрана',
        success: 'Отрасль успешно обновлена',
        technology: 'Технология',
        tech_desc: 'Программное обеспечение, оборудование, облачные услуги, SaaS и ИТ-консалтинг',
        finance: 'Финансы и банковское дело',
        finance_desc: 'Банки, страховка, финтех, инвестиционные фирмы и обработчики платежей',
        healthcare: 'Здравоохранение',
        healthcare_desc: 'Больницы, фармацевтика, биотехнология и компании здравоохранения',
        manufacturing: 'Производство',
        manufacturing_desc: 'Промышленное производство, автомобильная промышленность, аэрокосмос и производство',
        retail: 'Розница и электронная коммерция',
        retail_desc: 'Интернет и офлайн розница, маркетплейсы и товары широкого потребления',
        telecom: 'Телекоммуникации',
        telecom_desc: 'Операторы мобильной связи, интернет-провайдеры, сетевая инфраструктура и коммуникации',
        energy: 'Энергия и коммунальные услуги',
        energy_desc: 'Нефть и газ, возобновляемые источники, производство энергии, вода и коммунальные услуги',
        government: 'Государство',
        government_desc: 'Государственный сектор, оборона, государственные услуги и нормативные органы',
        education: 'Образование',
        education_desc: 'Университеты, школы, образовательные технологии и организации обучения',
        consulting: 'Консультирование',
        consulting_desc: 'Управленческий консалтинг, консультационные услуги и профессиональные услуги',
        media: 'Медиа и развлечения',
        media_desc: 'Трансляция, потоковая передача, игры, издательское дело и цифровые медиа',
        realestate: 'Недвижимость',
        realestate_desc: 'Управление имуществом, строительство и технология недвижимости',
        transport: 'Транспортировка и логистика',
        transport_desc: 'Доставка, грузоперевозки, авиалинии, управление автопарком и цепь поставок',
        other: 'Другой',
        other_desc: 'Отрасли, не указанные выше',
      },
      uz: {
        companyProfile: 'Kompaniya profili',
        industry: 'Sanoat',
        yourIndustry: 'Sizning sanoat vertikalingiz sizning ehtiyojlaringizga mos eng yaxshi muhandislarni topishimizga yordam beradi',
        edit: 'Tahrirlash',
        cancel: 'Bekor qilish',
        save: 'Saqlash',
        currentIndustry: 'JORIY SANOAT',
        noIndustry: 'Sanoat tanlangan emas',
        success: 'Sanoat muvaffaqiyatli yangilandi',
        technology: 'Texnologiya',
        tech_desc: 'Dasturiy taʼminot, qurilmalar, bulutli xizmatlar, SaaS va IT maslahatchi',
        finance: 'Moliya va bank',
        finance_desc: 'Banklar, sugurta, fintech, investitsion firmalar va to\'lov protsessorlari',
        healthcare: 'Sog\'liq',
        healthcare_desc: 'Kasalxonalar, farmatsevtika, biotexnologiya va sog\'liq-texnologiya kompaniyalari',
        manufacturing: 'Ishlab chiqarish',
        manufacturing_desc: 'Sanoat ishlab chiqarish, avtomobil, aerokosmik va ishlab chiqarish',
        retail: 'Savdo va elektron tijorat',
        retail_desc: 'Onlayn va oflayn savdo, bazarlar va iste\'mol mahsulotlari',
        telecom: 'Telekommunikatsiya',
        telecom_desc: 'Mobil operatorlar, ISPlari, tarmoq infratuzilmasi va aloqa',
        energy: 'Energiya va kommunal xizmatlar',
        energy_desc: 'Neft va gaz, qayta tiklanuvchi energiya, energiya ishlab chiqarish, suv va kommunal xizmatlar',
        government: 'Hukumat',
        government_desc: 'Davlat sektori, mudofaa, fuqarolik xizmatlari va normativ organlar',
        education: 'Ta\'lim',
        education_desc: 'Universitetlar, maktablar, ta\'lim-texnologiya va ta\'lim tashkilotlari',
        consulting: 'Maslahat berish',
        consulting_desc: 'Menejment maslahatchilik, maslahat xizmatlari va professional xizmatlar',
        media: 'Media va entertainment',
        media_desc: 'Translyatsiya, streaming, o\'yinlar, nashriyot va raqamli media',
        realestate: 'Ko\'chmas mulk',
        realestate_desc: 'Mulk boshqaruvi, qurilish va ko\'chmas mulk texnologiyasi',
        transport: 'Transportni berish va logistika',
        transport_desc: 'Jismoniy almashish, yuk tashish, aviakompaniyalar, avtoparkni boshqarish va ta\'minot zanjiri',
        other: 'Boshqa',
        other_desc: 'Yuqorida ro\'yxatga kiritilmagan sanoatlar',
      },
    }
    return translations[language as keyof typeof translations] || translations.en
  }
  
  const t = getIndustryTranslations()

  const fetchCompany = useCallback(async (clientId: string) => {
    try {
      const res = await fetch(`/api/client/profile?clientId=${clientId}`)
      const data = await res.json()
      if (data.success) { setCompany(data.company); setSelectedIndustry(data.company.industry || '') }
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
        body: JSON.stringify({ clientId: company.id, industry: selectedIndustry }),
      })
      const data = await res.json()
      if (data.success) { setCompany(data.company); setEditing(false); setSuccess(true); setTimeout(() => setSuccess(false), 3000) }
    } catch { /* ignore */ } finally { setSaving(false) }
  }

  if (loading) return <div className="min-h-screen bg-gray-50 flex items-center justify-center"><div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" /></div>

  const current = INDUSTRIES.find((i) => i.value === company?.industry)

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-6 py-8">
        <nav className="flex items-center gap-1.5 text-sm text-gray-400 mb-6">
          <Link href="/client/company-profile" className="hover:text-teal-600 transition-colors font-medium">{t.companyProfile}</Link>
          <ChevronRight size={14} />
          <span className="text-gray-700 font-medium">{t.industry}</span>
        </nav>

        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center"><Factory size={20} className="text-emerald-600" /></div>
            <div><h1 className="text-2xl font-bold text-gray-900">{t.industry}</h1><p className="text-sm text-gray-500">{t.yourIndustry}</p></div>
          </div>
          {!editing ? (
            <button onClick={() => setEditing(true)} className="flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-lg text-sm font-medium hover:bg-teal-700 transition-colors"><Pencil size={14} /> {t.edit}</button>
          ) : (
            <div className="flex items-center gap-2">
              <button onClick={() => { setEditing(false); setSelectedIndustry(company?.industry || '') }} className="flex items-center gap-1.5 px-3 py-2 bg-gray-100 text-gray-600 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors"><X size={14} /> {t.cancel}</button>
              <button onClick={handleSave} disabled={saving} className="flex items-center gap-1.5 px-4 py-2 bg-teal-600 text-white rounded-lg text-sm font-medium hover:bg-teal-700 transition-colors disabled:opacity-50">{saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />} {t.save}</button>
            </div>
          )}
        </div>

        {success && (
          <div className="mb-6 flex items-center gap-2 p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-sm text-emerald-700"><Check size={16} /> {t.success}</div>
        )}

        {/* Current Selection (view mode) */}
        {!editing && (
          <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6">
            <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">{t.currentIndustry}</h2>
            {current ? (
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-xl bg-emerald-50 flex items-center justify-center">
                  <current.icon size={26} className="text-emerald-600" />
                </div>
                <div>
                  <p className="text-lg font-bold text-gray-900">{t[current.key as keyof typeof t] || current.value}</p>
                  <p className="text-sm text-gray-500 mt-0.5">{t[current.descKey as keyof typeof t] || current.value}</p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-gray-400 italic">{t.noIndustry}</p>
            )}
          </div>
        )}

        {/* Industry Selector (edit mode) */}
        {editing && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {INDUSTRIES.map((ind) => {
              const Icon = ind.icon
              const isSelected = selectedIndustry === ind.value
              const industryName = t[ind.key as keyof typeof t] || ind.value
              const industryDesc = t[ind.descKey as keyof typeof t] || ind.value
              return (
                <button key={ind.value} onClick={() => setSelectedIndustry(ind.value)} className={`flex items-start gap-3 p-4 rounded-xl border-2 text-left transition-all ${isSelected ? 'border-teal-500 bg-teal-50 shadow-sm' : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm'}`}>
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${isSelected ? 'bg-teal-600' : 'bg-gray-100'}`}>
                    <Icon size={18} className={isSelected ? 'text-white' : 'text-gray-400'} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-bold ${isSelected ? 'text-teal-700' : 'text-gray-900'}`}>{industryName}</p>
                    <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{industryDesc}</p>
                  </div>
                  {isSelected && (
                    <span className="w-5 h-5 bg-teal-600 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Check size={12} className="text-white" />
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
