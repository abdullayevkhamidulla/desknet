'use client'

import React from 'react'
import SubpageLayout from '@/components/subpage-layout'
import { Handshake, FileText, DollarSign, Calendar, MessageCircle, CheckCircle, Clock, AlertCircle } from 'lucide-react'

const DISCUSSIONS = [
  {
    id: 'COM-018',
    title: 'MSP Package Pricing - Pan-Africa',
    opportunity: 'OPP-047',
    stage: 'Negotiation',
    lastMessage: 'Updated proposal sent with revised monthly rates and SLA tiers.',
    date: '2026-02-08',
    proposedValue: '$8,500/mo',
    messages: 4,
  },
  {
    id: 'COM-017',
    title: 'Contract Renewal Terms - East Africa NOC',
    opportunity: 'OPP-044',
    stage: 'Awaiting Client',
    lastMessage: 'Please review the updated renewal terms and confirm by Feb 15.',
    date: '2026-02-07',
    proposedValue: '$72,000/yr',
    messages: 6,
  },
  {
    id: 'COM-016',
    title: 'FTE Rate Negotiation - Network Engineer',
    opportunity: 'OPP-049',
    stage: 'Agreed',
    lastMessage: 'Rate confirmed at $4,200/month. Contract drafted for signature.',
    date: '2026-02-05',
    proposedValue: '$4,200/mo',
    messages: 3,
  },
  {
    id: 'COM-015',
    title: 'Project Budget Approval - Network Refresh',
    opportunity: 'OPP-050',
    stage: 'Approved',
    lastMessage: 'Budget approved. Procurement phase begins next week.',
    date: '2026-02-02',
    proposedValue: '$42,000',
    messages: 8,
  },
]

const stageConfig: Record<string, { label: string; classes: string; icon: typeof CheckCircle }> = {
  'Negotiation': { label: 'Negotiation', classes: 'bg-blue-100 text-blue-700', icon: MessageCircle },
  'Awaiting Client': { label: 'Awaiting Client', classes: 'bg-amber-100 text-amber-700', icon: AlertCircle },
  'Agreed': { label: 'Agreed', classes: 'bg-teal-100 text-teal-700', icon: CheckCircle },
  'Approved': { label: 'Approved', classes: 'bg-emerald-100 text-emerald-700', icon: CheckCircle },
  'Rejected': { label: 'Rejected', classes: 'bg-red-100 text-red-700', icon: Clock },
}

export default function CommercialPage() {
  return (
    <SubpageLayout title="Commercial Discussions" description="Review and negotiate commercial terms, pricing, and SLA conditions" icon={Handshake} parentHref="/client/opportunities" parentLabel="Opportunities">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Active Discussions', value: '2', color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Awaiting Response', value: '1', color: 'text-amber-600', bg: 'bg-amber-50' },
          { label: 'Agreed', value: '1', color: 'text-teal-600', bg: 'bg-teal-50' },
          { label: 'Total Value', value: '$126K', color: 'text-emerald-600', bg: 'bg-emerald-50' },
        ].map((stat) => (
          <div key={stat.label} className={`${stat.bg} rounded-xl p-4`}>
            <p className="text-xs text-gray-500 mb-1">{stat.label}</p>
            <p className={`text-xl font-bold ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Discussion List */}
      <div className="space-y-3">
        {DISCUSSIONS.map((disc) => {
          const stage = stageConfig[disc.stage]
          const StageIcon = stage.icon
          return (
            <div key={disc.id} className="bg-white border border-gray-200 rounded-xl p-5 hover:border-teal-200 hover:shadow-sm transition-all cursor-pointer group">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-sm font-mono font-bold text-teal-700">{disc.id}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${stage.classes}`}>{stage.label}</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-gray-100 text-gray-500">{disc.opportunity}</span>
                  </div>
                  <h4 className="text-sm font-semibold text-gray-900 mb-2 group-hover:text-teal-700 transition-colors">{disc.title}</h4>
                  <p className="text-xs text-gray-500 leading-relaxed mb-2">{disc.lastMessage}</p>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-gray-400">
                    <span className="flex items-center gap-1"><Calendar size={12} />{disc.date}</span>
                    <span className="flex items-center gap-1"><MessageCircle size={12} />{disc.messages} messages</span>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-bold text-gray-900">{disc.proposedValue}</p>
                  <div className="mt-2">
                    <StageIcon size={18} className={stage.classes.includes('emerald') || stage.classes.includes('teal') ? 'text-emerald-500' : stage.classes.includes('amber') ? 'text-amber-500' : 'text-blue-500'} />
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </SubpageLayout>
  )
}
