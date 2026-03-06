'use client'

import React from 'react'
import SubpageLayout from '@/components/subpage-layout'
import { Monitor, Server, Globe, Shield, Code, Wrench, Check } from 'lucide-react'
import { useEngineerPortalTranslation } from '@/hooks/useEngineerPortalTranslation'

const services = [
  {
    icon: Monitor,
    keyTitle: 'desktopSupport',
    keyDescription: 'desktopSupportDesc',
    keyFeatures: ['desktopFeature1', 'desktopFeature2', 'desktopFeature3', 'desktopFeature4'],
  },
  {
    icon: Server,
    keyTitle: 'dataCentreInfra',
    keyDescription: 'dataCentreInfraDesc',
    keyFeatures: ['datacentreFeature1', 'datacentreFeature2', 'datacentreFeature3', 'datacentreFeature4'],
  },
  {
    icon: Globe,
    keyTitle: 'networkEngineering',
    keyDescription: 'networkEngineeringDesc',
    keyFeatures: ['networkFeature1', 'networkFeature2', 'networkFeature3', 'networkFeature4'],
  },
  {
    icon: Shield,
    keyTitle: 'cybersecurity',
    keyDescription: 'cybersecurityDesc',
    keyFeatures: ['cybersecurityFeature1', 'cybersecurityFeature2', 'cybersecurityFeature3', 'cybersecurityFeature4'],
  },
  {
    icon: Code,
    keyTitle: 'cloudDevOps',
    keyDescription: 'cloudDevOpsDesc',
    keyFeatures: ['cloudFeature1', 'cloudFeature2', 'cloudFeature3', 'cloudFeature4'],
  },
  {
    icon: Wrench,
    keyTitle: 'projectDelivery',
    keyDescription: 'projectDeliveryDesc',
    keyFeatures: ['projectFeature1', 'projectFeature2', 'projectFeature3', 'projectFeature4'],
  },
]

export default function ServicesCatalogPage() {
  const { t } = useEngineerPortalTranslation()

  return (
    <SubpageLayout
      title={t('servicesCatalog')}
      description={t('servicesCatalogFullDesc')}
      icon={Monitor}
      parentHref="/client/services-rates"
      parentLabel={t('submenus.servicesRates')}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {services.map((service, index) => {
          const Icon = service.icon
          return (
            <div key={index} className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm hover:border-teal-300 hover:shadow-md transition-all group">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-12 h-12 rounded-xl bg-teal-50 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                  <Icon size={22} className="text-teal-600" />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-teal-600 uppercase tracking-wider">0{index + 1}</span>
                  <h3 className="text-base font-bold text-gray-900 group-hover:text-teal-700 transition-colors">{t(service.keyTitle)}</h3>
                </div>
              </div>
              <p className="text-sm text-gray-500 leading-relaxed mb-5">{t(service.keyDescription)}</p>
              <div className="space-y-2.5 border-t border-gray-100 pt-4">
                {service.keyFeatures.map((featureKey, i) => (
                  <div key={i} className="flex items-start gap-2.5 text-sm">
                    <Check size={15} className="text-teal-500 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-600">{t(featureKey)}</span>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </SubpageLayout>
  )
}
