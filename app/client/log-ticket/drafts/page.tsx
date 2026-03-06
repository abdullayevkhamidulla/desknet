'use client'

import SubpageLayout from '@/components/subpage-layout'
import { FileText, Clock, Trash2, ChevronRight, TicketPlus } from 'lucide-react'
import Link from 'next/link'

const DRAFTS = [
  { id: '1', title: 'Network Switch Replacement - Floor 3', type: 'Dispatch', created: '2026-02-06', lastEdited: '2 hours ago', progress: 60 },
  { id: '2', title: 'CCTV Maintenance - Warehouse B', type: 'Half-Day Support', created: '2026-02-04', lastEdited: '2 days ago', progress: 30 },
  { id: '3', title: 'Server Room Temperature Monitoring', type: 'Project', created: '2026-02-01', lastEdited: '6 days ago', progress: 85 },
]

export default function TicketDraftsPage() {
  return (
    <SubpageLayout
      title="Saved Drafts"
      description="Resume incomplete ticket submissions that were saved as drafts"
      icon={FileText}
      parentHref="/client/log-ticket"
      parentLabel="Log a Ticket"
    >
      {DRAFTS.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-12 text-center">
          <FileText size={48} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No saved drafts</h3>
          <p className="text-gray-500 mb-6">Partially completed tickets will appear here.</p>
          <Link
            href="/client/log-ticket"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-teal-600 text-white rounded-lg font-medium hover:bg-teal-700 transition-colors"
          >
            <TicketPlus size={18} />
            Log a New Ticket
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {DRAFTS.map((draft) => (
            <div key={draft.id} className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 hover:border-teal-300 transition-all group">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center flex-shrink-0">
                  <FileText size={18} className="text-amber-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-gray-900 truncate">{draft.title}</h3>
                  <p className="text-xs text-gray-500">
                    {draft.type} &middot; Created {draft.created} &middot; <Clock size={10} className="inline" /> Edited {draft.lastEdited}
                  </p>
                  <div className="mt-2 w-full max-w-xs h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-teal-500 rounded-full" style={{ width: `${draft.progress}%` }} />
                  </div>
                  <p className="text-xs text-gray-400 mt-1">{draft.progress}% complete</p>
                </div>
                <div className="flex items-center gap-2">
                  <button className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100">
                    <Trash2 size={16} />
                  </button>
                  <Link
                    href="/client/log-ticket"
                    className="flex items-center gap-1 px-3 py-1.5 bg-teal-600 text-white rounded-lg text-xs font-semibold hover:bg-teal-700 transition-colors"
                  >
                    Resume <ChevronRight size={14} />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </SubpageLayout>
  )
}
