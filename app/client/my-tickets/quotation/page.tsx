'use client'

import React from "react"
import SubpageLayout from '@/components/subpage-layout'
import { DollarSign, Download, CheckCircle, Clock, AlertCircle } from 'lucide-react'
import { useTranslation } from '@/hooks/useTranslation'

const QUOTATIONS = [
  {
    ticketId: 'TKT-2401',
    subjectKey: 'vpnGatewayDown',
    quoteRef: 'QT-8831',
    amount: '$1,250.00',
    status: 'approved',
    items: [
      { descKey: 'emergencyDispatch', rate: '$150/hr', total: '$600.00' },
      { descKey: 'gatewayModuleReplacement', rate: 'Fixed', total: '$450.00' },
      { descKey: 'travelTransport', rate: 'Fixed', total: '$200.00' },
    ],
  },
  {
    ticketId: 'TKT-2399',
    subjectKey: 'firewallRuleChange',
    quoteRef: 'QT-8829',
    amount: '$350.00',
    status: 'pending',
    items: [
      { descKey: 'remoteConfiguration', rate: '$125/hr', total: '$250.00' },
      { descKey: 'testingValidation', rate: 'Fixed', total: '$100.00' },
    ],
  },
  {
    ticketId: 'TKT-2395',
    subjectKey: 'printerNetworkConfig',
    quoteRef: 'QT-8820',
    amount: '$175.00',
    status: 'invoiced',
    items: [
      { descKey: 'onsiteConfiguration', rate: '$125/hr', total: '$125.00' },
      { descKey: 'networkCableAdapter', rate: 'Fixed', total: '$50.00' },
    ],
  },
]

const statusConfig: Record<string, { labelKey: string; icon: React.ComponentType<{ size?: number; className?: string }>; bg: string }> = {
  approved: { labelKey: 'approved', icon: CheckCircle, bg: 'bg-emerald-100 text-emerald-700' },
  pending: { labelKey: 'pending', icon: Clock, bg: 'bg-amber-100 text-amber-700' },
  invoiced: { labelKey: 'invoiced', icon: DollarSign, bg: 'bg-blue-100 text-blue-700' },
}

export default function QuotationPage() {
  const { t } = useTranslation()

  return (
    <SubpageLayout title={t('quotationCostVisibility')} description={t('reviewCostEstimates')} icon={DollarSign} parentHref="/client/my-tickets" parentLabel={t('nav.myTickets')}>
      <div className="space-y-5">
        {QUOTATIONS.map((q) => {
          const st = statusConfig[q.status]
          const StIcon = st.icon
          return (
            <div key={q.quoteRef} className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
              {/* Header */}
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-sm font-mono font-semibold text-teal-700">{q.ticketId}</span>
                    <span className="text-gray-300">-</span>
                    <span className="text-sm font-semibold text-gray-900">{t(`client.tickets.${q.subjectKey}`)}</span>
                  </div>
                  <p className="text-xs text-gray-400">{t('quoteRef')} {q.quoteRef}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${st.bg}`}>
                    <StIcon size={12} /> {t(`client.quotations.${st.labelKey}`)}
                  </span>
                </div>
              </div>

              {/* Line Items */}
              <div className="px-6 py-3">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-gray-50">
                      <th className="pb-2 text-xs font-semibold text-gray-400 uppercase">{t('client.quotations.description')}</th>
                      <th className="pb-2 text-xs font-semibold text-gray-400 uppercase text-right">{t('client.quotations.rate')}</th>
                      <th className="pb-2 text-xs font-semibold text-gray-400 uppercase text-right">{t('client.quotations.total')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {q.items.map((item, i) => (
                      <tr key={i}>
                        <td className="py-2.5 text-sm text-gray-700">{t(`client.services.${item.descKey}`)}</td>
                        <td className="py-2.5 text-sm text-gray-400 text-right">{item.rate}</td>
                        <td className="py-2.5 text-sm font-semibold text-gray-900 text-right">{item.total}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Footer */}
              <div className="px-6 py-3 bg-gray-50/60 border-t border-gray-100 flex items-center justify-between">
                <p className="text-sm text-gray-500">{t('client.quotations.totalLabel')} <span className="font-bold text-gray-900">{q.amount}</span></p>
                <div className="flex gap-2">
                  {q.status === 'pending' && (
                    <button className="px-4 py-1.5 bg-teal-600 text-white text-xs font-medium rounded-lg hover:bg-teal-700 transition-colors">
                      {t('client.quotations.approveQuote')}
                    </button>
                  )}
                  <button className="flex items-center gap-1 px-3 py-1.5 bg-transparent text-xs font-medium text-gray-500 border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors">
                    <Download size={12} /> {t('client.quotations.downloadPDF')}
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </SubpageLayout>
  )
}
