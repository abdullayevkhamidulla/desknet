'use client'

import React, { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import {
  DollarSign, Search, FileText, Send, CheckCircle, Clock,
  RefreshCw, Building2, Calendar, Download, Eye, Plus,
  CreditCard, ArrowUpRight, AlertCircle
} from 'lucide-react'

interface BillingAdvice {
  id: string
  client_id: string
  title: string
  month: string
  total_amount: number
  currency: string
  status: string
  notes: string
  line_items: any[]
  approved_by: string | null
  approved_at: string | null
  created_at: string
}

interface Invoice {
  id: string
  invoice_number: string
  client_id: string
  title: string
  amount: number
  total_amount: number
  currency: string
  status: string
  issued_date: string
  due_date: string
  paid_date: string | null
  created_at: string
}

export default function BillingPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<'advice' | 'invoices'>('advice')
  const [billingAdvice, setBillingAdvice] = useState<BillingAdvice[]>([])
  const [invoices, setInvoices] = useState<Invoice[]>([])
  const [clients, setClients] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [createForm, setCreateForm] = useState({ client_id: '', title: '', month: '', amount: '', currency: 'USD', notes: '' })

  useEffect(() => {
    const currentUser = localStorage.getItem('currentUser')
    if (!currentUser) { router.push('/login'); return }
    const user = JSON.parse(currentUser)
    if (user.role !== 'admin') { router.push('/dashboard'); return }
    loadData()
  }, [router])

  const loadData = useCallback(async () => {
    try {
      const [billingRes, custRes] = await Promise.allSettled([
        fetch('/api/billing'),
        fetch('/api/admin/customers'),
      ])
      if (billingRes.status === 'fulfilled' && billingRes.value.ok) {
        const data = await billingRes.value.json()
        setBillingAdvice(data.billingAdvice || [])
        setInvoices(data.invoices || [])
      }
      if (custRes.status === 'fulfilled' && custRes.value.ok) {
        const data = await custRes.value.json()
        setClients(data.clients || [])
      }
    } catch (e) { console.error('Failed to load billing data', e) }
    setLoading(false)
  }, [])

  const handleCreateAdvice = async () => {
    if (!createForm.client_id || !createForm.amount) return
    try {
      await fetch('/api/billing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create_advice',
          ...createForm,
          total_amount: parseFloat(createForm.amount),
        })
      })
      setShowCreateModal(false)
      setCreateForm({ client_id: '', title: '', month: '', amount: '', currency: 'USD', notes: '' })
      loadData()
    } catch (e) { console.error('Failed to create advice', e) }
  }

  const handleAdviceAction = async (adviceId: string, action: string) => {
    try {
      await fetch('/api/billing', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adviceId, action })
      })
      loadData()
    } catch (e) { console.error('Failed to update advice', e) }
  }

  const getClientName = (clientId: string) => {
    const client = clients.find(c => c.id === clientId)
    return client?.company_name || 'Unknown'
  }

  const totalRevenue = invoices.filter(i => i.status === 'paid').reduce((sum, i) => sum + Number(i.total_amount || i.amount || 0), 0)
  const pendingAmount = billingAdvice.filter(a => a.status === 'pending' || a.status === 'sent').reduce((sum, a) => sum + Number(a.total_amount || 0), 0)
  const overdueInvoices = invoices.filter(i => i.status === 'overdue').length

  if (loading) return <div className="p-8 flex items-center justify-center min-h-screen"><RefreshCw className="animate-spin text-gray-400" size={32} /></div>

  return (
    <div className="p-4 lg:p-8 max-w-[1400px] mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Billing & Invoices</h1>
          <p className="text-sm text-gray-500 mt-1">Generate billing advice, manage invoices, and track payments</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setShowCreateModal(true)} className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition-colors">
            <Plus size={14} /> New Billing Advice
          </button>
          <button onClick={() => loadData()} className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">
            <RefreshCw size={14} />
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Revenue', value: `$${totalRevenue.toLocaleString()}`, icon: DollarSign, color: 'text-green-600 bg-green-50' },
          { label: 'Pending Billing', value: `$${pendingAmount.toLocaleString()}`, icon: Clock, color: 'text-amber-600 bg-amber-50' },
          { label: 'Active Invoices', value: invoices.filter(i => ['sent', 'overdue'].includes(i.status)).length.toString(), icon: FileText, color: 'text-blue-600 bg-blue-50' },
          { label: 'Overdue', value: overdueInvoices.toString(), icon: AlertCircle, color: 'text-red-600 bg-red-50' },
        ].map((card) => (
          <div key={card.label} className="bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${card.color}`}>
                <card.icon size={18} />
              </div>
              <div>
                <p className="text-xl font-bold text-gray-900">{card.value}</p>
                <p className="text-xs text-gray-500">{card.label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-lg p-1 mb-6 w-fit">
        <button onClick={() => setTab('advice')} className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${tab === 'advice' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
          Billing Advice ({billingAdvice.length})
        </button>
        <button onClick={() => setTab('invoices')} className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${tab === 'invoices' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
          Invoices ({invoices.length})
        </button>
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder={tab === 'advice' ? 'Search billing advice...' : 'Search invoices...'}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-400"
          />
        </div>
      </div>

      {/* Billing Advice Tab */}
      {tab === 'advice' && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Title</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Client</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Period</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Amount</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {billingAdvice.length === 0 ? (
                  <tr><td colSpan={6} className="px-4 py-12 text-center text-gray-400 text-sm">No billing advice records yet</td></tr>
                ) : billingAdvice.filter(a => !search || a.title?.toLowerCase().includes(search.toLowerCase()) || getClientName(a.client_id).toLowerCase().includes(search.toLowerCase())).map((advice) => (
                  <tr key={advice.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">{advice.title || 'Untitled'}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Building2 size={14} className="text-gray-400" />
                        <span className="text-sm text-gray-700">{getClientName(advice.client_id)}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">{advice.month || '-'}</td>
                    <td className="px-4 py-3 text-sm font-semibold text-gray-900">{advice.currency || 'USD'} {Number(advice.total_amount || 0).toLocaleString()}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${
                        advice.status === 'approved' ? 'bg-green-50 text-green-700' :
                        advice.status === 'sent' ? 'bg-blue-50 text-blue-700' :
                        advice.status === 'rejected' ? 'bg-red-50 text-red-700' :
                        'bg-amber-50 text-amber-700'
                      }`}>
                        {advice.status || 'Pending'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        {advice.status === 'pending' && (
                          <button onClick={() => handleAdviceAction(advice.id, 'send')} className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-medium hover:bg-blue-700 transition-colors flex items-center gap-1">
                            <Send size={12} /> Send
                          </button>
                        )}
                        {advice.status === 'approved' && (
                          <button onClick={() => handleAdviceAction(advice.id, 'invoice')} className="px-3 py-1.5 bg-green-600 text-white rounded-lg text-xs font-medium hover:bg-green-700 transition-colors flex items-center gap-1">
                            <FileText size={12} /> Issue Invoice
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Invoices Tab */}
      {tab === 'invoices' && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Invoice #</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Client</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Amount</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Issued</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Due</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {invoices.length === 0 ? (
                  <tr><td colSpan={6} className="px-4 py-12 text-center text-gray-400 text-sm">No invoices yet</td></tr>
                ) : invoices.filter(i => !search || i.invoice_number?.toLowerCase().includes(search.toLowerCase()) || i.title?.toLowerCase().includes(search.toLowerCase())).map((inv) => (
                  <tr key={inv.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium text-gray-900">{inv.invoice_number || 'N/A'}</p>
                      <p className="text-xs text-gray-500">{inv.title}</p>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-700">{getClientName(inv.client_id)}</td>
                    <td className="px-4 py-3 text-sm font-semibold text-gray-900">{inv.currency || 'USD'} {Number(inv.total_amount || inv.amount || 0).toLocaleString()}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{inv.issued_date ? new Date(inv.issued_date).toLocaleDateString() : '-'}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{inv.due_date ? new Date(inv.due_date).toLocaleDateString() : '-'}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${
                        inv.status === 'paid' ? 'bg-green-50 text-green-700' :
                        inv.status === 'overdue' ? 'bg-red-50 text-red-700' :
                        inv.status === 'sent' ? 'bg-blue-50 text-blue-700' :
                        'bg-gray-50 text-gray-600'
                      }`}>
                        {inv.status || 'Draft'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create Billing Advice Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-bold text-gray-900">New Billing Advice</h3>
              <p className="text-sm text-gray-500 mt-1">Generate monthly billing advice for a client</p>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Client</label>
                <select
                  value={createForm.client_id}
                  onChange={(e) => setCreateForm({ ...createForm, client_id: e.target.value })}
                  className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-red-500/20"
                >
                  <option value="">Select client...</option>
                  {clients.map(c => <option key={c.id} value={c.id}>{c.company_name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Title</label>
                <input
                  type="text"
                  value={createForm.title}
                  onChange={(e) => setCreateForm({ ...createForm, title: e.target.value })}
                  placeholder="Monthly billing advice - February 2026"
                  className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-red-500/20"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Period</label>
                  <input type="month" value={createForm.month} onChange={(e) => setCreateForm({ ...createForm, month: e.target.value })}
                    className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-red-500/20" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Currency</label>
                  <select value={createForm.currency} onChange={(e) => setCreateForm({ ...createForm, currency: e.target.value })}
                    className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-red-500/20">
                    <option value="USD">USD</option><option value="EUR">EUR</option><option value="GBP">GBP</option><option value="ZAR">ZAR</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Total Amount</label>
                <input type="number" value={createForm.amount} onChange={(e) => setCreateForm({ ...createForm, amount: e.target.value })} placeholder="0.00"
                  className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-red-500/20" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Notes</label>
                <textarea value={createForm.notes} onChange={(e) => setCreateForm({ ...createForm, notes: e.target.value })} rows={3} placeholder="Cost summary, approved tickets list..."
                  className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-900 resize-none focus:outline-none focus:ring-2 focus:ring-red-500/20" />
              </div>
            </div>
            <div className="flex gap-3 p-6 border-t border-gray-200">
              <button onClick={() => setShowCreateModal(false)} className="flex-1 px-4 py-2.5 bg-gray-100 text-gray-600 rounded-lg font-medium hover:bg-gray-200 transition-colors text-sm">Cancel</button>
              <button onClick={handleCreateAdvice} className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors text-sm">Create Advice</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
