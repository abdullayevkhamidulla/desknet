'use client'

import SubpageLayout from '@/components/subpage-layout'
import { ShieldCheck, CheckCircle, Calendar, CreditCard, Globe, Users } from 'lucide-react'
import { useTranslation } from '@/hooks/useTranslation'

export default function AccountStatusPage() {
  const { t } = useTranslation()

  const cards = [
    {
      icon: CreditCard,
      label: t('client.dashboard.planLabel'),
      value: t('client.dashboard.planValue'),
      sub: t('client.dashboard.planSub'),
      bg: 'bg-teal-50',
      color: 'text-teal-600',
    },
    {
      icon: Calendar,
      label: t('client.dashboard.memberSinceLabel'),
      value: t('client.dashboard.memberSinceValue'),
      sub: t('client.dashboard.memberSinceSub'),
      bg: 'bg-blue-50',
      color: 'text-blue-600',
    },
    {
      icon: Globe,
      label: t('client.dashboard.activeRegionsLabel'),
      value: t('client.dashboard.activeRegionsValue'),
      sub: t('client.dashboard.activeRegionsSub'),
      bg: 'bg-indigo-50',
      color: 'text-indigo-600',
    },
    {
      icon: Users,
      label: t('client.dashboard.teamMembersLabel'),
      value: t('client.dashboard.teamMembersValue'),
      sub: t('client.dashboard.teamMembersSub'),
      bg: 'bg-emerald-50',
      color: 'text-emerald-600',
    },
  ]

  return (
    <SubpageLayout
      title={t('client.dashboard.accountStatus')}
      description={t('client.dashboard.accountStatusPageDesc')}
      icon={ShieldCheck}
      parentHref="/client/dashboard"
      parentLabel={t('nav.dashboard')}
    >
      <div className="space-y-6">
        {/* Status Banner */}
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 flex items-center gap-4">
          <div className="w-14 h-14 rounded-xl bg-emerald-100 flex items-center justify-center">
            <CheckCircle size={28} className="text-emerald-600" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-emerald-800">{t('client.dashboard.accountActive')}</h2>
            <p className="text-sm text-emerald-700">{t('client.dashboard.accountActiveDesc')}</p>
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {cards.map((item) => {
            const Icon = item.icon
            return (
              <div key={item.label} className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
                <div className="flex items-center gap-3 mb-3">
                  <div className={`w-10 h-10 rounded-lg ${item.bg} flex items-center justify-center`}>
                    <Icon size={18} className={item.color} />
                  </div>
                  <p className="text-xs text-gray-400 font-semibold uppercase">{item.label}</p>
                </div>
                <p className="text-lg font-bold text-gray-900">{item.value}</p>
                <p className="text-xs text-gray-500 mt-0.5">{item.sub}</p>
              </div>
            )
          })}
        </div>

        {/* Billing Summary */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <h3 className="text-base font-bold text-gray-900 mb-4">{t('client.dashboard.billingSummary')}</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between py-2 border-b border-gray-50">
              <span className="text-sm text-gray-500">{t('client.dashboard.lastPayment')}</span>
              <span className="text-sm font-semibold text-gray-900">{t('client.dashboard.lastPaymentValue')}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-gray-50">
              <span className="text-sm text-gray-500">{t('client.dashboard.nextInvoice')}</span>
              <span className="text-sm font-semibold text-gray-900">{t('client.dashboard.nextInvoiceValue')}</span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-sm text-gray-500">{t('client.dashboard.paymentStatus')}</span>
              <span className="text-sm font-semibold text-emerald-600">{t('client.dashboard.upToDate')}</span>
            </div>
          </div>
        </div>
      </div>
    </SubpageLayout>
  )
}
