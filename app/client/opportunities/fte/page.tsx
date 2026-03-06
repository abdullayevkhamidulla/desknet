'use client'

import React, { useState } from 'react'
import SubpageLayout from '@/components/subpage-layout'
import { UserCog, Plus, MapPin, Briefcase, Star, Clock, CheckCircle, Users } from 'lucide-react'

const FTE_REQUESTS = [
  { id: 'FTE-008', role: 'Senior Network Engineer', location: 'Lagos, Nigeria', skills: ['Cisco', 'Juniper', 'SD-WAN'], status: 'active', startDate: '2026-01-15', engineer: 'Ibrahim O.', rating: 4.8 },
  { id: 'FTE-007', role: 'Systems Administrator', location: 'Nairobi, Kenya', skills: ['Windows Server', 'Azure', 'VMware'], status: 'interviewing', startDate: 'TBD', engineer: 'Pending', rating: null },
  { id: 'FTE-006', role: 'Desktop Support Technician', location: 'Johannesburg, SA', skills: ['Windows 11', 'M365', 'SCCM'], status: 'active', startDate: '2025-09-01', engineer: 'Thabo N.', rating: 4.6 },
  { id: 'FTE-005', role: 'Security Analyst', location: 'Accra, Ghana', skills: ['SIEM', 'Firewall', 'Penetration Testing'], status: 'completed', startDate: '2025-03-01', engineer: 'Ama D.', rating: 4.9 },
]

const statusStyles: Record<string, { label: string; classes: string }> = {
  active: { label: 'Active', classes: 'bg-emerald-100 text-emerald-700' },
  interviewing: { label: 'Interviewing', classes: 'bg-blue-100 text-blue-700' },
  completed: { label: 'Completed', classes: 'bg-gray-100 text-gray-500' },
  pending: { label: 'Pending', classes: 'bg-amber-100 text-amber-700' },
}

export default function FTEPage() {
  const [showForm, setShowForm] = useState(false)

  return (
    <SubpageLayout title="FTE / Dedicated Engineer Requests" description="Request a full-time equivalent dedicated engineer for continuous support" icon={UserCog} parentHref="/client/opportunities" parentLabel="Opportunities">
      <div className="flex justify-end mb-5">
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 px-4 py-2.5 bg-teal-600 text-white rounded-lg text-sm font-medium hover:bg-teal-700 transition-colors">
          <Plus size={16} />
          Request FTE
        </button>
      </div>

      {showForm && (
        <div className="bg-white border border-gray-200 rounded-2xl p-6 mb-6 shadow-sm">
          <h3 className="text-sm font-bold text-gray-900 mb-4">Request a Dedicated Engineer</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Role Title</label>
              <input type="text" placeholder="e.g. Senior Network Engineer" className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-400" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Location</label>
              <input type="text" placeholder="City, Country" className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-400" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Required Skills</label>
              <input type="text" placeholder="e.g. Cisco, Azure, VMware" className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-400" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Duration</label>
              <select className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-400">
                <option>3 months</option>
                <option>6 months</option>
                <option>12 months</option>
                <option>Indefinite</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <button onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 transition-colors">Cancel</button>
            <button className="px-5 py-2 bg-teal-600 text-white text-sm font-medium rounded-lg hover:bg-teal-700 transition-colors">Submit Request</button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {FTE_REQUESTS.map((req) => {
          const s = statusStyles[req.status]
          return (
            <div key={req.id} className="bg-white border border-gray-200 rounded-xl p-5 hover:border-teal-200 hover:shadow-sm transition-all">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-sm font-mono font-bold text-teal-700">{req.id}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${s.classes}`}>{s.label}</span>
                  </div>
                  <h4 className="text-sm font-semibold text-gray-900 mb-2">{req.role}</h4>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500 mb-2">
                    <span className="flex items-center gap-1"><MapPin size={12} className="text-gray-400" />{req.location}</span>
                    <span className="flex items-center gap-1"><Clock size={12} className="text-gray-400" />Since: {req.startDate}</span>
                    <span className="flex items-center gap-1"><Users size={12} className="text-gray-400" />{req.engineer}</span>
                    {req.rating && <span className="flex items-center gap-1"><Star size={12} className="text-amber-400 fill-amber-400" />{req.rating}</span>}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {req.skills.map((skill) => (
                      <span key={skill} className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded-md text-[11px] font-medium">{skill}</span>
                    ))}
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
