'use client'

import React, { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import {
  FileText, Search, Filter, ChevronDown, Eye, Send, Edit,
  CheckCircle, XCircle, Clock, DollarSign, AlertCircle, RefreshCw,
  Plus, Calendar, Globe, Building2, ArrowRight
} from 'lucide-react'

interface Quotation {
  id: string
  ticket_id: string
  ticket_number: string
  title: string
  client_name: string
  country: string
  service_type: string
  status: string
  quotation_amount: number | null
  quotation_currency: string | null
  quotation_notes: string | null
  priority: string
  created_at: string
  updated_at: string
}

const STATUS_STYLES: Record<string, string> = {
  'quotation_pending': 'bg-amber-50 text-amber-700 border-amber-200',
  'quotation_sent': 'bg-blue-50 text-blue-700 border-blue-200',
  'quotation_approved': 'bg-green-50 text-green-700 border-green-200',
  'quotation_rejected': 'bg-red-50 text-red-700 border-red-200',
  'negotiation': 'bg-purple-50 text-purple-700 border-purple-200',
}

const STATUS_LABELS: Record<string, string> = {
  'quotation_pending': 'Pending',
  'quotation_sent': 'Sent to Client',
  'quotation_approved': 'Approved',
  'quotation_rejected': 'Rejected',
  'negotiation': 'Negotiation',
}

export default function QuotationsPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [quotations, setQuotations] = useState<Quotation[]>([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedQuote, setSelectedQuote] = useState<Quotation | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [quoteForm, setQuoteForm] = useState({ amount: '', currency: 'USD', notes: '', validity: '30' })

  useEffect(() => {
    const currentUser = localStorage.getItem('currentUser')
    if (!currentUser) { router.push('/login'); return }
    const user = JSON.parse(currentUser)
    if (user.role !== 'admin') { router.push('/dashboard'); return }
    loadQuotations()
  }, [router])

  const loadQuotations = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/tickets')
      if (res.ok) {
        const data = await res.json()
        const quoteTickets = (data.tickets || []).filter((t: any) =>
          ['quotation_pending', 'quotation_sent', 'quotation_approved', 'quotation_rejected', 'negotiation'].includes(t.status) ||
          t.quotation_amount
        )
        setQuotations(quoteTickets)
      }
    } catch (e) { console.error('Failed to load quotations', e) }
    setLoading(false)
  }, [])

  const handleCreateQuotation = async () => {
    if (!selectedQuote || !quoteForm.amount) return
    try {
      await fetch('/api/admin/tickets', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticketId: selectedQuote.id,
          updates: {
            quotation_amount: parseFloat(quoteForm.amount),
            quotation_currency: quoteForm.currency,
            quotation_notes: quoteForm.notes,
            status: 'quotation_sent',
          }
        })
      })
      setShowModal(false)
      setSelectedQuote(null)
      setQuoteForm({ amount: '', currency: 'USD', notes: '', validity: '30' })
      loadQuotations()
    } catch (e) { console.error('Failed to create quotation', e) }
  }

  const handleStatusChange = async (ticket: Quotation, newStatus: string) => {
    try {
      await fetch('/api/admin/tickets', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticketId: ticket.id, updates: { status: newStatus } })
      })
      loadQuotations()
    } catch (e) { console.error('Failed to update status', e) }
  }

  const filtered = quotations.filter(q => {
    const matchSearch = !search || q.title?.toLowerCase().includes(search.toLowerCase()) ||
      q.ticket_number?.toLowerCase().includes(search.toLowerCase()) ||
      q.client_name?.toLowerCase().includes(search.toLowerCase())
    const matchStatus = statusFilter === 'all' || q.status === statusFilter
    return matchSearch && matchStatus
  })

  const statusCounts = {
    all: quotations.length,
    quotation_pending: quotations.filter(q => q.status === 'quotation_pending').length,
    quotation_sent: quotations.filter(q => q.status === 'quotation_sent').length,
    quotation_approved: quotations.filter(q => q.status === 'quotation_approved').length,
    quotation_rejected: quotations.filter(q => q.status === 'quotation_rejected').length,
  }

  if (loading) return <div className="p-8 flex items-center justify-center min-h-screen"><RefreshCw className="animate-spin text-gray-400" size={32} /></div>

  return (
    <div className="p-4 lg:p-8 max-w-[1400px] mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Quotations</h1>
          <p className="text-sm text-gray-500 mt-1">Manage quotations, track approvals, and handle negotiations</p>
        </div>
        <button onClick={() => loadQuotations()} className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Pending', count: statusCounts.quotation_pending, icon: Clock, color: 'text-amber-600 bg-amber-50' },
          { label: 'Sent', count: statusCounts.quotation_sent, icon: Send, color: 'text-blue-600 bg-blue-50' },
          { label: 'Approved', count: statusCounts.quotation_approved, icon: CheckCircle, color: 'text-green-600 bg-green-50' },
          { label: 'Rejected', count: statusCounts.quotation_rejected, icon: XCircle, color: 'text-red-600 bg-red-50' },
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
              placeholder="Search by ticket, title, or client..."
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
            <option value="all">All Statuses ({statusCounts.all})</option>
            <option value="quotation_pending">Pending ({statusCounts.quotation_pending})</option>
            <option value="quotation_sent">Sent ({statusCounts.quotation_sent})</option>
            <option value="quotation_approved">Approved ({statusCounts.quotation_approved})</option>
            <option value="quotation_rejected">Rejected ({statusCounts.quotation_rejected})</option>
          </select>
        </div>
      </div>

      {/* Quotations Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Ticket</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Client</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Service</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Amount</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-12 text-center text-gray-400 text-sm">No quotations found</td></tr>
              ) : filtered.map((q) => (
                <tr key={q.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{q.ticket_number || 'N/A'}</p>
                      <p className="text-xs text-gray-500 truncate max-w-[200px]">{q.title}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Building2 size={14} className="text-gray-400" />
                      <span className="text-sm text-gray-700">{q.client_name || 'N/A'}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">{q.service_type || '-'}</td>
                  <td className="px-4 py-3">
                    {q.quotation_amount ? (
                      <span className="text-sm font-semibold text-gray-900">{q.quotation_currency || 'USD'} {Number(q.quotation_amount).toLocaleString()}</span>
                    ) : (
                      <span className="text-sm text-gray-400 italic">Not set</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium border ${STATUS_STYLES[q.status] || 'bg-gray-50 text-gray-600 border-gray-200'}`}>
                      {STATUS_LABELS[q.status] || q.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500">
                    {q.updated_at ? new Date(q.updated_at).toLocaleDateString() : '-'}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      {q.status === 'quotation_pending' && (
                        <button
                          onClick={() => { setSelectedQuote(q); setShowModal(true) }}
                          className="px-3 py-1.5 bg-red-600 text-white rounded-lg text-xs font-medium hover:bg-red-700 transition-colors flex items-center gap-1"
                        >
                          <Plus size={12} /> Create
                        </button>
                      )}
                      {q.status === 'quotation_sent' && (
                        <>
                          <button onClick={() => handleStatusChange(q, 'quotation_approved')} className="px-2 py-1.5 bg-green-50 text-green-700 rounded-lg text-xs font-medium hover:bg-green-100 transition-colors">Approve</button>
                          <button onClick={() => handleStatusChange(q, 'quotation_rejected')} className="px-2 py-1.5 bg-red-50 text-red-700 rounded-lg text-xs font-medium hover:bg-red-100 transition-colors">Reject</button>
                        </>
                      )}
                      {q.status === 'quotation_rejected' && (
                        <button
                          onClick={() => { setSelectedQuote(q); setShowModal(true) }}
                          className="px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg text-xs font-medium hover:bg-gray-200 transition-colors flex items-center gap-1"
                        >
                          <Edit size={12} /> Revise
                        </button>
                      )}
                      <button onClick={() => router.push(`/admin/tickets?id=${q.id}`)} className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
                        <Eye size={14} className="text-gray-400" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create/Revise Quotation Modal */}
      {showModal && selectedQuote && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-bold text-gray-900">{selectedQuote.quotation_amount ? 'Revise' : 'Create'} Quotation</h3>
              <p className="text-sm text-gray-500 mt-1">Ticket: {selectedQuote.ticket_number} - {selectedQuote.title}</p>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Amount</label>
                  <input
                    type="number"
                    value={quoteForm.amount}
                    onChange={(e) => setQuoteForm({ ...quoteForm, amount: e.target.value })}
                    placeholder="0.00"
                    className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-red-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Currency</label>
                  <select
                    value={quoteForm.currency}
                    onChange={(e) => setQuoteForm({ ...quoteForm, currency: e.target.value })}
                    className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-red-500/20"
                  >
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                    <option value="GBP">GBP</option>
                    <option value="ZAR">ZAR</option>
                    <option value="AED">AED</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Validity Period (days)</label>
                <input
                  type="number"
                  value={quoteForm.validity}
                  onChange={(e) => setQuoteForm({ ...quoteForm, validity: e.target.value })}
                  className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-red-500/20"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Notes / Cost Breakdown</label>
                <textarea
                  value={quoteForm.notes}
                  onChange={(e) => setQuoteForm({ ...quoteForm, notes: e.target.value })}
                  rows={4}
                  placeholder="Service scope, cost breakdown, terms..."
                  className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-900 resize-none focus:outline-none focus:ring-2 focus:ring-red-500/20"
                />
              </div>
            </div>
            <div className="flex gap-3 p-6 border-t border-gray-200">
              <button onClick={() => { setShowModal(false); setSelectedQuote(null) }} className="flex-1 px-4 py-2.5 bg-gray-100 text-gray-600 rounded-lg font-medium hover:bg-gray-200 transition-colors text-sm">Cancel</button>
              <button onClick={handleCreateQuotation} className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors text-sm flex items-center justify-center gap-2">
                <Send size={14} /> Send Quotation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
