'use client'

import React, { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import {
  Ticket, Search, Filter, ChevronDown, ChevronUp, Users, MapPin,
  Clock, Building2, Shield, AlertCircle, CheckCircle, XCircle,
  Eye, EyeOff, UserPlus, UserMinus, FileText, DollarSign,
  Plus, RefreshCw, ArrowRight, MoreVertical, X, Send,
  MessageCircle, Clipboard, Globe, Zap, Calendar, Hash, Briefcase
} from 'lucide-react'

type TicketStatus = 'new' | 'under_review' | 'quotation_prepared' | 'quotation_sent' | 'awaiting_approval' | 'approved' | 'engineer_assigned' | 'in_progress' | 'completed_pending' | 'completed_approved' | 'cancelled'

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  new: { label: 'New', color: 'text-blue-700', bg: 'bg-blue-50' },
  under_review: { label: 'Under Review', color: 'text-amber-700', bg: 'bg-amber-50' },
  quotation_prepared: { label: 'Quote Ready', color: 'text-indigo-700', bg: 'bg-indigo-50' },
  quotation_sent: { label: 'Quote Sent', color: 'text-purple-700', bg: 'bg-purple-50' },
  awaiting_approval: { label: 'Awaiting Approval', color: 'text-orange-700', bg: 'bg-orange-50' },
  approved: { label: 'Approved', color: 'text-emerald-700', bg: 'bg-emerald-50' },
  engineer_assigned: { label: 'Engineer Assigned', color: 'text-teal-700', bg: 'bg-teal-50' },
  in_progress: { label: 'In Progress', color: 'text-cyan-700', bg: 'bg-cyan-50' },
  completed_pending: { label: 'Completed (Pending)', color: 'text-yellow-700', bg: 'bg-yellow-50' },
  completed_approved: { label: 'Completed', color: 'text-green-700', bg: 'bg-green-50' },
  cancelled: { label: 'Cancelled', color: 'text-red-700', bg: 'bg-red-50' },
}

const PRIORITY_CONFIG: Record<string, { label: string; color: string }> = {
  low: { label: 'Low', color: 'bg-gray-100 text-gray-600' },
  medium: { label: 'Medium', color: 'bg-blue-50 text-blue-600' },
  high: { label: 'High', color: 'bg-orange-50 text-orange-600' },
  critical: { label: 'Critical', color: 'bg-red-50 text-red-600' },
}

const SERVICE_TYPES = ['hourly', 'project', 'fte', 'msp', 'contract']

const STATUS_FLOW: Record<string, string[]> = {
  new: ['under_review', 'cancelled'],
  under_review: ['quotation_prepared', 'cancelled'],
  quotation_prepared: ['quotation_sent', 'cancelled'],
  quotation_sent: ['awaiting_approval', 'cancelled'],
  awaiting_approval: ['approved', 'cancelled'],
  approved: ['engineer_assigned'],
  engineer_assigned: ['in_progress'],
  in_progress: ['completed_pending'],
  completed_pending: ['completed_approved'],
  completed_approved: [],
  cancelled: [],
}

export default function TicketManagementPage() {
  const router = useRouter()
  const [tickets, setTickets] = useState<any[]>([])
  const [engineers, setEngineers] = useState<any[]>([])
  const [customers, setCustomers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterPriority, setFilterPriority] = useState('all')
  const [filterService, setFilterService] = useState('all')
  const [expandedTicket, setExpandedTicket] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'details' | 'assignment' | 'quotation' | 'notes' | 'audit'>('details')
  const [updating, setUpdating] = useState(false)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showAssignModal, setShowAssignModal] = useState<string | null>(null)
  const [noteText, setNoteText] = useState('')
  const [refreshing, setRefreshing] = useState(false)

  // Create ticket form
  const [newTicket, setNewTicket] = useState({
    title: '', description: '', service_type: 'hourly', country: '',
    site_location: '', priority: 'medium', sla_hours: '', client_id: '', internal_notes: '',
  })

  // Assign engineer form
  const [assignForm, setAssignForm] = useState({
    engineer_id: '', role: 'primary', task_scope: '', site_contact: '',
  })

  useEffect(() => {
    const currentUser = localStorage.getItem('currentUser')
    if (!currentUser) { router.push('/login'); return }
    const user = JSON.parse(currentUser)
    if (user.role !== 'admin') { router.push('/dashboard'); return }
    loadData()
  }, [router])

  const loadData = useCallback(async () => {
    try {
      const [tRes, eRes, cRes] = await Promise.allSettled([
        fetch('/api/admin/tickets'),
        fetch('/api/engineers'),
        fetch('/api/admin/customers'),
      ])

      if (tRes.status === 'fulfilled' && tRes.value.ok) {
        const d = await tRes.value.json()
        setTickets(d.tickets || [])
      }
      if (eRes.status === 'fulfilled' && eRes.value.ok) {
        const d = await eRes.value.json()
        setEngineers(d.engineers || [])
      }
      if (cRes.status === 'fulfilled' && cRes.value.ok) {
        const d = await cRes.value.json()
        setCustomers(d.customers || [])
      }
    } catch (err) {
      console.error('[v0] Error loading ticket data:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  const handleRefresh = async () => {
    setRefreshing(true)
    await loadData()
    setRefreshing(false)
  }

  const handleStatusChange = async (ticketId: string, status: string) => {
    setUpdating(true)
    try {
      await fetch('/api/admin/tickets', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticketId, action: 'update_status', status }),
      })
      setTickets(prev => prev.map(t => t.id === ticketId ? { ...t, status } : t))
    } catch (err) {
      console.error('[v0] Error:', err)
    } finally {
      setUpdating(false)
    }
  }

  const handleVisibilityChange = async (ticketId: string, visibility: string) => {
    setUpdating(true)
    try {
      await fetch('/api/admin/tickets', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticketId, action: 'update_visibility', visibility }),
      })
      setTickets(prev => prev.map(t => t.id === ticketId ? { ...t, visibility } : t))
    } catch (err) {
      console.error('[v0] Error:', err)
    } finally {
      setUpdating(false)
    }
  }

  const handleAssignEngineer = async (ticketId: string) => {
    if (!assignForm.engineer_id) return
    setUpdating(true)
    const eng = engineers.find(e => e.id === assignForm.engineer_id)
    try {
      await fetch('/api/admin/tickets', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticketId,
          action: 'assign_engineer',
          engineer_id: assignForm.engineer_id,
          role: assignForm.role,
          task_scope: assignForm.task_scope,
          site_contact: assignForm.site_contact,
          engineer_name: eng ? `${eng.firstName || eng.first_name} ${eng.lastName || eng.last_name}` : 'Unknown',
        }),
      })
      await loadData()
      setShowAssignModal(null)
      setAssignForm({ engineer_id: '', role: 'primary', task_scope: '', site_contact: '' })
    } catch (err) {
      console.error('[v0] Error:', err)
    } finally {
      setUpdating(false)
    }
  }

  const handleRemoveEngineer = async (ticketId: string, assignmentId: string) => {
    setUpdating(true)
    try {
      await fetch('/api/admin/tickets', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticketId, action: 'remove_engineer', assignment_id: assignmentId, reason: 'Removed by admin' }),
      })
      await loadData()
    } catch (err) {
      console.error('[v0] Error:', err)
    } finally {
      setUpdating(false)
    }
  }

  const handleAddNote = async (ticketId: string) => {
    if (!noteText.trim()) return
    setUpdating(true)
    try {
      await fetch('/api/admin/tickets', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticketId, action: 'add_internal_note', note: noteText }),
      })
      await loadData()
      setNoteText('')
    } catch (err) {
      console.error('[v0] Error:', err)
    } finally {
      setUpdating(false)
    }
  }

  const handleCreateTicket = async () => {
    if (!newTicket.title.trim()) return
    setUpdating(true)
    try {
      await fetch('/api/admin/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTicket),
      })
      await loadData()
      setShowCreateModal(false)
      setNewTicket({ title: '', description: '', service_type: 'hourly', country: '', site_location: '', priority: 'medium', sla_hours: '', client_id: '', internal_notes: '' })
    } catch (err) {
      console.error('[v0] Error:', err)
    } finally {
      setUpdating(false)
    }
  }

  const filtered = tickets
    .filter(t => filterStatus === 'all' || t.status === filterStatus)
    .filter(t => filterPriority === 'all' || t.priority === filterPriority)
    .filter(t => filterService === 'all' || t.service_type === filterService)
    .filter(t => {
      const s = searchTerm.toLowerCase()
      return !s ||
        t.ticket_number?.toLowerCase().includes(s) ||
        t.title?.toLowerCase().includes(s) ||
        t.company_name?.toLowerCase().includes(s) ||
        t.country?.toLowerCase().includes(s)
    })

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-500">Loading ticket management...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 lg:p-8 max-w-[1400px] mx-auto">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 text-sm text-gray-400 mb-1">
            <Shield size={14} /> <span>Admin Panel</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Ticket Management</h1>
          <p className="text-gray-500 mt-1">Manage tickets, assignments, quotations & lifecycle</p>
        </div>
        <div className="flex items-center gap-3 self-start lg:self-auto">
          <button onClick={handleRefresh} disabled={refreshing} className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-all disabled:opacity-50">
            <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} /> Refresh
          </button>
          <button onClick={() => setShowCreateModal(true)} className="flex items-center gap-2 px-4 py-2.5 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 transition-all">
            <Plus size={16} /> New Ticket
          </button>
        </div>
      </div>

      {/* Security Notice */}
      <div className="mb-6 p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-3">
        <Shield className="h-4 w-4 text-amber-600 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-amber-700">
          All tickets are <strong>PRIVATE</strong> by default. Engineers cannot see client requests unless explicitly assigned by admin. All assignment and visibility changes are audit-logged.
        </p>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-3 mb-6">
        {[
          { label: 'Total', count: tickets.length, active: filterStatus === 'all', onClick: () => setFilterStatus('all') },
          { label: 'New', count: tickets.filter(t => t.status === 'new').length, active: filterStatus === 'new', onClick: () => setFilterStatus('new') },
          { label: 'In Review', count: tickets.filter(t => ['under_review', 'quotation_prepared', 'quotation_sent', 'awaiting_approval'].includes(t.status)).length, active: filterStatus === 'under_review', onClick: () => setFilterStatus('under_review') },
          { label: 'Assigned', count: tickets.filter(t => ['engineer_assigned', 'in_progress'].includes(t.status)).length, active: filterStatus === 'engineer_assigned', onClick: () => setFilterStatus('engineer_assigned') },
          { label: 'Completed', count: tickets.filter(t => ['completed_pending', 'completed_approved'].includes(t.status)).length, active: filterStatus === 'completed_pending', onClick: () => setFilterStatus('completed_pending') },
          { label: 'Cancelled', count: tickets.filter(t => t.status === 'cancelled').length, active: filterStatus === 'cancelled', onClick: () => setFilterStatus('cancelled') },
        ].map(s => (
          <button key={s.label} onClick={s.onClick} className={`p-3 rounded-xl border text-left transition-all ${s.active ? 'bg-red-50 border-red-200 ring-1 ring-red-200' : 'bg-white border-gray-200 hover:border-gray-300'}`}>
            <p className="text-xl font-bold text-gray-900">{s.count}</p>
            <p className="text-[10px] text-gray-500">{s.label}</p>
          </button>
        ))}
      </div>

      {/* Search & Filters */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 mb-6">
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input type="text" placeholder="Search ticket #, title, company, country..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-300" />
          </div>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-red-500/20">
            <option value="all">All Statuses</option>
            {Object.entries(STATUS_CONFIG).map(([k, v]) => (
              <option key={k} value={k}>{v.label}</option>
            ))}
          </select>
          <select value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)}
            className="px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-red-500/20">
            <option value="all">All Priorities</option>
            {Object.entries(PRIORITY_CONFIG).map(([k, v]) => (
              <option key={k} value={k}>{v.label}</option>
            ))}
          </select>
          <select value={filterService} onChange={(e) => setFilterService(e.target.value)}
            className="px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-red-500/20">
            <option value="all">All Services</option>
            {SERVICE_TYPES.map(s => (
              <option key={s} value={s}>{s.toUpperCase()}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Ticket List */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center">
          <Ticket size={48} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-600 font-medium mb-1">No tickets found</p>
          <p className="text-sm text-gray-400">
            {searchTerm ? 'Try adjusting filters' : 'Create your first ticket'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((ticket) => {
            const sc = STATUS_CONFIG[ticket.status] || STATUS_CONFIG.new
            const pc = PRIORITY_CONFIG[ticket.priority] || PRIORITY_CONFIG.medium
            const isExpanded = expandedTicket === ticket.id
            const nextStatuses = STATUS_FLOW[ticket.status] || []

            return (
              <div key={ticket.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:border-gray-300 transition-all">
                {/* Ticket Row */}
                <div className="p-4 lg:p-5">
                  <div className="flex items-start gap-4">
                    {/* Left: ticket info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1.5">
                        <span className="text-xs font-mono text-gray-400">{ticket.ticket_number}</span>
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-medium ${sc.bg} ${sc.color}`}>
                          {sc.label}
                        </span>
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-medium ${pc.color}`}>
                          {pc.label}
                        </span>
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${ticket.visibility === 'internal' ? 'bg-gray-100 text-gray-600' : 'bg-teal-50 text-teal-600'}`}>
                          {ticket.visibility === 'internal' ? <EyeOff size={10} /> : <Eye size={10} />}
                          {ticket.visibility === 'internal' ? 'Internal' : 'Assigned'}
                        </span>
                      </div>
                      <h3 className="text-sm font-semibold text-gray-900 truncate">{ticket.title}</h3>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 mt-1.5">
                        {ticket.company_name && (
                          <span className="inline-flex items-center gap-1"><Building2 size={12} /> {ticket.company_name}</span>
                        )}
                        {ticket.country && (
                          <span className="inline-flex items-center gap-1"><MapPin size={12} /> {ticket.country}</span>
                        )}
                        <span className="inline-flex items-center gap-1"><Briefcase size={12} /> {(ticket.service_type || 'hourly').toUpperCase()}</span>
                        <span className="inline-flex items-center gap-1"><Calendar size={12} /> {new Date(ticket.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                      </div>
                    </div>

                    {/* Right: assignments + actions */}
                    <div className="flex items-center gap-3 flex-shrink-0">
                      {/* Assigned engineers indicators */}
                      {ticket.assignments?.length > 0 && (
                        <div className="flex items-center gap-1">
                          <div className="flex -space-x-2">
                            {ticket.assignments.slice(0, 3).map((a: any, i: number) => (
                              <div key={a.id || i} className="w-7 h-7 rounded-full bg-teal-100 border-2 border-white flex items-center justify-center text-[10px] font-bold text-teal-700" title={`${a.engineer_first_name} ${a.engineer_last_name}`}>
                                {a.engineer_first_name?.[0]}{a.engineer_last_name?.[0]}
                              </div>
                            ))}
                          </div>
                          {ticket.assignments.length > 3 && (
                            <span className="text-[10px] text-gray-400 ml-1">+{ticket.assignments.length - 3}</span>
                          )}
                        </div>
                      )}

                      {/* Status transition buttons */}
                      {nextStatuses.length > 0 && (
                        <div className="flex gap-1">
                          {nextStatuses.slice(0, 2).map(ns => (
                            <button key={ns} onClick={() => handleStatusChange(ticket.id, ns)} disabled={updating}
                              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-colors disabled:opacity-50 ${
                                ns === 'cancelled' ? 'bg-red-50 text-red-600 hover:bg-red-100' : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'
                              }`}>
                              {STATUS_CONFIG[ns]?.label || ns}
                            </button>
                          ))}
                        </div>
                      )}

                      <button onClick={() => { setExpandedTicket(isExpanded ? null : ticket.id); setActiveTab('details') }}
                        className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                        {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Expanded Panel */}
                {isExpanded && (
                  <div className="border-t border-gray-100">
                    {/* Tabs */}
                    <div className="flex border-b border-gray-100 px-5">
                      {(['details', 'assignment', 'quotation', 'notes', 'audit'] as const).map(tab => (
                        <button key={tab} onClick={() => setActiveTab(tab)}
                          className={`px-4 py-3 text-xs font-medium capitalize transition-colors border-b-2 ${
                            activeTab === tab ? 'border-red-500 text-red-600' : 'border-transparent text-gray-500 hover:text-gray-700'
                          }`}>
                          {tab}
                        </button>
                      ))}
                    </div>

                    <div className="p-5">
                      {/* Details Tab */}
                      {activeTab === 'details' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Ticket Details</h4>
                            <div className="space-y-3">
                              <div className="p-3 bg-gray-50 rounded-lg">
                                <p className="text-[10px] text-gray-500 mb-0.5">Description</p>
                                <p className="text-sm text-gray-700 whitespace-pre-wrap">{ticket.description || 'No description'}</p>
                              </div>
                              <div className="grid grid-cols-2 gap-3">
                                <div className="p-3 bg-gray-50 rounded-lg">
                                  <p className="text-[10px] text-gray-500 mb-0.5">Site Location</p>
                                  <p className="text-sm text-gray-700">{ticket.site_location || 'N/A'}</p>
                                </div>
                                <div className="p-3 bg-gray-50 rounded-lg">
                                  <p className="text-[10px] text-gray-500 mb-0.5">SLA</p>
                                  <p className="text-sm text-gray-700">{ticket.sla_hours ? `${ticket.sla_hours}h` : 'N/A'}</p>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div>
                            <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Actions</h4>
                            <div className="space-y-2">
                              {/* Visibility toggle */}
                              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                <div>
                                  <p className="text-xs font-medium text-gray-700">Visibility</p>
                                  <p className="text-[10px] text-gray-500">Control who can see this ticket</p>
                                </div>
                                <button onClick={() => handleVisibilityChange(ticket.id, ticket.visibility === 'internal' ? 'assigned' : 'internal')}
                                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                                    ticket.visibility === 'internal' ? 'bg-gray-200 text-gray-700 hover:bg-gray-300' : 'bg-teal-100 text-teal-700 hover:bg-teal-200'
                                  }`}>
                                  {ticket.visibility === 'internal' ? 'Make Visible' : 'Make Internal'}
                                </button>
                              </div>
                              {/* Status transitions */}
                              <div className="p-3 bg-gray-50 rounded-lg">
                                <p className="text-xs font-medium text-gray-700 mb-2">Status Transition</p>
                                <div className="flex flex-wrap gap-2">
                                  {nextStatuses.map(ns => (
                                    <button key={ns} onClick={() => handleStatusChange(ticket.id, ns)} disabled={updating}
                                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors disabled:opacity-50 ${
                                        ns === 'cancelled' ? 'bg-red-100 text-red-700 hover:bg-red-200' : 'bg-green-100 text-green-700 hover:bg-green-200'
                                      }`}>
                                      {STATUS_CONFIG[ns]?.label}
                                    </button>
                                  ))}
                                  {nextStatuses.length === 0 && (
                                    <p className="text-xs text-gray-400 italic">No further transitions available</p>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Assignment Tab */}
                      {activeTab === 'assignment' && (
                        <div>
                          <div className="flex items-center justify-between mb-4">
                            <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Engineer Assignments</h4>
                            <button onClick={() => setShowAssignModal(ticket.id)}
                              className="flex items-center gap-1.5 px-3 py-1.5 bg-red-600 text-white rounded-lg text-xs font-medium hover:bg-red-700 transition-colors">
                              <UserPlus size={14} /> Assign Engineer
                            </button>
                          </div>

                          {ticket.assignments?.length === 0 ? (
                            <div className="p-6 bg-gray-50 rounded-xl text-center">
                              <Users size={32} className="mx-auto text-gray-300 mb-2" />
                              <p className="text-sm text-gray-500">No engineers assigned yet</p>
                              <p className="text-xs text-gray-400 mt-1">Engineers only see assigned tickets - never browse client requests</p>
                            </div>
                          ) : (
                            <div className="space-y-3">
                              {ticket.assignments.map((a: any) => (
                                <div key={a.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                                  <div className="flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-lg bg-teal-100 flex items-center justify-center text-xs font-bold text-teal-700">
                                      {a.engineer_first_name?.[0]}{a.engineer_last_name?.[0]}
                                    </div>
                                    <div>
                                      <p className="text-sm font-medium text-gray-900">{a.engineer_first_name} {a.engineer_last_name}</p>
                                      <div className="flex items-center gap-2 text-[10px] text-gray-500">
                                        <span>{a.engineer_email}</span>
                                        <span className={`px-1.5 py-0.5 rounded text-[9px] font-medium ${a.role === 'primary' ? 'bg-blue-50 text-blue-600' : 'bg-gray-100 text-gray-500'}`}>
                                          {a.role}
                                        </span>
                                        <span className={`px-1.5 py-0.5 rounded text-[9px] font-medium ${
                                          a.status === 'checked_in' ? 'bg-green-50 text-green-600' :
                                          a.status === 'on_site' ? 'bg-cyan-50 text-cyan-600' :
                                          a.status === 'completed' ? 'bg-emerald-50 text-emerald-600' :
                                          'bg-amber-50 text-amber-600'
                                        }`}>
                                          {a.status}
                                        </span>
                                      </div>
                                    </div>
                                  </div>
                                  <button onClick={() => handleRemoveEngineer(ticket.id, a.id)} disabled={updating}
                                    className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50">
                                    <UserMinus size={16} />
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Quotation Tab */}
                      {activeTab === 'quotation' && (
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div className="p-3 bg-gray-50 rounded-lg">
                              <p className="text-[10px] text-gray-500 mb-0.5">Amount</p>
                              <p className="text-lg font-bold text-gray-900">
                                {ticket.quotation_amount ? `${ticket.quotation_currency || 'USD'} ${Number(ticket.quotation_amount).toLocaleString()}` : 'Not set'}
                              </p>
                            </div>
                            <div className="p-3 bg-gray-50 rounded-lg">
                              <p className="text-[10px] text-gray-500 mb-0.5">Status</p>
                              <p className="text-sm text-gray-700">{sc.label}</p>
                            </div>
                          </div>
                          {ticket.quotation_notes && (
                            <div className="p-3 bg-gray-50 rounded-lg">
                              <p className="text-[10px] text-gray-500 mb-0.5">Quotation Notes</p>
                              <p className="text-sm text-gray-700 whitespace-pre-wrap">{ticket.quotation_notes}</p>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Internal Notes Tab */}
                      {activeTab === 'notes' && (
                        <div>
                          <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                            <p className="text-xs text-amber-700 flex items-center gap-1.5">
                              <EyeOff size={12} /> Internal notes are NOT visible to engineers or clients
                            </p>
                          </div>
                          {ticket.internal_notes && (
                            <div className="p-3 bg-gray-50 rounded-lg mb-4">
                              <p className="text-sm text-gray-700 whitespace-pre-wrap">{ticket.internal_notes}</p>
                            </div>
                          )}
                          <div className="flex gap-2">
                            <input type="text" value={noteText} onChange={(e) => setNoteText(e.target.value)} placeholder="Add internal note..."
                              className="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500/20" />
                            <button onClick={() => handleAddNote(ticket.id)} disabled={updating || !noteText.trim()}
                              className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 disabled:opacity-50 transition-colors">
                              Add
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Audit Tab */}
                      {activeTab === 'audit' && (
                        <div className="text-center py-6">
                          <Clipboard size={32} className="mx-auto text-gray-300 mb-2" />
                          <p className="text-sm text-gray-500">Audit log is tracked in the database</p>
                          <p className="text-xs text-gray-400 mt-1">All status changes, assignments, and visibility changes are logged with timestamps</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      <div className="mt-6 text-sm text-gray-400 text-center">
        Showing {filtered.length} of {tickets.length} tickets
      </div>

      {/* Create Ticket Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-900">Create New Ticket</h3>
              <button onClick={() => setShowCreateModal(false)} className="p-1 hover:bg-gray-100 rounded-lg"><X size={20} className="text-gray-400" /></button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">Title *</label>
                <input type="text" value={newTicket.title} onChange={(e) => setNewTicket(p => ({ ...p, title: e.target.value }))}
                  className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-red-500/20" placeholder="Ticket title" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">Description</label>
                <textarea value={newTicket.description} onChange={(e) => setNewTicket(p => ({ ...p, description: e.target.value }))} rows={3}
                  className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-red-500/20 resize-none" placeholder="Describe the request" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1 block">Client</label>
                  <select value={newTicket.client_id} onChange={(e) => setNewTicket(p => ({ ...p, client_id: e.target.value }))}
                    className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-red-500/20">
                    <option value="">No client</option>
                    {customers.map(c => (
                      <option key={c.id} value={c.id}>{c.company_name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1 block">Service Type</label>
                  <select value={newTicket.service_type} onChange={(e) => setNewTicket(p => ({ ...p, service_type: e.target.value }))}
                    className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-red-500/20">
                    {SERVICE_TYPES.map(s => <option key={s} value={s}>{s.toUpperCase()}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1 block">Country</label>
                  <input type="text" value={newTicket.country} onChange={(e) => setNewTicket(p => ({ ...p, country: e.target.value }))}
                    className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-red-500/20" placeholder="Country" />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-600 mb-1 block">Priority</label>
                  <select value={newTicket.priority} onChange={(e) => setNewTicket(p => ({ ...p, priority: e.target.value }))}
                    className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-red-500/20">
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">Site Location</label>
                <input type="text" value={newTicket.site_location} onChange={(e) => setNewTicket(p => ({ ...p, site_location: e.target.value }))}
                  className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-red-500/20" placeholder="Site address" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">Internal Notes</label>
                <textarea value={newTicket.internal_notes} onChange={(e) => setNewTicket(p => ({ ...p, internal_notes: e.target.value }))} rows={2}
                  className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-red-500/20 resize-none" placeholder="Internal notes (not visible to engineers/clients)" />
              </div>
            </div>
            <div className="flex gap-3 p-5 border-t border-gray-100">
              <button onClick={() => setShowCreateModal(false)} className="flex-1 px-4 py-2.5 bg-gray-100 text-gray-600 rounded-lg font-medium hover:bg-gray-200 transition-colors">Cancel</button>
              <button onClick={handleCreateTicket} disabled={updating || !newTicket.title.trim()} className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 disabled:opacity-50 transition-colors">Create Ticket</button>
            </div>
          </div>
        </div>
      )}

      {/* Assign Engineer Modal */}
      {showAssignModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-900">Assign Engineer</h3>
              <button onClick={() => setShowAssignModal(null)} className="p-1 hover:bg-gray-100 rounded-lg"><X size={20} className="text-gray-400" /></button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">Select Engineer *</label>
                <select value={assignForm.engineer_id} onChange={(e) => setAssignForm(p => ({ ...p, engineer_id: e.target.value }))}
                  className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-red-500/20">
                  <option value="">Choose an engineer...</option>
                  {engineers.map(e => (
                    <option key={e.id} value={e.id}>
                      {e.firstName || e.first_name} {e.lastName || e.last_name} - {e.country || 'No location'}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">Role</label>
                <select value={assignForm.role} onChange={(e) => setAssignForm(p => ({ ...p, role: e.target.value }))}
                  className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-red-500/20">
                  <option value="primary">Primary</option>
                  <option value="secondary">Secondary</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">Task Scope (visible to engineer)</label>
                <textarea value={assignForm.task_scope} onChange={(e) => setAssignForm(p => ({ ...p, task_scope: e.target.value }))} rows={2}
                  className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-red-500/20 resize-none" placeholder="Describe the task..." />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 mb-1 block">Site Contact (visible to engineer)</label>
                <input type="text" value={assignForm.site_contact} onChange={(e) => setAssignForm(p => ({ ...p, site_contact: e.target.value }))}
                  className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-red-500/20" placeholder="Contact person on site" />
              </div>
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
                <p className="text-xs text-amber-700">Engineer will only see: assigned ticket, task scope, and site contact. No pricing, client contracts, or negotiations are visible.</p>
              </div>
            </div>
            <div className="flex gap-3 p-5 border-t border-gray-100">
              <button onClick={() => setShowAssignModal(null)} className="flex-1 px-4 py-2.5 bg-gray-100 text-gray-600 rounded-lg font-medium hover:bg-gray-200 transition-colors">Cancel</button>
              <button onClick={() => handleAssignEngineer(showAssignModal)} disabled={updating || !assignForm.engineer_id}
                className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 disabled:opacity-50 transition-colors">Assign</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
