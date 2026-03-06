'use client'

import React, { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import {
  CheckCircle, Search, Clock, Lock, Star, FileText,
  RefreshCw, Building2, Globe, User, DollarSign,
  ArrowUpRight, ThumbsUp, MessageCircle
} from 'lucide-react'

interface CompletedJob {
  id: string
  ticket_number: string
  title: string
  client_name: string
  country: string
  status: string
  engineer_name: string | null
  quotation_amount: number | null
  quotation_currency: string | null
  completed_at: string | null
  updated_at: string
  internal_notes: string | null
}

export default function CompletedJobsPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [jobs, setJobs] = useState<CompletedJob[]>([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')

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
        const completed = (data.tickets || []).filter((t: any) =>
          ['completed', 'client_approved', 'locked_for_billing', 'billed'].includes(t.status)
        )
        setJobs(completed)
      }
    } catch (e) { console.error('Failed to load', e) }
    setLoading(false)
  }, [])

  const handleAction = async (job: CompletedJob, action: string) => {
    const statusMap: Record<string, string> = {
      'mark_complete': 'completed',
      'request_approval': 'client_approved',
      'lock_billing': 'locked_for_billing',
    }
    try {
      await fetch('/api/admin/tickets', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticketId: job.id, updates: { status: statusMap[action] || job.status } })
      })
      loadJobs()
    } catch (e) { console.error('Failed to update', e) }
  }

  const filtered = jobs.filter(j => {
    const matchSearch = !search || j.title?.toLowerCase().includes(search.toLowerCase()) ||
      j.ticket_number?.toLowerCase().includes(search.toLowerCase()) ||
      j.client_name?.toLowerCase().includes(search.toLowerCase())
    const matchFilter = filter === 'all' || j.status === filter
    return matchSearch && matchFilter
  })

  const counts = {
    all: jobs.length,
    completed: jobs.filter(j => j.status === 'completed').length,
    client_approved: jobs.filter(j => j.status === 'client_approved').length,
    locked_for_billing: jobs.filter(j => j.status === 'locked_for_billing').length,
    billed: jobs.filter(j => j.status === 'billed').length,
  }

  if (loading) return <div className="p-8 flex items-center justify-center min-h-screen"><RefreshCw className="animate-spin text-gray-400" size={32} /></div>

  return (
    <div className="p-4 lg:p-8 max-w-[1400px] mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Completed Jobs</h1>
          <p className="text-sm text-gray-500 mt-1">Review completions, request client approval, and lock for billing</p>
        </div>
        <button onClick={() => loadJobs()} className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Completed', count: counts.completed, icon: CheckCircle, color: 'text-green-600 bg-green-50' },
          { label: 'Client Approved', count: counts.client_approved, icon: ThumbsUp, color: 'text-blue-600 bg-blue-50' },
          { label: 'Locked for Billing', count: counts.locked_for_billing, icon: Lock, color: 'text-purple-600 bg-purple-50' },
          { label: 'Billed', count: counts.billed, icon: DollarSign, color: 'text-emerald-600 bg-emerald-50' },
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
              placeholder="Search completed jobs..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-400"
            />
          </div>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-red-500/20"
          >
            <option value="all">All ({counts.all})</option>
            <option value="completed">Completed ({counts.completed})</option>
            <option value="client_approved">Client Approved ({counts.client_approved})</option>
            <option value="locked_for_billing">Locked for Billing ({counts.locked_for_billing})</option>
            <option value="billed">Billed ({counts.billed})</option>
          </select>
        </div>
      </div>

      {/* Jobs Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Ticket</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Client</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Engineer</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Amount</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-12 text-center text-gray-400 text-sm">No completed jobs found</td></tr>
              ) : filtered.map((job) => (
                <tr key={job.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <p className="text-sm font-medium text-gray-900">{job.ticket_number || 'N/A'}</p>
                    <p className="text-xs text-gray-500 truncate max-w-[200px]">{job.title}</p>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Building2 size={14} className="text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-700">{job.client_name || 'N/A'}</p>
                        <p className="text-xs text-gray-400">{job.country}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <User size={14} className="text-gray-400" />
                      <span className="text-sm text-gray-700">{job.engineer_name || 'N/A'}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {job.quotation_amount ? (
                      <span className="text-sm font-semibold text-gray-900">{job.quotation_currency || 'USD'} {Number(job.quotation_amount).toLocaleString()}</span>
                    ) : (
                      <span className="text-sm text-gray-400">-</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${
                      job.status === 'completed' ? 'bg-green-50 text-green-700' :
                      job.status === 'client_approved' ? 'bg-blue-50 text-blue-700' :
                      job.status === 'locked_for_billing' ? 'bg-purple-50 text-purple-700' :
                      'bg-emerald-50 text-emerald-700'
                    }`}>
                      {job.status?.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      {job.status === 'completed' && (
                        <button onClick={() => handleAction(job, 'request_approval')} className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-medium hover:bg-blue-700 transition-colors">Request Approval</button>
                      )}
                      {job.status === 'client_approved' && (
                        <button onClick={() => handleAction(job, 'lock_billing')} className="px-3 py-1.5 bg-purple-600 text-white rounded-lg text-xs font-medium hover:bg-purple-700 transition-colors flex items-center gap-1">
                          <Lock size={12} /> Lock for Billing
                        </button>
                      )}
                      <button onClick={() => router.push(`/admin/tickets?id=${job.id}`)} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
                        <ArrowUpRight size={14} className="text-gray-400" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
