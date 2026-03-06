'use client'

import React from 'react'
import SubpageLayout from '@/components/subpage-layout'
import { BarChart3, ArrowRight, Truck, FolderKanban, FileSignature, UserCog, ServerCog } from 'lucide-react'

const PIPELINE = [
  { stage: 'Submitted', count: 3, color: 'bg-blue-500' },
  { stage: 'Under Review', count: 2, color: 'bg-amber-500' },
  { stage: 'Quotation Sent', count: 4, color: 'bg-indigo-500' },
  { stage: 'Approved', count: 2, color: 'bg-teal-500' },
  { stage: 'In Progress', count: 5, color: 'bg-emerald-500' },
  { stage: 'Completed', count: 12, color: 'bg-gray-400' },
]

const ALL_OPPORTUNITIES = [
  { id: 'OPP-051', title: 'Dispatch: Server rack cabling - Lagos', type: 'Dispatch', icon: Truck, stage: 'Approved', updated: '2 hours ago', typeColor: 'bg-teal-50 text-teal-700' },
  { id: 'OPP-050', title: 'Project: Office Network Refresh', type: 'Project', icon: FolderKanban, stage: 'In Progress', updated: '5 hours ago', typeColor: 'bg-blue-50 text-blue-700' },
  { id: 'OPP-049', title: 'FTE: Senior Network Engineer', type: 'FTE', icon: UserCog, stage: 'In Progress', updated: '1 day ago', typeColor: 'bg-emerald-50 text-emerald-700' },
  { id: 'OPP-048', title: 'Contract: Break-Fix Coverage - SA', type: 'Contract', icon: FileSignature, stage: 'Under Review', updated: '1 day ago', typeColor: 'bg-indigo-50 text-indigo-700' },
  { id: 'OPP-047', title: 'MSP: Full IT Managed Services', type: 'MSP', icon: ServerCog, stage: 'Quotation Sent', updated: '2 days ago', typeColor: 'bg-amber-50 text-amber-700' },
  { id: 'OPP-046', title: 'Dispatch: UPS replacement - Nairobi', type: 'Dispatch', icon: Truck, stage: 'Submitted', updated: '3 days ago', typeColor: 'bg-teal-50 text-teal-700' },
  { id: 'OPP-045', title: 'Project: Security Infrastructure', type: 'Project', icon: FolderKanban, stage: 'In Progress', updated: '3 days ago', typeColor: 'bg-blue-50 text-blue-700' },
  { id: 'OPP-044', title: 'Contract: Network Monitoring - EA', type: 'Contract', icon: FileSignature, stage: 'Quotation Sent', updated: '4 days ago', typeColor: 'bg-indigo-50 text-indigo-700' },
]

const stageStyles: Record<string, string> = {
  Submitted: 'bg-blue-100 text-blue-700',
  'Under Review': 'bg-amber-100 text-amber-700',
  'Quotation Sent': 'bg-indigo-100 text-indigo-700',
  Approved: 'bg-teal-100 text-teal-700',
  'In Progress': 'bg-emerald-100 text-emerald-700',
  Completed: 'bg-gray-100 text-gray-500',
}

export default function StatusTrackingPage() {
  const total = PIPELINE.reduce((sum, s) => sum + s.count, 0)

  return (
    <SubpageLayout title="Opportunity Status Tracking" description="Monitor all submitted opportunities through the pipeline stages" icon={BarChart3} parentHref="/client/opportunities" parentLabel="Opportunities">
      {/* Pipeline Overview */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 mb-6 shadow-sm">
        <h3 className="text-sm font-bold text-gray-900 mb-4">Pipeline Overview</h3>
        <div className="flex items-center gap-1 mb-4 h-4 rounded-full overflow-hidden">
          {PIPELINE.map((stage) => (
            <div key={stage.stage} className={`${stage.color} h-full transition-all`} style={{ width: `${(stage.count / total) * 100}%` }} title={`${stage.stage}: ${stage.count}`} />
          ))}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {PIPELINE.map((stage) => (
            <div key={stage.stage} className="flex items-center gap-2">
              <div className={`w-2.5 h-2.5 rounded-full ${stage.color}`} />
              <div>
                <p className="text-xs text-gray-500">{stage.stage}</p>
                <p className="text-sm font-bold text-gray-900">{stage.count}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* All Opportunities */}
      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h3 className="text-sm font-bold text-gray-900">All Opportunities</h3>
        </div>
        <div className="divide-y divide-gray-50">
          {ALL_OPPORTUNITIES.map((opp) => {
            const Icon = opp.icon
            return (
              <div key={opp.id} className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50/50 transition-colors cursor-pointer group">
                <div className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
                  <Icon size={16} className="text-gray-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-xs font-mono font-bold text-teal-700">{opp.id}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${opp.typeColor}`}>{opp.type}</span>
                  </div>
                  <p className="text-sm font-medium text-gray-900 truncate">{opp.title}</p>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${stageStyles[opp.stage]}`}>{opp.stage}</span>
                  <span className="text-xs text-gray-400 hidden sm:inline">{opp.updated}</span>
                  <ArrowRight size={14} className="text-gray-300 group-hover:text-teal-500 transition-colors" />
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </SubpageLayout>
  )
}
