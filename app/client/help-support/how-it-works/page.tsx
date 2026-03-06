'use client'

import SubpageLayout from '@/components/subpage-layout'
import {
  PlayCircle, Ticket, Search, UserCheck, Wrench, CheckSquare, CreditCard,
  ArrowRight, Lightbulb, Globe, Clock, DollarSign, MessageSquare, ChevronRight,
  Shield, BarChart3, Zap,
} from 'lucide-react'
import { useLanguage } from '@/lib/language-context'

const STEPS = [
  {
    step: 1,
    titleKey: 'hiw.step1Title',
    descKey: 'hiw.step1Desc',
    icon: Ticket,
    color: 'bg-teal-600 text-white',
    accentColor: 'border-teal-200 bg-teal-50',
    detailKeys: ['hiw.step1d1', 'hiw.step1d2', 'hiw.step1d3'],
  },
  {
    step: 2,
    titleKey: 'hiw.step2Title',
    descKey: 'hiw.step2Desc',
    icon: Search,
    color: 'bg-blue-600 text-white',
    accentColor: 'border-blue-200 bg-blue-50',
    detailKeys: ['hiw.step2d1', 'hiw.step2d2', 'hiw.step2d3'],
  },
  {
    step: 3,
    titleKey: 'hiw.step3Title',
    descKey: 'hiw.step3Desc',
    icon: UserCheck,
    color: 'bg-indigo-600 text-white',
    accentColor: 'border-indigo-200 bg-indigo-50',
    detailKeys: ['hiw.step3d1', 'hiw.step3d2', 'hiw.step3d3'],
  },
  {
    step: 4,
    titleKey: 'hiw.step4Title',
    descKey: 'hiw.step4Desc',
    icon: Wrench,
    color: 'bg-amber-600 text-white',
    accentColor: 'border-amber-200 bg-amber-50',
    detailKeys: ['hiw.step4d1', 'hiw.step4d2', 'hiw.step4d3'],
  },
  {
    step: 5,
    titleKey: 'hiw.step5Title',
    descKey: 'hiw.step5Desc',
    icon: CheckSquare,
    color: 'bg-emerald-600 text-white',
    accentColor: 'border-emerald-200 bg-emerald-50',
    detailKeys: ['hiw.step5d1', 'hiw.step5d2', 'hiw.step5d3'],
  },
  {
    step: 6,
    titleKey: 'hiw.step6Title',
    descKey: 'hiw.step6Desc',
    icon: CreditCard,
    color: 'bg-gray-700 text-white',
    accentColor: 'border-gray-200 bg-gray-50',
    detailKeys: ['hiw.step6d1', 'hiw.step6d2', 'hiw.step6d3'],
  },
]

const FEATURES = [
  {
    titleKey: 'hiw.feat1Title',
    descKey: 'hiw.feat1Desc',
    icon: Globe,
    color: 'bg-teal-50 text-teal-600',
  },
  {
    titleKey: 'hiw.feat2Title',
    descKey: 'hiw.feat2Desc',
    icon: Clock,
    color: 'bg-blue-50 text-blue-600',
  },
  {
    titleKey: 'hiw.feat3Title',
    descKey: 'hiw.feat3Desc',
    icon: DollarSign,
    color: 'bg-emerald-50 text-emerald-600',
  },
  {
    titleKey: 'hiw.feat4Title',
    descKey: 'hiw.feat4Desc',
    icon: Shield,
    color: 'bg-amber-50 text-amber-600',
  },
  {
    titleKey: 'hiw.feat5Title',
    descKey: 'hiw.feat5Desc',
    icon: BarChart3,
    color: 'bg-indigo-50 text-indigo-600',
  },
  {
    titleKey: 'hiw.feat6Title',
    descKey: 'hiw.feat6Desc',
    icon: Zap,
    color: 'bg-rose-50 text-rose-600',
  },
]

export default function HowItWorksPage() {
  const { t } = useLanguage()

  return (
    <SubpageLayout
      title={t('howDesknetWorks')}
      description={t('completeWorkflow')}
      icon={PlayCircle}
      parentHref="/client/help-support"
      parentLabel={t('helpSupport')}
    >
      {/* Intro banner */}
      <div className="bg-teal-50 border border-teal-200 rounded-xl p-5 mb-8">
        <div className="flex items-start gap-3">
          <Lightbulb size={20} className="text-teal-600 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-sm font-semibold text-teal-800">{t('hiw.introTitle')}</p>
            <p className="text-sm text-teal-700 mt-1 leading-relaxed">{t('hiw.introDesc')}</p>
          </div>
        </div>
      </div>

      {/* Steps */}
      <div className="mb-10">
        <h2 className="text-base font-bold text-gray-900 mb-4">{t('hiw.stepsHeading')}</h2>
        <div className="space-y-3">
          {STEPS.map((step, i) => {
            const Icon = step.icon
            return (
              <div key={step.step} className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
                <div className="flex items-start gap-4 p-5">
                  <div className="flex-shrink-0 flex flex-col items-center gap-2">
                    <div className={`w-12 h-12 rounded-xl ${step.color} flex items-center justify-center`}>
                      <Icon size={22} />
                    </div>
                    {i < STEPS.length - 1 && (
                      <div className="w-px h-4 bg-gray-200" />
                    )}
                  </div>
                  <div className="flex-1 pt-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                        {t('step')} {step.step}
                      </span>
                      {i < STEPS.length - 1 && (
                        <ArrowRight size={10} className="text-gray-300" />
                      )}
                    </div>
                    <h3 className="text-sm font-bold text-gray-900 mb-1">{t(step.titleKey)}</h3>
                    <p className="text-xs text-gray-500 leading-relaxed mb-3">{t(step.descKey)}</p>
                    <div className={`rounded-lg border ${step.accentColor} px-4 py-3 space-y-1.5`}>
                      {step.detailKeys.map((dk, j) => (
                        <div key={j} className="flex items-start gap-2">
                          <ChevronRight size={13} className="text-gray-400 mt-0.5 flex-shrink-0" />
                          <span className="text-xs text-gray-700">{t(dk)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Key platform features */}
      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h3 className="text-sm font-bold text-gray-900">{t('keyPlatformFeatures')}</h3>
          <p className="text-xs text-gray-400 mt-0.5">{t('hiw.featuresSubheading')}</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 divide-y divide-gray-100 sm:divide-y-0 sm:[&>*:nth-child(n+3)]:border-t sm:[&>*:nth-child(n+3)]:border-gray-100 sm:[&>*:not(:nth-child(3n))]:border-r sm:[&>*:not(:nth-child(3n))]:border-gray-100">
          {FEATURES.map((feature) => {
            const Icon = feature.icon
            return (
              <div key={feature.titleKey} className="p-5 flex items-start gap-3">
                <div className={`w-9 h-9 rounded-lg ${feature.color} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                  <Icon size={16} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900 mb-0.5">{t(feature.titleKey)}</p>
                  <p className="text-xs text-gray-500 leading-relaxed">{t(feature.descKey)}</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Get started CTA */}
      <div className="mt-6 bg-gradient-to-r from-teal-600 to-teal-700 rounded-2xl p-6 text-white">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold mb-1">{t('hiw.ctaTitle')}</p>
            <p className="text-xs text-teal-100 leading-relaxed">{t('hiw.ctaDesc')}</p>
          </div>
          <a
            href="/client/log-ticket"
            className="flex-shrink-0 px-5 py-2.5 bg-white text-teal-700 rounded-lg text-sm font-semibold hover:bg-teal-50 transition-colors"
          >
            {t('hiw.ctaButton')}
          </a>
        </div>
      </div>
    </SubpageLayout>
  )
}
