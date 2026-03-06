'use client'

import React, { useState } from 'react'
import SubpageLayout from '@/components/subpage-layout'
import { ServerCog, Plus, Shield, Clock, CheckCircle, Monitor, Wifi, Database, Globe } from 'lucide-react'
import { useLanguage } from '@/lib/language-context'
import { portalTranslations } from '@/lib/portal-translations'

export default function MSPPageComponent() {
  const { language } = useLanguage()
  const t = (key: string) => {
    const keys = key.split('.')
    let value: any = portalTranslations[language as keyof typeof portalTranslations]?.client
    for (const k of keys) {
      value = value?.[k as any]
    }
    return value || key
  }

  const MSP_PACKAGES = [
    { id: 'MSP-005', name: t('fullITManagedServices'), region: t('panAfrica'), services: [t('remoteMonitoring'), t('helpdesk247'), t('patchManagement'), t('backupDR')], status: 'active', sla: `99.9% ${t('uptime')}`, monthly: '$8,500/mo', devices: 240 },
    { id: 'MSP-004', name: t('networkOperationsCentre'), region: t('westAfrica'), services: [t('nocMonitoring'), t('incidentResponse'), t('performanceReporting')], status: 'active', sla: `99.5% ${t('uptime')}`, monthly: '$5,200/mo', devices: 150 },
    { id: 'MSP-003', name: t('endpointManagement'), region: t('eastAfrica'), services: [t('deviceProvisioning'), t('softwareDeployment'), t('securityPatching')], status: 'pending', sla: `4h ${t('responseTime')}`, monthly: '$3,800/mo', devices: 85 },
    { id: 'MSP-002', name: t('cloudInfrastructureMgmt'), region: t('southAfrica'), services: [t('awsAzureMgmt'), t('costOptimization'), t('securityHardening')], status: 'expired', sla: `99.9% ${t('uptime')}`, monthly: '$6,000/mo', devices: 45 },
  ]

  const statusStyles: Record<string, { label: string; classes: string }> = {
    active: { label: t('activeStatus'), classes: 'bg-emerald-100 text-emerald-700' },
    pending: { label: t('underReviewStatus'), classes: 'bg-amber-100 text-amber-700' },
    expired: { label: t('expiredStatus'), classes: 'bg-gray-100 text-gray-500' },
  }

  const serviceIcons: Record<string, typeof Monitor> = {
    'Remote Monitoring': Monitor,
    'NOC Monitoring': Monitor,
    'Endpoint Management': Monitor,
    '24/7 Helpdesk': Clock,
    'Incident Response': Clock,
    'Patch Management': Shield,
    'Security Patching': Shield,
    'Security Hardening': Shield,
    'Backup & DR': Database,
    'Performance Reporting': Database,
    'Device Provisioning': Wifi,
    'Software Deployment': Wifi,
    'Network Operations Centre': Wifi,
    'AWS/Azure Mgmt': Globe,
    'Cost Optimization': Globe,
    'Cloud Infrastructure Mgmt': Globe,
  }

  const [showForm, setShowForm] = useState(false)

  return (
    <SubpageLayout title={t('mspTitle')} description={t('mspDesc')} icon={ServerCog} parentHref="/client/opportunities" parentLabel={t('opportunities')}>
      <div className="flex justify-end mb-5">
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 px-4 py-2.5 bg-teal-600 text-white rounded-lg text-sm font-medium hover:bg-teal-700 transition-colors">
          <Plus size={16} />
          {t('requestMSPPackage')}
        </button>
      </div>

      {showForm && (
        <div className="bg-white border border-gray-200 rounded-2xl p-6 mb-6 shadow-sm">
          <h3 className="text-sm font-bold text-gray-900 mb-4">{t('requestManagedServices')}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">{t('packageName')}</label>
              <input type="text" placeholder={t('packageNamePlaceholder')} className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-400" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">{t('region')}</label>
              <input type="text" placeholder={t('regionPlaceholder')} className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-400" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">{t('numberOfDevices')}</label>
              <input type="number" placeholder={t('numberOfDevicesPlaceholder')} className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-400" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">{t('desiredSLA')}</label>
              <select className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-400">
                <option>99.9% {t('uptime')}</option>
                <option>99.5% {t('uptime')}</option>
                <option>4h {t('responseTime')}</option>
                <option>8h {t('responseTime')}</option>
              </select>
            </div>
          </div>
          <div className="mb-4">
            <label className="block text-xs font-medium text-gray-600 mb-1">{t('requiredServices')}</label>
            <textarea rows={3} placeholder={t('requiredServicesPlaceholder')} className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-400 resize-none" />
          </div>
          <div className="flex justify-end gap-3">
            <button onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 transition-colors">{t('cancel')}</button>
            <button className="px-5 py-2 bg-teal-600 text-white text-sm font-medium rounded-lg hover:bg-teal-700 transition-colors">{t('submitRequest')}</button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {MSP_PACKAGES.map((pkg) => {
          const s = statusStyles[pkg.status]
          return (
            <div key={pkg.id} className="bg-white border border-gray-200 rounded-xl p-5 hover:border-teal-200 hover:shadow-sm transition-all">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-sm font-mono font-bold text-teal-700">{pkg.id}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${s.classes}`}>{s.label}</span>
                  </div>
                  <h4 className="text-sm font-semibold text-gray-900 mb-2">{pkg.name}</h4>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500 mb-3">
                    <span className="flex items-center gap-1"><Globe size={12} className="text-gray-400" />{pkg.region}</span>
                    <span className="flex items-center gap-1"><Shield size={12} className="text-gray-400" />{pkg.sla}</span>
                    <span className="flex items-center gap-1"><Monitor size={12} className="text-gray-400" />{pkg.devices} {t('devices')}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {pkg.services.map((svc) => (
                      <span key={svc} className="px-2 py-0.5 bg-teal-50 text-teal-700 rounded-md text-[11px] font-medium">{svc}</span>
                    ))}
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-bold text-gray-900">{pkg.monthly}</p>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </SubpageLayout>
  )
}
