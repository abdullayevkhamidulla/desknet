'use client'

import React, { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Users, FileText, TrendingUp, Globe, Activity, BarChart3,
  AlertCircle, CheckCircle, Clock, ArrowUpRight, Briefcase,
  MessageCircle, Newspaper, Building2, RefreshCw, Ticket,
  Shield, DollarSign, UserCheck, MapPin, Calendar, Filter,
  ChevronDown, Eye, ArrowRight
} from 'lucide-react'

interface DashboardStats {
  totalEngineers: number
  completeProfiles: number
  cvsUploaded: number
  countries: number
  thisWeek: number
  pendingCustomers: number
  totalCustomers: number
  activeTickets: number
  ticketsAwaitingQuotation: number
  ticketsAwaitingApproval: number
  onSiteJobs: number
  completedPendingBilling: number
  engineersAvailable: number
  engineersAssigned: number
  unreadMessages: number
  totalTickets: number
  newTickets: number
}

interface RecentActivity {
  type: string
  label: string
  time: string
  status: string
  link: string
}

export default function AdminDashboard() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [stats, setStats] = useState<DashboardStats>({
    totalEngineers: 0, completeProfiles: 0, cvsUploaded: 0, countries: 0,
    thisWeek: 0, pendingCustomers: 0, totalCustomers: 0, activeTickets: 0,
    ticketsAwaitingQuotation: 0, ticketsAwaitingApproval: 0, onSiteJobs: 0,
    completedPendingBilling: 0, engineersAvailable: 0, engineersAssigned: 0,
    unreadMessages: 0, totalTickets: 0, newTickets: 0,
  })
  const [recentTickets, setRecentTickets] = useState<any[]>([])
  const [recentCustomers, setRecentCustomers] = useState<any[]>([])
  const [filterCountry, setFilterCountry] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')
  const [dbStatus, setDbStatus] = useState<'connected' | 'not-configured' | 'unknown'>('unknown')

  useEffect(() => {
    const currentUser = localStorage.getItem('currentUser')
    if (!currentUser) { router.push('/login'); return }
    const user = JSON.parse(currentUser)
    if (user.role !== 'admin') { router.push('/dashboard'); return }
    loadAllData()
  }, [router])

  const loadAllData = useCallback(async () => {
    try {
      const [engRes, ticketRes, custRes] = await Promise.allSettled([
        fetch('/api/engineers'),
        fetch('/api/admin/tickets'),
        fetch('/api/admin/customers'),
      ])

      let engineers: any[] = []
      let tickets: any[] = []
      let customers: any[] = []

      if (engRes.status === 'fulfilled' && engRes.value.ok) {
        const data = await engRes.value.json()
        engineers = data.engineers || []
      }
      if (ticketRes.status === 'fulfilled' && ticketRes.value.ok) {
        const data = await ticketRes.value.json()
        tickets = data.tickets || []
      }
      if (custRes.status === 'fulfilled' && custRes.value.ok) {
        const data = await custRes.value.json()
        customers = data.customers || []
      }

      const weekAgo = new Date()
      weekAgo.setDate(weekAgo.getDate() - 7)

      const assignedEngIds = new Set<string>()
      for (const t of tickets) {
        for (const a of (t.assignments || [])) {
          if (a.status !== 'removed') assignedEngIds.add(a.engineer_id)
        }
      }

      setStats({
        totalEngineers: engineers.length,
        completeProfiles: engineers.filter((u: any) => u.title && u.skills && u.bio).length,
        cvsUploaded: engineers.filter((u: any) => u.cvFile || u.cv_file).length,
        countries: new Set(engineers.map((u: any) => u.country).filter(Boolean)).size,
        thisWeek: engineers.filter((u: any) => new Date(u.createdAt || u.created_at) > weekAgo).length,
        pendingCustomers: customers.filter((c: any) => (c.status || c.account_status) === 'pending' || (!c.status && !c.account_status)).length,
        totalCustomers: customers.length,
        activeTickets: tickets.filter((t: any) => !['completed_approved', 'cancelled'].includes(t.status)).length,
        ticketsAwaitingQuotation: tickets.filter((t: any) => ['new', 'under_review'].includes(t.status)).length,
        ticketsAwaitingApproval: tickets.filter((t: any) => t.status === 'awaiting_approval').length,
        onSiteJobs: tickets.filter((t: any) => t.status === 'in_progress').length,
        completedPendingBilling: tickets.filter((t: any) => t.status === 'completed_pending').length,
        engineersAvailable: engineers.length - assignedEngIds.size,
        engineersAssigned: assignedEngIds.size,
        unreadMessages: 0,
        totalTickets: tickets.length,
        newTickets: tickets.filter((t: any) => t.status === 'new').length,
      })

      setRecentTickets(tickets.slice(0, 5))
      setRecentCustomers(customers.slice(0, 5))
      setDbStatus(engineers.length > 0 || tickets.length > 0 || customers.length > 0 ? 'connected' : 'unknown')
    } catch {
      setDbStatus('not-configured')
    } finally {
      setLoading(false)
    }
  }, [])

  const handleRefresh = async () => {
    setRefreshing(true)
    await loadAllData()
    setRefreshing(false)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 border-4 border-red-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-500">Loading admin dashboard...</p>
        </div>
      </div>
    )
  }

  const statusLabels: Record<string, string> = {
    new: 'New', under_review: 'Under Review', quotation_prepared: 'Quote Ready',
    quotation_sent: 'Quote Sent', awaiting_approval: 'Awaiting Approval',
    approved: 'Approved', engineer_assigned: 'Assigned', in_progress: 'In Progress',
    completed_pending: 'Pending Completion', completed_approved: 'Completed', cancelled: 'Cancelled',
  }

  const statusColors: Record<string, string> = {
    new: 'bg-blue-50 text-blue-700', under_review: 'bg-amber-50 text-amber-700',
    quotation_prepared: 'bg-indigo-50 text-indigo-700', quotation_sent: 'bg-purple-50 text-purple-700',
    awaiting_approval: 'bg-orange-50 text-orange-700', approved: 'bg-emerald-50 text-emerald-700',
    engineer_assigned: 'bg-teal-50 text-teal-700', in_progress: 'bg-cyan-50 text-cyan-700',
    completed_pending: 'bg-yellow-50 text-yellow-700', completed_approved: 'bg-green-50 text-green-700',
    cancelled: 'bg-red-50 text-red-700',
  }

  const overviewWidgets = [
    { label: 'New Customer Registrations', value: stats.pendingCustomers, icon: Building2, color: 'bg-blue-50 text-blue-600 border-blue-100', href: '/admin/customers', alert: stats.pendingCustomers > 0 },
    { label: 'Active Tickets', value: stats.activeTickets, icon: Ticket, color: 'bg-emerald-50 text-emerald-600 border-emerald-100', href: '/admin/tickets' },
    { label: 'Awaiting Quotation', value: stats.ticketsAwaitingQuotation, icon: FileText, color: 'bg-amber-50 text-amber-600 border-amber-100', href: '/admin/tickets', alert: stats.ticketsAwaitingQuotation > 0 },
    { label: 'Awaiting Client Approval', value: stats.ticketsAwaitingApproval, icon: Clock, color: 'bg-orange-50 text-orange-600 border-orange-100', href: '/admin/tickets' },
    { label: 'On-Site Jobs (Live)', value: stats.onSiteJobs, icon: MapPin, color: 'bg-cyan-50 text-cyan-600 border-cyan-100', href: '/admin/tickets' },
    { label: 'Completed (Pending Billing)', value: stats.completedPendingBilling, icon: DollarSign, color: 'bg-purple-50 text-purple-600 border-purple-100', href: '/admin/tickets' },
    { label: 'Engineers Available', value: stats.engineersAvailable, icon: UserCheck, color: 'bg-green-50 text-green-600 border-green-100', href: '/admin/engineers' },
    { label: 'Engineers Assigned', value: stats.engineersAssigned, icon: Users, color: 'bg-teal-50 text-teal-600 border-teal-100', href: '/admin/engineers' },
  ]

  return (
    <div className="p-6 lg:p-8 max-w-[1400px] mx-auto">
      {/* DB Warning */}
      {dbStatus === 'not-configured' && (
        <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-xl flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-yellow-800 text-sm font-medium">Database not configured</p>
            <p className="text-yellow-600 text-sm mt-1">Connect a database from the sidebar for persistent storage.</p>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 text-sm text-gray-400 mb-1">
            <Shield className="h-4 w-4" />
            <span>FixoreIT DeskNet</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-500 mt-1">Unified operations overview and quick actions</p>
        </div>
        <div className="flex items-center gap-3 self-start lg:self-auto">
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-all disabled:opacity-50"
          >
            <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {/* Overview Widgets - 4 columns */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {overviewWidgets.map((w) => {
          const Icon = w.icon
          return (
            <Link
              key={w.label}
              href={w.href}
              className="relative bg-white border border-gray-200 rounded-2xl p-5 hover:shadow-md hover:border-gray-300 transition-all group"
            >
              {w.alert && (
                <span className="absolute top-3 right-3 w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse" />
              )}
              <div className="flex items-start justify-between mb-3">
                <div className={`p-2.5 rounded-xl border ${w.color}`}>
                  <Icon size={20} />
                </div>
                <ArrowUpRight size={14} className="text-gray-300 group-hover:text-gray-500 transition-colors mt-1" />
              </div>
              <p className="text-2xl font-bold text-gray-900">{w.value}</p>
              <p className="text-xs text-gray-500 mt-0.5 leading-tight">{w.label}</p>
            </Link>
          )
        })}
      </div>

      {/* Two column layout: Recent Tickets + Recent Customers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Recent Tickets */}
        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b border-gray-100">
            <h2 className="text-base font-semibold text-gray-900 flex items-center gap-2">
              <Ticket size={18} className="text-gray-400" />
              Recent Tickets
            </h2>
            <Link href="/admin/tickets" className="text-xs text-red-600 font-medium hover:text-red-700 flex items-center gap-1">
              View All <ArrowRight size={12} />
            </Link>
          </div>
          {recentTickets.length === 0 ? (
            <div className="p-8 text-center">
              <Ticket size={32} className="mx-auto text-gray-300 mb-2" />
              <p className="text-sm text-gray-500">No tickets yet</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {recentTickets.map((ticket: any) => (
                <div key={ticket.id} className="px-5 py-3.5 hover:bg-gray-50/50 transition-colors">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-mono text-gray-400">{ticket.ticket_number}</span>
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-medium ${statusColors[ticket.status] || 'bg-gray-50 text-gray-600'}`}>
                          {statusLabels[ticket.status] || ticket.status}
                        </span>
                      </div>
                      <p className="text-sm font-medium text-gray-900 truncate">{ticket.title}</p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {ticket.company_name || 'No client'} {ticket.country ? `- ${ticket.country}` : ''}
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-[10px] text-gray-400">
                        {new Date(ticket.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
                      </p>
                      {ticket.assignments?.length > 0 && (
                        <span className="inline-flex items-center gap-1 text-[10px] text-teal-600 mt-1">
                          <Users size={10} /> {ticket.assignments.length}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Customers */}
        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b border-gray-100">
            <h2 className="text-base font-semibold text-gray-900 flex items-center gap-2">
              <Building2 size={18} className="text-gray-400" />
              Recent Customers
            </h2>
            <Link href="/admin/customers" className="text-xs text-red-600 font-medium hover:text-red-700 flex items-center gap-1">
              View All <ArrowRight size={12} />
            </Link>
          </div>
          {recentCustomers.length === 0 ? (
            <div className="p-8 text-center">
              <Building2 size={32} className="mx-auto text-gray-300 mb-2" />
              <p className="text-sm text-gray-500">No customers yet</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {recentCustomers.map((cust: any) => (
                <div key={cust.id} className="px-5 py-3.5 hover:bg-gray-50/50 transition-colors">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{cust.company_name}</p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {cust.contact_first_name} {cust.contact_last_name} - {cust.company_email}
                      </p>
                    </div>
                    <div className="flex-shrink-0">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-medium ${
                        (cust.status || cust.account_status) === 'approved' ? 'bg-green-50 text-green-700' :
                        (cust.status || cust.account_status) === 'rejected' ? 'bg-red-50 text-red-700' :
                        (cust.status || cust.account_status) === 'suspended' ? 'bg-orange-50 text-orange-700' :
                        'bg-amber-50 text-amber-700'
                      }`}>
                        {cust.status || cust.account_status || 'Pending'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <h2 className="text-base font-semibold text-gray-900 mb-4">Quick Actions</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {[
          { href: '/admin/tickets', label: 'Ticket Management', icon: Ticket, desc: 'Manage tickets, assignments & quotations', color: 'bg-blue-50 text-blue-600 border-blue-100' },
          { href: '/admin/customers', label: 'Customer Management', icon: Building2, desc: 'View and manage customer accounts', color: 'bg-teal-50 text-teal-600 border-teal-100' },
          { href: '/admin/engineers', label: 'Engineers', icon: Users, desc: 'View, approve & assign engineers', color: 'bg-green-50 text-green-600 border-green-100' },
          { href: '/admin/client-jobs', label: 'Client Jobs', icon: Briefcase, desc: 'Review client job postings', color: 'bg-orange-50 text-orange-600 border-orange-100' },
          { href: '/admin/post-job', label: 'Post Job & News', icon: Newspaper, desc: 'Create new listings or news articles', color: 'bg-purple-50 text-purple-600 border-purple-100' },
          { href: '/admin/messages', label: 'Messages', icon: MessageCircle, desc: 'Unified inbox & conversations', color: 'bg-pink-50 text-pink-600 border-pink-100' },
        ].map((link) => {
          const Icon = link.icon
          return (
            <Link
              key={link.href}
              href={link.href}
              className="group bg-white border border-gray-200 rounded-2xl p-5 hover:shadow-md hover:border-gray-300 transition-all"
            >
              <div className="flex items-start justify-between mb-3">
                <div className={`p-2.5 rounded-xl border ${link.color}`}>
                  <Icon size={20} />
                </div>
                <ArrowUpRight size={16} className="text-gray-300 group-hover:text-gray-500 transition-colors" />
              </div>
              <h3 className="text-sm font-semibold text-gray-900 mb-1">{link.label}</h3>
              <p className="text-xs text-gray-500">{link.desc}</p>
            </Link>
          )
        })}
      </div>

      {/* System Status */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-gray-900 flex items-center gap-2">
            <Activity size={18} className="text-gray-400" />
            System Status
          </h2>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-green-50 text-green-700 rounded-full text-xs font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
            All systems operational
          </span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 bg-gray-50 rounded-xl">
            <p className="text-xs font-medium text-gray-500 mb-1">Portal Uptime</p>
            <p className="text-xl font-bold text-gray-900">99.9%</p>
          </div>
          <div className="p-4 bg-gray-50 rounded-xl">
            <p className="text-xs font-medium text-gray-500 mb-1">Database</p>
            <p className="text-xl font-bold text-gray-900">{dbStatus === 'connected' ? 'Connected' : dbStatus === 'not-configured' ? 'Not Set' : 'Checking'}</p>
          </div>
          <div className="p-4 bg-gray-50 rounded-xl">
            <p className="text-xs font-medium text-gray-500 mb-1">Total Engineers</p>
            <p className="text-xl font-bold text-gray-900">{stats.totalEngineers}</p>
          </div>
          <div className="p-4 bg-gray-50 rounded-xl">
            <p className="text-xs font-medium text-gray-500 mb-1">Total Tickets</p>
            <p className="text-xl font-bold text-gray-900">{stats.totalTickets}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
