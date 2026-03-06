'use client'

import SubpageLayout from '@/components/subpage-layout'
import { Activity, Clock, LogIn, FileText, CreditCard, MessageSquare, UserPlus, Settings, Search, Filter, Download, Shield, ChevronDown, RefreshCw, AlertCircle } from 'lucide-react'
import { useState, useEffect, useCallback } from 'react'

type LogEntry = {
  id: string
  user_name: string
  user_email: string
  action: string
  description: string
  metadata: Record<string, string>
  created_at: string
}

const DEMO_LOGS: LogEntry[] = [
  { id: '1', user_name: 'Sarah Johnson', user_email: 'sarah@company.com', action: 'login', description: 'Successful login from Chrome on Windows', metadata: { ip: '192.168.1.45', role: 'Admin' }, created_at: '2026-02-09T14:32:00Z' },
  { id: '2', user_name: 'Sarah Johnson', user_email: 'sarah@company.com', action: 'billing_approval', description: 'Approved January 2026 billing advice ($14,250.00)', metadata: { ip: '192.168.1.45', role: 'Admin' }, created_at: '2026-02-09T14:28:00Z' },
  { id: '3', user_name: 'David Park', user_email: 'david@company.com', action: 'ticket_created', description: 'Network infrastructure upgrade - Lagos office (TK-0048)', metadata: { ip: '10.0.0.12', role: 'Manager' }, created_at: '2026-02-09T11:15:00Z' },
  { id: '4', user_name: 'David Park', user_email: 'david@company.com', action: 'document_upload', description: 'Attached site_layout.pdf to ticket #TK-0048', metadata: { ip: '10.0.0.12', role: 'Manager' }, created_at: '2026-02-09T11:12:00Z' },
  { id: '5', user_name: 'Maria Santos', user_email: 'maria@company.com', action: 'invoice_viewed', description: 'Read-only access to January invoice #INV-2026-001', metadata: { ip: '172.16.0.8', role: 'Viewer' }, created_at: '2026-02-08T16:45:00Z' },
  { id: '6', user_name: 'Sarah Johnson', user_email: 'sarah@company.com', action: 'user_invited', description: 'Sent portal invitation to john.doe@company.com with Viewer role', metadata: { ip: '192.168.1.45', role: 'Admin' }, created_at: '2026-02-08T10:30:00Z' },
  { id: '7', user_name: 'David Park', user_email: 'david@company.com', action: 'message_sent', description: 'Sent message to DeskNet coordinator regarding ticket #TK-0041', metadata: { ip: '10.0.0.12', role: 'Manager' }, created_at: '2026-02-07T15:20:00Z' },
  { id: '8', user_name: 'Sarah Johnson', user_email: 'sarah@company.com', action: 'profile_updated', description: 'Changed billing address and added VAT number', metadata: { ip: '192.168.1.45', role: 'Admin' }, created_at: '2026-02-07T09:10:00Z' },
  { id: '9', user_name: 'Maria Santos', user_email: 'maria@company.com', action: 'login', description: 'Successful login from Safari on macOS', metadata: { ip: '172.16.0.8', role: 'Viewer' }, created_at: '2026-02-06T13:55:00Z' },
  { id: '10', user_name: 'David Park', user_email: 'david@company.com', action: 'opportunity_created', description: 'New contract-based engagement request for SAP support', metadata: { ip: '10.0.0.12', role: 'Manager' }, created_at: '2026-02-06T11:00:00Z' },
  { id: '11', user_name: 'Sarah Johnson', user_email: 'sarah@company.com', action: 'invoice_downloaded', description: 'Downloaded PDF for invoice #INV-2025-012', metadata: { ip: '192.168.1.45', role: 'Admin' }, created_at: '2026-02-05T16:30:00Z' },
  { id: '12', user_name: 'Sarah Johnson', user_email: 'sarah@company.com', action: 'role_changed', description: 'Changed role for Maria Santos from Manager to Viewer', metadata: { ip: '192.168.1.45', role: 'Admin' }, created_at: '2026-02-05T10:15:00Z' },
]

const ACTION_CATEGORIES: Record<string, { label: string; color: string; icon: typeof Activity }> = {
  login: { label: 'Authentication', color: 'bg-blue-50 text-blue-600', icon: LogIn },
  logout: { label: 'Authentication', color: 'bg-blue-50 text-blue-600', icon: LogIn },
  billing_approval: { label: 'Billing', color: 'bg-emerald-50 text-emerald-600', icon: CreditCard },
  invoice_viewed: { label: 'Billing', color: 'bg-emerald-50 text-emerald-600', icon: CreditCard },
  invoice_downloaded: { label: 'Billing', color: 'bg-emerald-50 text-emerald-600', icon: CreditCard },
  ticket_created: { label: 'Tickets', color: 'bg-teal-50 text-teal-600', icon: FileText },
  document_upload: { label: 'Documents', color: 'bg-orange-50 text-orange-600', icon: FileText },
  message_sent: { label: 'Messages', color: 'bg-purple-50 text-purple-600', icon: MessageSquare },
  user_invited: { label: 'User Management', color: 'bg-amber-50 text-amber-600', icon: UserPlus },
  role_changed: { label: 'User Management', color: 'bg-amber-50 text-amber-600', icon: UserPlus },
  user_removed: { label: 'User Management', color: 'bg-amber-50 text-amber-600', icon: UserPlus },
  profile_updated: { label: 'Settings', color: 'bg-gray-100 text-gray-600', icon: Settings },
  opportunity_created: { label: 'Opportunities', color: 'bg-indigo-50 text-indigo-600', icon: Activity },
}

const CATEGORY_FILTERS = ['All', 'Authentication', 'Billing', 'Tickets', 'Messages', 'User Management', 'Opportunities', 'Documents', 'Settings']

function getInitials(name: string) {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
}

function formatTimestamp(ts: string) {
  const d = new Date(ts)
  return d.toLocaleString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

function getActionLabel(action: string) {
  return action.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
}

export default function ActivityLogsPage() {
  const [logs, setLogs] = useState<LogEntry[]>(DEMO_LOGS)
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [userFilter, setUserFilter] = useState('All')
  const [showFilters, setShowFilters] = useState(false)

  const fetchLogs = useCallback(async () => {
    setLoading(true)
    try {
      const clientData = localStorage.getItem('desknet_client')
      if (clientData) {
        const client = JSON.parse(clientData)
        const res = await fetch(`/api/client/activity-logs?clientId=${client.id}&limit=100`)
        const data = await res.json()
        if (data.success && data.logs.length > 0) {
          setLogs(data.logs)
        }
      }
    } catch {
      // keep demo data on error
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchLogs() }, [fetchLogs])

  const uniqueUsers = ['All', ...Array.from(new Set(logs.map(l => l.user_name)))]

  const filtered = logs.filter(log => {
    const cat = ACTION_CATEGORIES[log.action]?.label || 'Other'
    const matchesSearch = search === '' ||
      (log.user_name || '').toLowerCase().includes(search.toLowerCase()) ||
      (log.description || '').toLowerCase().includes(search.toLowerCase()) ||
      log.action.toLowerCase().includes(search.toLowerCase())
    const matchesCategory = categoryFilter === 'All' || cat === categoryFilter
    const matchesUser = userFilter === 'All' || log.user_name === userFilter
    return matchesSearch && matchesCategory && matchesUser
  })

  const todayStr = new Date().toISOString().slice(0, 10)
  const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString()

  return (
    <SubpageLayout title="User Activity Logs" description="Audit trail of all user actions across the portal" icon={Activity} parentHref="/client/user-management" parentLabel="User Management">
      {/* Stats bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Total Events', value: logs.length, color: 'text-teal-600' },
          { label: 'Active Users', value: uniqueUsers.length - 1, color: 'text-blue-600' },
          { label: 'Today', value: logs.filter(l => l.created_at?.startsWith(todayStr)).length, color: 'text-emerald-600' },
          { label: 'This Week', value: logs.filter(l => l.created_at >= weekAgo).length, color: 'text-amber-600' },
        ].map((s) => (
          <div key={s.label} className="bg-card border border-border rounded-xl p-3 shadow-sm text-center">
            <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-[10px] text-muted-foreground font-medium mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Search and filters */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-4">
        <div className="relative flex-1 w-full">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search activity logs..." className="w-full pl-8 pr-3 py-2.5 border border-border rounded-lg bg-card text-foreground placeholder:text-muted-foreground text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500" />
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowFilters(!showFilters)} className="flex items-center gap-1.5 px-3 py-2.5 border border-border rounded-lg text-sm text-muted-foreground hover:bg-accent transition-colors">
            <Filter size={14} /> Filters <ChevronDown size={12} className={`transition-transform ${showFilters ? 'rotate-180' : ''}`} />
          </button>
          <button onClick={fetchLogs} disabled={loading} className="flex items-center gap-1.5 px-3 py-2.5 border border-border rounded-lg text-sm text-muted-foreground hover:bg-accent transition-colors disabled:opacity-50">
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
          <button className="flex items-center gap-1.5 px-3 py-2.5 border border-border rounded-lg text-sm text-muted-foreground hover:bg-accent transition-colors">
            <Download size={14} /> Export
          </button>
        </div>
      </div>

      {showFilters && (
        <div className="flex flex-wrap gap-3 mb-4 p-4 bg-accent/50 border border-border rounded-xl">
          <div>
            <label className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider mb-1 block">Category</label>
            <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="px-3 py-2 border border-border rounded-lg text-sm bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-teal-500/30">
              {CATEGORY_FILTERS.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider mb-1 block">User</label>
            <select value={userFilter} onChange={(e) => setUserFilter(e.target.value)} className="px-3 py-2 border border-border rounded-lg text-sm bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-teal-500/30">
              {uniqueUsers.map((u) => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>
          {(categoryFilter !== 'All' || userFilter !== 'All') && (
            <button onClick={() => { setCategoryFilter('All'); setUserFilter('All') }} className="self-end px-3 py-2 text-xs text-teal-600 font-semibold hover:text-teal-700 transition-colors">
              Clear Filters
            </button>
          )}
        </div>
      )}

      {/* Activity log list */}
      <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-3 border-b border-border flex items-center justify-between">
          <p className="text-sm text-muted-foreground">{filtered.length} event{filtered.length !== 1 ? 's' : ''} found</p>
          {loading && <p className="text-xs text-teal-600 animate-pulse">Loading...</p>}
        </div>

        {filtered.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <AlertCircle size={32} className="mx-auto text-muted-foreground mb-3" />
            <p className="text-sm font-medium text-foreground">No activity logs found</p>
            <p className="text-xs text-muted-foreground mt-1">Try adjusting your search or filters</p>
          </div>
        ) : (
          <div className="divide-y divide-border/50">
            {filtered.map((log) => {
              const cat = ACTION_CATEGORIES[log.action] || { label: 'Other', color: 'bg-gray-100 text-gray-500', icon: Activity }
              const CatIcon = cat.icon
              const role = log.metadata?.role || 'User'
              const ip = log.metadata?.ip || '--'
              return (
                <div key={log.id} className="px-6 py-4 hover:bg-accent/30 transition-colors">
                  <div className="flex items-start gap-4">
                    <div className="w-9 h-9 rounded-full bg-teal-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-teal-700 font-bold text-xs">{getInitials(log.user_name || 'U')}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-foreground">{log.user_name || 'Unknown'}</span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-accent text-muted-foreground flex items-center gap-1">
                          <Shield size={8} /> {role}
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium flex items-center gap-1 ${cat.color}`}>
                          <CatIcon size={8} /> {cat.label}
                        </span>
                      </div>
                      <p className="text-sm text-foreground/80 mt-1">{getActionLabel(log.action)}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{log.description}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-xs text-muted-foreground flex items-center gap-1"><Clock size={10} /> {formatTimestamp(log.created_at)}</p>
                      <p className="text-[10px] text-muted-foreground/50 mt-1">IP: {ip}</p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </SubpageLayout>
  )
}
