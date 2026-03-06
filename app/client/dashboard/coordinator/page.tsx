'use client'

import SubpageLayout from '@/components/subpage-layout'
import Link from 'next/link'
import { UserCheck, MessageSquare, Phone, Mail, Clock, MapPin } from 'lucide-react'
import { useTranslation } from '@/hooks/useTranslation'

export default function CoordinatorPage() {
  const { t } = useTranslation()

  return (
    <SubpageLayout
      title={t('client.assignedCoordinator')}
      description={t('client.dedicatedAccountManager')}
      icon={UserCheck}
      parentHref="/client/dashboard"
      parentLabel={t('nav.dashboard')}
    >
      <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-sm">
        <div className="flex items-start gap-6 mb-8 pb-6 border-b border-gray-100">
          <div className="w-20 h-20 rounded-2xl bg-teal-600 flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
            JS
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">James Sullivan</h2>
            <p className="text-teal-600 font-medium mt-0.5">{t('client.seniorAccountManager')}</p>
            <p className="text-sm text-gray-500 mt-2">{t('client.coordinatorBio')}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
            <Mail size={18} className="text-gray-400" />
            <div>
              <p className="text-xs text-gray-400 font-semibold uppercase">{t('client.emailLabel')}</p>
              <p className="text-sm font-medium text-gray-900">james.sullivan@fixoreit.com</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
            <Phone size={18} className="text-gray-400" />
            <div>
              <p className="text-xs text-gray-400 font-semibold uppercase">{t('client.phoneLabel')}</p>
              <p className="text-sm font-medium text-gray-900">+44 20 7123 4568</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
            <MapPin size={18} className="text-gray-400" />
            <div>
              <p className="text-xs text-gray-400 font-semibold uppercase">{t('client.locationLabel')}</p>
              <p className="text-sm font-medium text-gray-900">London, United Kingdom</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
            <Clock size={18} className="text-gray-400" />
            <div>
              <p className="text-xs text-gray-400 font-semibold uppercase">{t('client.availabilityLabel')}</p>
              <p className="text-sm font-medium text-gray-900">Mon-Fri, 9:00 AM - 6:00 PM GMT</p>
            </div>
          </div>
        </div>

        <Link href="/client/dashboard" className="inline-flex items-center gap-2 px-5 py-2.5 bg-teal-600 text-white rounded-lg font-medium hover:bg-teal-700 transition-colors">
          <MessageSquare size={16} />
          {t('client.backToDashboard')}
        </Link>
      </div>
    </SubpageLayout>
  )
}
