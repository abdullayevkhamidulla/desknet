'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Building2, MapPin, Mail, Users, CheckCircle, XCircle, Clock,
  Search, Eye, ChevronDown, ChevronUp, Shield, FileText,
  AlertCircle, Ban, UserCheck, Phone, Globe, Briefcase,
  ArrowUpRight, Filter, MoreVertical, X, RefreshCw
} from 'lucide-react'
import { useTranslation } from '@/hooks/useTranslation'

interface Customer {
  id: string
  company_name: string
  company_email: string
  company_phone?: string
  contact_first_name: string
  contact_last_name: string
  company_size: string
  industry: string
  company_country: string
  status: string
  created_at: string
  total_jobs: number
  total_tickets: number
  billing_address?: string
  vat_number?: string
  payment_terms?: string
  contract_status?: string
}

export default function AdminCustomersPage() {
  const router = useRouter()
  const { t } = useTranslation()
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'approved' | 'rejected' | 'suspended'>('all')
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [updating, setUpdating] = useState<string | null>(null)
  const [showActionMenu, setShowActionMenu] = useState<string | null>(null)

  useEffect(() => {
    const currentUser = localStorage.getItem('currentUser')
    if (!currentUser) { router.push('/login'); return }
    const user = JSON.parse(currentUser)
    if (user.role !== 'admin') { router.push('/dashboard'); return }
    fetchCustomers()
  }, [router])

  const fetchCustomers = async () => {
    try {
      const res = await fetch('/api/admin/customers')
      const data = await res.json()
      if (data.success) setCustomers(data.customers || [])
    } catch (err) {
      console.error('[v0] Error fetching customers:', err)
    } finally {
      setLoading(false)
    }
  }

  const updateStatus = async (clientId: string, action: string, status?: string) => {
    setUpdating(clientId)
    try {
      const res = await fetch('/api/admin/customers', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientId, action: action === 'update_status' ? 'update_status' : action, status }),
      })
      const data = await res.json()
      if (data.success) {
        setCustomers(prev => prev.map(c =>
          c.id === clientId ? { ...c, status: status || (action === 'suspend' ? 'suspended' : action === 'activate' ? 'approved' : c.status) } : c
        ))
      }
    } catch (err) {
      console.error('[v0] Error:', err)
    } finally {
      setUpdating(null)
      setShowActionMenu(null)
    }
  }

  const filtered = customers
    .filter(c => filterStatus === 'all' || c.status === filterStatus)
    .filter(c => {
      const s = searchTerm.toLowerCase()
      return !s || c.company_name?.toLowerCase().includes(s) ||
        c.company_email?.toLowerCase().includes(s) ||
        c.contact_first_name?.toLowerCase().includes(s) ||
        c.contact_last_name?.toLowerCase().includes(s) ||
        c.company_country?.toLowerCase().includes(s)
    })

  const statusBadge = (status: string) => {
    const map: Record<string, { cls: string; icon: any; label: string }> = {
      approved: { cls: 'bg-green-50 text-green-700', icon: CheckCircle, label: t.statuses.approved },
      rejected: { cls: 'bg-red-50 text-red-700', icon: XCircle, label: t.statuses.rejected },
      suspended: { cls: 'bg-orange-50 text-orange-700', icon: Ban, label: t.statuses.suspended },
      pending: { cls: 'bg-amber-50 text-amber-700', icon: Clock, label: t.statuses.pending },
    }
    const s = map[status] || map.pending
    const Icon = s.icon
    return (
      <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${s.cls}`}>
        <Icon size={12} /> {s.label}
      </span>
    )
  }

  const statusCounts = {
    all: customers.length,
    pending: customers.filter(c => c.status === 'pending' || !c.status).length,
    approved: customers.filter(c => c.status === 'approved').length,
    rejected: customers.filter(c => c.status === 'rejected').length,
    suspended: customers.filter(c => c.status === 'suspended').length,
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-500">Loading customers...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 lg:p-8 max-w-[1400px] mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 text-sm text-gray-400 mb-1">
          <Shield size={14} />
          <span>Admin Panel</span>
        </div>
        <h1 className="text-3xl font-bold text-gray-900">Customers</h1>
        <p className="text-gray-500 mt-1">Manage customer accounts, approvals, and company profiles</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        {(['all', 'pending', 'approved', 'rejected', 'suspended'] as const).map((s) => (
          <button
            key={s}
            onClick={() => setFilterStatus(s)}
            className={`p-4 rounded-xl border transition-all text-left ${
              filterStatus === s
                ? 'bg-red-50 border-red-200 ring-1 ring-red-200'
                : 'bg-white border-gray-200 hover:border-gray-300'
            }`}
          >
            <p className="text-2xl font-bold text-gray-900">{statusCounts[s]}</p>
            <p className="text-xs text-gray-500 capitalize">{s === 'all' ? 'Total' : s}</p>
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 mb-6">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by company, email, contact, or country..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-11 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-300 text-gray-900 text-sm placeholder:text-gray-400"
          />
        </div>
      </div>

      {/* Customer List */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center">
          <Building2 size={48} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-600 font-medium mb-1">No customers found</p>
          <p className="text-sm text-gray-400">
            {searchTerm ? 'Try adjusting your search' : 'No customer registrations yet'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((cust) => (
            <div
              key={cust.id}
              className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:border-gray-300 transition-all"
            >
              <div className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0">
                        <Building2 size={20} className="text-gray-500" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-base font-bold text-gray-900 truncate">{cust.company_name}</h3>
                          {statusBadge(cust.status || 'pending')}
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5">
                          Registered {new Date(cust.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mt-3">
                      <span className="inline-flex items-center gap-1.5">
                        <Mail size={13} /> {cust.company_email}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Users size={13} /> {cust.contact_first_name} {cust.contact_last_name}
                      </span>
                      {cust.company_country && (
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin size={13} /> {cust.company_country}
                        </span>
                      )}
                      {cust.industry && (
                        <span className="inline-flex items-center gap-1.5">
                          <Briefcase size={13} /> {cust.industry}
                        </span>
                      )}
                      {cust.company_size && (
                        <span className="inline-flex items-center gap-1.5">
                          <Users size={13} /> {cust.company_size}
                        </span>
                      )}
                    </div>

                    {/* Quick stats */}
                    <div className="flex items-center gap-4 mt-3">
                      <span className="text-xs text-gray-400">{cust.total_jobs || 0} jobs</span>
                      <span className="text-xs text-gray-400">{cust.total_tickets || 0} tickets</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    {/* Actions */}
                    {(cust.status === 'pending' || !cust.status) && (
                      <>
                        <button
                          onClick={() => updateStatus(cust.id, 'update_status', 'approved')}
                          disabled={updating === cust.id}
                          className="px-3 py-1.5 bg-green-600 text-white rounded-lg text-xs font-medium hover:bg-green-700 transition-colors disabled:opacity-50"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => updateStatus(cust.id, 'update_status', 'rejected')}
                          disabled={updating === cust.id}
                          className="px-3 py-1.5 bg-red-100 text-red-700 rounded-lg text-xs font-medium hover:bg-red-200 transition-colors disabled:opacity-50"
                        >
                          Reject
                        </button>
                      </>
                    )}
                    {cust.status === 'approved' && (
                      <button
                        onClick={() => updateStatus(cust.id, 'suspend')}
                        disabled={updating === cust.id}
                        className="px-3 py-1.5 bg-orange-100 text-orange-700 rounded-lg text-xs font-medium hover:bg-orange-200 transition-colors disabled:opacity-50"
                      >
                        Suspend
                      </button>
                    )}
                    {cust.status === 'suspended' && (
                      <button
                        onClick={() => updateStatus(cust.id, 'activate')}
                        disabled={updating === cust.id}
                        className="px-3 py-1.5 bg-green-100 text-green-700 rounded-lg text-xs font-medium hover:bg-green-200 transition-colors disabled:opacity-50"
                      >
                        Reactivate
                      </button>
                    )}
                    {cust.status === 'rejected' && (
                      <button
                        onClick={() => updateStatus(cust.id, 'update_status', 'approved')}
                        disabled={updating === cust.id}
                        className="px-3 py-1.5 bg-green-100 text-green-700 rounded-lg text-xs font-medium hover:bg-green-200 transition-colors disabled:opacity-50"
                      >
                        Approve
                      </button>
                    )}

                    <button
                      onClick={() => setExpandedId(expandedId === cust.id ? null : cust.id)}
                      className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      {expandedId === cust.id ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Expanded Details */}
              {expandedId === cust.id && (
                <div className="px-5 pb-5 pt-0 border-t border-gray-100">
                  <div className="pt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-xs font-medium text-gray-500 mb-1">Contact Person</p>
                      <p className="text-sm font-medium text-gray-900">{cust.contact_first_name} {cust.contact_last_name}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{cust.company_email}</p>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-xs font-medium text-gray-500 mb-1">Company Details</p>
                      <p className="text-sm text-gray-900">Size: {cust.company_size || 'N/A'}</p>
                      <p className="text-xs text-gray-500 mt-0.5">Industry: {cust.industry || 'N/A'}</p>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-xs font-medium text-gray-500 mb-1">Payment & Contract</p>
                      <p className="text-sm text-gray-900">Terms: {cust.payment_terms || 'Not set'}</p>
                      <p className="text-xs text-gray-500 mt-0.5">Contract: {cust.contract_status || 'None'}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="mt-6 text-sm text-gray-400 text-center">
        Showing {filtered.length} of {customers.length} customers
      </div>
    </div>
  )
}
