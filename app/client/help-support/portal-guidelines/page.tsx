'use client'

import SubpageLayout from '@/components/subpage-layout'
import {
  ScrollText, Shield, Users, FileText, Eye, Upload,
  AlertTriangle, CheckCircle, Lock, ExternalLink,
} from 'lucide-react'
import { useLanguage } from '@/lib/language-context'

type GuidelineRule = {
  titleKey: string
  descKey: string
}

type GuidelineSection = {
  titleKey: string
  icon: React.ComponentType<{ size?: number; className?: string }>
  color: string
  rules: GuidelineRule[]
}

const GUIDELINE_SECTIONS: GuidelineSection[] = [
  {
    titleKey: 'guidelines_accountAccess',
    icon: Lock,
    color: 'bg-teal-50 text-teal-600',
    rules: [
      { titleKey: 'guidelines_uniqueCredentials', descKey: 'guidelines_uniqueCredentialsDesc' },
      { titleKey: 'guidelines_passwordPolicy', descKey: 'guidelines_passwordPolicyDesc' },
      { titleKey: 'guidelines_sessionManagement', descKey: 'guidelines_sessionManagementDesc' },
      { titleKey: 'guidelines_roleBasedAccess', descKey: 'guidelines_roleBasedAccessDesc' },
    ],
  },
  {
    titleKey: 'guidelines_ticketGuidelines',
    icon: FileText,
    color: 'bg-blue-50 text-blue-600',
    rules: [
      { titleKey: 'guidelines_completeInformation', descKey: 'guidelines_completeInformationDesc' },
      { titleKey: 'guidelines_correctPriority', descKey: 'guidelines_correctPriorityDesc' },
      { titleKey: 'guidelines_oneIssuePerTicket', descKey: 'guidelines_oneIssuePerTicketDesc' },
      { titleKey: 'guidelines_timelyResponses', descKey: 'guidelines_timelyResponsesDesc' },
    ],
  },
  {
    titleKey: 'guidelines_dataFileUploads',
    icon: Upload,
    color: 'bg-emerald-50 text-emerald-600',
    rules: [
      { titleKey: 'guidelines_supportedFormats', descKey: 'guidelines_supportedFormatsDesc' },
      { titleKey: 'guidelines_sensitiveData', descKey: 'guidelines_sensitiveDataDesc' },
      { titleKey: 'guidelines_namingConvention', descKey: 'guidelines_namingConventionDesc' },
      { titleKey: 'guidelines_retentionPolicy', descKey: 'guidelines_retentionPolicyDesc' },
    ],
  },
  {
    titleKey: 'guidelines_communicationEtiquette',
    icon: Users,
    color: 'bg-amber-50 text-amber-600',
    rules: [
      { titleKey: 'guidelines_professionalConduct', descKey: 'guidelines_professionalConductDesc' },
      { titleKey: 'guidelines_secureMessaging', descKey: 'guidelines_secureMessagingDesc' },
      { titleKey: 'guidelines_responseExpectations', descKey: 'guidelines_responseExpectationsDesc' },
      { titleKey: 'guidelines_feedback', descKey: 'guidelines_feedbackDesc' },
    ],
  },
  {
    titleKey: 'guidelines_billingApprovals',
    icon: Eye,
    color: 'bg-indigo-50 text-indigo-600',
    rules: [
      { titleKey: 'guidelines_reviewDeadlines', descKey: 'guidelines_reviewDeadlinesDesc' },
      { titleKey: 'guidelines_disputeProcess', descKey: 'guidelines_disputeProcessDesc' },
      { titleKey: 'guidelines_paymentTerms', descKey: 'guidelines_paymentTermsDesc' },
      { titleKey: 'guidelines_adminOnlyActions', descKey: 'guidelines_adminOnlyActionsDesc' },
    ],
  },
  {
    titleKey: 'guidelines_securityBestPractices',
    icon: Shield,
    color: 'bg-red-50 text-red-600',
    rules: [
      { titleKey: 'guidelines_reportSuspiciousActivity', descKey: 'guidelines_reportSuspiciousActivityDesc' },
      { titleKey: 'guidelines_keepSoftwareUpdated', descKey: 'guidelines_keepSoftwareUpdatedDesc' },
      { titleKey: 'guidelines_networkSecurity', descKey: 'guidelines_networkSecurityDesc' },
      { titleKey: 'guidelines_dataClassification', descKey: 'guidelines_dataClassificationDesc' },
    ],
  },
]

export default function PortalGuidelinesPage() {
  const { t } = useLanguage()

  return (
    <SubpageLayout
      title={t('portalGuidelinesLabel')}
      description={t('portalGuidelinesDesc')}
      icon={ScrollText}
      parentHref="/client/help-support"
      parentLabel={t('helpSupport')}
    >
      {/* Important notice */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 mb-8">
        <div className="flex items-start gap-3">
          <AlertTriangle size={20} className="text-amber-600 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-sm font-semibold text-amber-800">{t('guidelines_importantNotice')}</p>
            <p className="text-sm text-amber-700 mt-1 leading-relaxed">{t('guidelines_importantNoticeDesc')}</p>
          </div>
        </div>
      </div>

      {/* Quick navigation */}
      <div className="flex flex-wrap gap-2 mb-7">
        {GUIDELINE_SECTIONS.map((section) => {
          const Icon = section.icon
          return (
            <a
              key={section.titleKey}
              href={`#${section.titleKey}`}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-gray-200 text-xs font-medium text-gray-600 hover:border-teal-300 hover:text-teal-700 transition-colors shadow-sm"
            >
              <Icon size={11} />
              {t(section.titleKey)}
            </a>
          )
        })}
      </div>

      {/* Guideline sections */}
      <div className="space-y-5">
        {GUIDELINE_SECTIONS.map((section) => {
          const Icon = section.icon
          return (
            <div
              key={section.titleKey}
              id={section.titleKey}
              className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden"
            >
              {/* Section header */}
              <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-3">
                <div className={`w-9 h-9 rounded-lg ${section.color} flex items-center justify-center flex-shrink-0`}>
                  <Icon size={16} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900">{t(section.titleKey)}</h3>
                  <p className="text-[10px] text-gray-400">{section.rules.length} {t('guidelines')}</p>
                </div>
              </div>

              {/* Rules */}
              <div className="divide-y divide-gray-50">
                {section.rules.map((rule) => (
                  <div key={rule.titleKey} className="px-6 py-4">
                    <div className="flex items-start gap-3">
                      <CheckCircle size={15} className="text-teal-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-semibold text-gray-900">{t(rule.titleKey)}</p>
                        <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{t(rule.descKey)}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>

      {/* Compliance footer */}
      <div className="mt-8 bg-gray-50 border border-gray-200 rounded-xl p-5">
        <div className="flex items-start gap-3">
          <Shield size={18} className="text-gray-400 mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-semibold text-gray-700">{t('guidelines_complianceTitle')}</p>
            <p className="text-xs text-gray-500 mt-1 leading-relaxed">{t('guidelines_complianceDesc')}</p>
          </div>
          <a
            href="/client/help-support/contact"
            className="flex-shrink-0 flex items-center gap-1 text-xs text-teal-600 font-semibold hover:text-teal-700 transition-colors"
          >
            {t('faq.contactSupport')}
            <ExternalLink size={11} />
          </a>
        </div>
      </div>
    </SubpageLayout>
  )
}
