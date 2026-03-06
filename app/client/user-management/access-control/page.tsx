'use client'

import SubpageLayout from '@/components/subpage-layout'
import { Lock, Shield, Eye, Edit, CheckCircle, XCircle } from 'lucide-react'
import { useLanguage } from '@/lib/language-context'
import { portalTranslations } from '@/lib/portal-translations'

const Check = () => <CheckCircle size={16} className="text-emerald-500 mx-auto" />
const Cross = () => <XCircle size={16} className="text-gray-300 mx-auto" />

export default function AccessControlPage() {
  const { language } = useLanguage()
  const t = (key: string) => {
    const keys = key.split('.')
    let value: any = portalTranslations[language as keyof typeof portalTranslations]
    for (const k of keys) {
      value = value?.[k as any]
    }
    return value || key
  }

  const PERMISSIONS_MATRIX = [
    { feature: t('featureDashboard'), admin: true, manager: true, viewer: true },
    { feature: t('featureLogTickets'), admin: true, manager: true, viewer: false },
    { feature: t('featureViewTickets'), admin: true, manager: true, viewer: true },
    { feature: t('featureApproveTickets'), admin: true, manager: false, viewer: false },
    { feature: t('featureViewOpportunities'), admin: true, manager: true, viewer: true },
    { feature: t('featureCreateOpportunities'), admin: true, manager: true, viewer: false },
    { feature: t('featureApproveBilling'), admin: true, manager: false, viewer: false },
    { feature: t('featureViewInvoices'), admin: true, manager: true, viewer: true },
    { feature: t('featureDownloadInvoices'), admin: true, manager: true, viewer: false },
    { feature: t('featureSendMessages'), admin: true, manager: true, viewer: true },
    { feature: t('featureManageTeam'), admin: true, manager: false, viewer: false },
    { feature: t('featureEditCompanyProfile'), admin: true, manager: false, viewer: false },
    { feature: t('featureViewActivityLogs'), admin: true, manager: false, viewer: false },
    { feature: t('featureExportData'), admin: true, manager: true, viewer: false },
  ]

  return (
    <SubpageLayout title={t('accessControlTitle')} description={t('accessControlDesc')} icon={Lock} parentHref="/client/user-management" parentLabel={t('userManagement')}>
      {/* Role descriptions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
        {[
          { role: t('roleAdmin'), desc: t('roleAdminDesc'), icon: Shield, color: 'bg-teal-50 border-teal-200', iconColor: 'text-teal-600' },
          { role: t('roleManager'), desc: t('roleManagerDesc'), icon: Edit, color: 'bg-blue-50 border-blue-200', iconColor: 'text-blue-600' },
          { role: t('roleViewer'), desc: t('roleViewerDesc'), icon: Eye, color: 'bg-gray-50 border-gray-200', iconColor: 'text-gray-500' },
        ].map((r) => {
          const Icon = r.icon
          return (
            <div key={r.role} className={`rounded-xl border p-4 ${r.color}`}>
              <div className="flex items-center gap-2 mb-2">
                <Icon size={16} className={r.iconColor} />
                <span className="text-sm font-bold text-gray-900">{r.role}</span>
              </div>
              <p className="text-xs text-gray-500 leading-relaxed">{r.desc}</p>
            </div>
          )
        })}
      </div>

      {/* Permissions matrix */}
      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h3 className="text-sm font-bold text-gray-900">{t('permissionsMatrixTitle')}</h3>
          <p className="text-xs text-gray-400 mt-0.5">{t('permissionsMatrixDesc')}</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{t('featureLabel')}</th>
                <th className="px-6 py-3 text-center text-xs font-semibold text-teal-600 uppercase">{t('adminLabel')}</th>
                <th className="px-6 py-3 text-center text-xs font-semibold text-blue-600 uppercase">{t('managerLabel')}</th>
                <th className="px-6 py-3 text-center text-xs font-semibold text-gray-500 uppercase">{t('viewerLabel')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {PERMISSIONS_MATRIX.map((perm) => (
                <tr key={perm.feature} className="hover:bg-gray-50/50">
                  <td className="px-6 py-3 font-medium text-gray-900">{perm.feature}</td>
                  <td className="px-6 py-3">{perm.admin ? <Check /> : <Cross />}</td>
                  <td className="px-6 py-3">{perm.manager ? <Check /> : <Cross />}</td>
                  <td className="px-6 py-3">{perm.viewer ? <Check /> : <Cross />}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-6 py-3 bg-gray-50 border-t border-gray-100">
          <p className="text-xs text-gray-400">{t('permissionsNote')}</p>
        </div>
      </div>
    </SubpageLayout>
  )
}
