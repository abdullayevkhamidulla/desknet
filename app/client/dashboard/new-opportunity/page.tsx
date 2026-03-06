'use client'

import SubpageLayout from '@/components/subpage-layout'
import Link from 'next/link'
import { Rocket, Zap, FolderKanban, FileSignature, UserCheck, Shield, ArrowRight } from 'lucide-react'
import { useTranslation } from '@/hooks/useTranslation'

export default function NewOpportunityPage() {
  const { t } = useTranslation()

  const types = [
    { href: '/client/log-ticket', icon: Zap, label: t('client.dispatchOnDemand'), desc: t('client.dispatchOnDemandDesc'), color: 'bg-teal-50 text-teal-600' },
    { href: '/client/log-ticket', icon: FolderKanban, label: t('client.projectBased'), desc: t('client.projectBasedDesc'), color: 'bg-blue-50 text-blue-600' },
    { href: '/client/log-ticket', icon: FileSignature, label: t('client.contractBased'), desc: t('client.contractBasedDesc'), color: 'bg-indigo-50 text-indigo-600' },
    { href: '/client/log-ticket', icon: UserCheck, label: t('client.fteDedicatedEngineer'), desc: t('client.fteDedicatedEngineerDesc'), color: 'bg-emerald-50 text-emerald-600' },
    { href: '/client/log-ticket', icon: Shield, label: t('client.mspManagedServices'), desc: t('client.mspManagedServicesDesc'), color: 'bg-amber-50 text-amber-600' },
  ]

  return (
    <SubpageLayout
      title={t('client.startNewOpportunity')}
      description={t('client.startNewOpportunityDesc')}
      icon={Rocket}
      parentHref="/client/dashboard"
      parentLabel={t('nav.dashboard')}
    >
      <div className="space-y-3">
        {types.map((type) => {
          const Icon = type.icon
          return (
            <Link key={type.label} href={type.href} className="group flex items-center gap-4 p-5 bg-white border border-gray-200 rounded-xl hover:border-teal-300 hover:shadow-md transition-all">
              <div className={`w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 ${type.color.split(' ')[0]}`}>
                <Icon size={22} className={type.color.split(' ')[1]} />
              </div>
              <div className="flex-1">
                <h3 className="text-base font-semibold text-gray-900 group-hover:text-teal-700 transition-colors">{type.label}</h3>
                <p className="text-sm text-gray-500 mt-0.5">{type.desc}</p>
              </div>
              <ArrowRight size={18} className="text-gray-300 group-hover:text-teal-500 transition-colors" />
            </Link>
          )
        })}
      </div>
    </SubpageLayout>
  )
}
