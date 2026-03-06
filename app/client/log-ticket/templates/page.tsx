'use client'

import SubpageLayout from '@/components/subpage-layout'
import { Layout, Zap, Clock, FolderKanban, UserCog, ServerCog, ChevronRight } from 'lucide-react'
import Link from 'next/link'

const TEMPLATES = [
  {
    id: '1',
    name: 'Quick Dispatch',
    description: 'Pre-filled template for urgent break-fix dispatches with P1 SLA',
    icon: Zap,
    color: 'bg-red-50 text-red-600',
    fields: 'Request Type, SLA, Priority pre-filled',
    uses: 47,
  },
  {
    id: '2',
    name: 'Hourly Support Request',
    description: 'Standard hourly support with medium priority and P3 SLA',
    icon: Clock,
    color: 'bg-blue-50 text-blue-600',
    fields: 'Request Type, SLA, Activity Type pre-filled',
    uses: 32,
  },
  {
    id: '3',
    name: 'Project Engagement',
    description: 'Multi-site rollout or deployment project with detailed scope',
    icon: FolderKanban,
    color: 'bg-emerald-50 text-emerald-600',
    fields: 'Request Type, Duration, Activity Type pre-filled',
    uses: 18,
  },
  {
    id: '4',
    name: 'FTE Request',
    description: 'Full-time dedicated engineer allocation request',
    icon: UserCog,
    color: 'bg-amber-50 text-amber-600',
    fields: 'Request Type, SLA, Duration pre-filled',
    uses: 12,
  },
  {
    id: '5',
    name: 'MSP / Managed Services',
    description: 'SLA-driven ongoing managed support engagement',
    icon: ServerCog,
    color: 'bg-purple-50 text-purple-600',
    fields: 'Request Type, SLA, Contract terms pre-filled',
    uses: 8,
  },
]

export default function TicketTemplatesPage() {
  return (
    <SubpageLayout
      title="Ticket Templates"
      description="Use pre-configured templates to speed up ticket creation"
      icon={Layout}
      parentHref="/client/log-ticket"
      parentLabel="Log a Ticket"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {TEMPLATES.map((template) => {
          const Icon = template.icon
          return (
            <Link
              key={template.id}
              href="/client/log-ticket"
              className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 hover:border-teal-300 hover:shadow-md transition-all group"
            >
              <div className="flex items-start gap-4">
                <div className={`w-11 h-11 rounded-xl ${template.color} flex items-center justify-center flex-shrink-0`}>
                  <Icon size={20} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="text-sm font-bold text-gray-900">{template.name}</h3>
                    <ChevronRight size={16} className="text-gray-300 group-hover:text-teal-500 transition-colors" />
                  </div>
                  <p className="text-xs text-gray-500 mb-2">{template.description}</p>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-gray-400">{template.fields}</span>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">Used {template.uses} times</p>
                </div>
              </div>
            </Link>
          )
        })}
      </div>
    </SubpageLayout>
  )
}
