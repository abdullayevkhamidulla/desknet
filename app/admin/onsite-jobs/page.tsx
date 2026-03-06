'use client'

import React, { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import {
  MapPin, Search, Clock, CheckCircle, AlertTriangle, User,
  RefreshCw, Upload, MessageCircle, ArrowUpRight, Calendar,
  Building2, Globe, Activity
} from 'lucide-react'

interface OnsiteJob {
  id: string
  ticket_number: string
  title: string
  client_name: string
  country: string
  site_location: string
  status: string
  priority: string
  engineer_name: string | null
  engineer_id: string | null
  checked_in_at: string | null
  checked_out_at: string | null
  assignment_status: string | null
  created_at: string
}

export default function OnsiteJobsPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [jobs, setJobs] = useState<OnsiteJob[]>([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedJob, setSelectedJob] = useState<OnsiteJob | null>(null)
  const [updateForm, setUpdateForm] = useState({ note: '', action: '' })

  useEffect(() => {
    const currentUser = localStorage.getItem('currentUser')
    if (!currentUser) { router.push('/login'); return }
    const user = JSON.parse(currentUser)
    if (user.role !== 'admin') { router.push('/dashboard'); return }
    loadJobs()
  }, [router])

  const loadJobs = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/tickets')
      if (res.ok) {
        const data = await res.json()
        const onsiteTickets = (data.tickets || []).filter((t: any) =>
          ['engineer_assigned', 'in_progress', 'on_site'].includes(t.status)
        )
        setJobs(onsiteTickets)
      }
    } catch (e) { console.error('Failed to load jobs', e) }
    setLoading(false)
  }, [])

  const handleProgressUpdate = async (job: OnsiteJob, action: string) => {
    try {
      const statusMap: Record<string, string> = {
        'check_in': 'in_progress',
        'escalate': 'escalated',
        'complete': 'completed',
      }
      await fetch('/api/admin/tickets', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticketId: job.id,
          updates: { status: statusMap[action] || job.status }
        })
      })
      setSelectedJob(null)
      loadJobs()
    } catch (e) { console.error('Failed to update job', e) }
  }

  const filtered = jobs.filter(j => {
    const matchSearch = !search || j.title?.toLowerCase().includes(search.toLowerCase()) ||
      j.ticket_number?.toLowerCase().includes(search.toLowerCase()) ||
      j.client_name?.toLowerCase().includes(search.toLowerCase()) ||
      j.engineer_name?.toLowerCase().includes(search.toLowerCase())
    const matchStatus = statusFilter === 'all' || j.status === statusFilter
    return matchSearch && matchStatus
  })

  const counts = {
    all: jobs.length,
    engineer_assigned: jobs.filter(j => j.status === 'engineer_assigned').length,
    in_progress: jobs.filter(j => j.status === 'in_progress').length,
    on_site: jobs.filter(j => j.status === 'on_site').length,
  }

  if (loading) return <div className="p-8 flex items-center justify-center min-h-screen"><RefreshCw className="animate-spin text-gray-400" size={32} /></div>

  return (
    <div className="p-4 lg:p-8 max-w-[1400px] mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">On-Site Jobs</h1>
          <p className="text-sm text-gray-500 mt-1">Monitor live jobs, engineer check-ins, and progress updates</p>
        </div>
        <button onClick={() => loadJobs()} className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* Live Status Cards */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Assigned', count: counts.engineer_assigned, icon: User, color: 'text-blue-600 bg-blue-50' },
          { label: 'In Progress', count: counts.in_progress, icon: Activity, color: 'text-amber-600 bg-amber-50' },
          { label: 'On Site', count: counts.on_site, icon: MapPin, color: 'text-green-600 bg-green-50' },
        ].map((card) => (
          <div key={card.label} className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${card.color}`}>
                <card.icon size={18} />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{card.count}</p>
                <p className="text-xs text-gray-500">{card.label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by ticket, client, or engineer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-400"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-red-500/20"
          >
            <option value="all">All ({counts.all})</option>
            <option value="engineer_assigned">Assigned ({counts.engineer_assigned})</option>
            <option value="in_progress">In Progress ({counts.in_progress})</option>
            <option value="on_site">On Site ({counts.on_site})</option>
          </select>
        </div>
      </div>

      {/* Jobs List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
            <MapPin size={40} className="mx-auto text-gray-300 mb-3" />
            <p className="text-gray-500 text-sm">No active on-site jobs</p>
          </div>
        ) : filtered.map((job) => (
          <div key={job.id} className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-sm transition-shadow">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-mono text-gray-400">{job.ticket_number}</span>
                  <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                    job.status === 'in_progress' ? 'bg-amber-50 text-amber-700' :
                    job.status === 'on_site' ? 'bg-green-50 text-green-700' :
                    'bg-blue-50 text-blue-700'
                  }`}>
                    {job.status?.replace(/_/g, ' ')}
                  </span>
                  {job.priority === 'critical' && <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-semibold bg-red-50 text-red-700">CRITICAL</span>}
                </div>
                <h3 className="text-sm font-semibold text-gray-900 mb-1">{job.title}</h3>
                <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500">
                  <span className="flex items-center gap-1"><Building2 size={12} /> {job.client_name || 'N/A'}</span>
                  <span className="flex items-center gap-1"><Globe size={12} /> {job.country || 'N/A'}</span>
                  <span className="flex items-center gap-1"><MapPin size={12} /> {job.site_location || 'N/A'}</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                {/* Engineer Info */}
                <div className="flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-lg">
                  <div className="w-7 h-7 rounded-full bg-gray-200 flex items-center justify-center">
                    <User size={14} className="text-gray-500" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-900">{job.engineer_name || 'Unassigned'}</p>
                    {job.checked_in_at && (
                      <p className="text-[10px] text-green-600 flex items-center gap-1">
                        <CheckCircle size={10} /> Checked in {new Date(job.checked_in_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1">
                  {job.status === 'engineer_assigned' && (
                    <button onClick={() => handleProgressUpdate(job, 'check_in')} className="px-3 py-1.5 bg-green-600 text-white rounded-lg text-xs font-medium hover:bg-green-700 transition-colors">Check In</button>
                  )}
                  {job.status === 'in_progress' && (
                    <>
                      <button onClick={() => handleProgressUpdate(job, 'complete')} className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-medium hover:bg-blue-700 transition-colors">Complete</button>
                      <button onClick={() => handleProgressUpdate(job, 'escalate')} className="px-3 py-1.5 bg-amber-50 text-amber-700 rounded-lg text-xs font-medium hover:bg-amber-100 transition-colors flex items-center gap-1">
                        <AlertTriangle size={12} /> Escalate
                      </button>
                    </>
                  )}
                  <button onClick={() => router.push(`/admin/tickets?id=${job.id}`)} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
                    <ArrowUpRight size={14} className="text-gray-400" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
