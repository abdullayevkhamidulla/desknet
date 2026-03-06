'use client'

import SubpageLayout from '@/components/subpage-layout'
import { Activity, CheckCircle, AlertTriangle, XCircle, Clock } from 'lucide-react'
import { useTranslation } from '@/hooks/useTranslation'

const SERVICES_KEYS = [
  { nameKey: 'status_clientPortal', statusKey: 'operational', uptime: '99.98%' },
  { nameKey: 'status_ticketSystem', statusKey: 'operational', uptime: '99.95%' },
  { nameKey: 'status_messagingPlatform', statusKey: 'operational', uptime: '99.92%' },
  { nameKey: 'status_billingInvoicing', statusKey: 'operational', uptime: '99.99%' },
  { nameKey: 'status_fileStorage', statusKey: 'operational', uptime: '99.97%' },
  { nameKey: 'status_notificationsEmail', statusKey: 'degraded', uptime: '98.50%' },
  { nameKey: 'status_apiServices', statusKey: 'operational', uptime: '99.96%' },
]

const INCIDENTS_KEYS = [
  { date: '2026-02-06', titleKey: 'status_emailDelaysTitle', statusKey: 'investigating', descKey: 'status_emailDelaysDesc' },
  { date: '2026-02-01', titleKey: 'status_maintenanceTitle', statusKey: 'resolved', descKey: 'status_maintenanceDesc' },
  { date: '2026-01-28', titleKey: 'status_uploadTimeoutTitle', statusKey: 'resolved', descKey: 'status_uploadTimeoutDesc' },
]

const statusConfig: Record<string, { icon: typeof CheckCircle; color: string; bg: string; label: string }> = {
  operational: { icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50', label: 'status_operational' },
  degraded: { icon: AlertTriangle, color: 'text-amber-600', bg: 'bg-amber-50', label: 'status_degraded' },
  outage: { icon: XCircle, color: 'text-red-600', bg: 'bg-red-50', label: 'status_outage' },
}

const incidentStatusConfig: Record<string, { color: string; label: string }> = {
  investigating: { color: 'bg-amber-100 text-amber-700', label: 'status_investigating' },
  resolved: { color: 'bg-emerald-100 text-emerald-700', label: 'status_resolved' },
  monitoring: { color: 'bg-blue-100 text-blue-700', label: 'status_monitoring' },
}

export default function SystemStatusPage() {
  const { t } = useTranslation()
  
  const SERVICES = SERVICES_KEYS.map(s => ({
    ...s,
    name: t(s.nameKey),
  }))
  
  const INCIDENTS = INCIDENTS_KEYS.map(i => ({
    ...i,
    title: t(i.titleKey),
    description: t(i.descKey),
  }))

  const allOperational = SERVICES.every((s) => s.statusKey === 'operational')

  return (
    <SubpageLayout
      title={t('status_systemStatus')}
      description={t('status_viewPlatformServices')}
      icon={Activity}
      parentHref="/client/help-support"
      parentLabel={t('nav.helpSupport')}
    >
      {/* Overall Status */}
      <div className={`rounded-2xl border p-5 mb-6 ${allOperational ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200'}`}>
        <div className="flex items-center gap-3">
          {allOperational ? (
            <CheckCircle size={24} className="text-emerald-600" />
          ) : (
            <AlertTriangle size={24} className="text-amber-600" />
          )}
          <div>
            <p className={`font-bold ${allOperational ? 'text-emerald-800' : 'text-amber-800'}`}>
              {allOperational ? t('status_allOperational') : t('status_partialDegradation')}
            </p>
            <p className={`text-sm ${allOperational ? 'text-emerald-600' : 'text-amber-600'}`}>
              {t('status_lastUpdated')}: {new Date().toLocaleTimeString()}
            </p>
          </div>
        </div>
      </div>

      {/* Services */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden mb-6">
        <div className="p-5 border-b border-gray-100">
          <h3 className="text-sm font-bold text-gray-900">{t('status_services')}</h3>
        </div>
        <div className="divide-y divide-gray-100">
          {SERVICES.map((service) => {
            const config = statusConfig[service.statusKey]
            const StatusIcon = config.icon
            return (
              <div key={service.nameKey} className="px-5 py-4 flex items-center gap-3">
                <StatusIcon size={18} className={config.color} />
                <span className="text-sm font-medium text-gray-900 flex-1">{service.name}</span>
                <span className="text-xs text-gray-400 mr-3">{t('status_uptime')}: {service.uptime}</span>
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${config.bg} ${config.color}`}>
                  {t(config.label)}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {/* Recent Incidents */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-gray-100">
          <h3 className="text-sm font-bold text-gray-900">{t('status_recentIncidents')}</h3>
        </div>
        <div className="divide-y divide-gray-100">
          {INCIDENTS.map((incident) => {
            const config = incidentStatusConfig[incident.statusKey]
            return (
              <div key={incident.titleKey} className="p-5">
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-xs text-gray-400 flex items-center gap-1">
                    <Clock size={12} /> {incident.date}
                  </span>
                  <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${config.color}`}>
                    {t(config.label)}
                  </span>
                </div>
                <p className="text-sm font-semibold text-gray-900 mb-1">{incident.title}</p>
                <p className="text-sm text-gray-500">{incident.description}</p>
              </div>
            )
          })}
        </div>
      </div>
    </SubpageLayout>
  )
}
