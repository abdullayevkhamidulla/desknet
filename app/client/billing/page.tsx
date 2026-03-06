"use client"

import React from "react"

import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import {
  Receipt,
  FileCheck,
  Clock,
  AlertTriangle,
  CheckCircle2,
  DollarSign,
  TrendingUp,
  Calendar,
  ChevronRight,
  FileText,
  Download,
  Eye,
  Filter,
  Search,
  MoreHorizontal,
  ArrowUpDown,
  XCircle,
  CheckCheck,
  Send,
  History,
  CreditCard,
  Building2,
  Loader2,
  RefreshCw,
  ChevronDown,
  X,
  Paperclip,
  Ban,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { useLanguage } from "@/lib/language-context"

// -- Types -------------------------------------------------------------------

interface BillingSummary {
  totalOutstanding: number
  totalPaid: number
  pendingApprovals: number
  overdueCount: number
  invoiceCount: number
}

interface BillingAdvice {
  id: string
  client_id: string
  billing_month: string
  total_amount: number
  currency: string
  engineer_count: number
  status: "pending" | "approved" | "rejected"
  notes: string | null
  approved_by: string | null
  approved_at: string | null
  created_at: string
}

interface Invoice {
  id: string
  client_id: string
  invoice_number: string
  billing_advice_id: string | null
  amount: number
  currency: string
  tax_amount: number
  total_amount: number
  status: "draft" | "issued" | "paid" | "overdue" | "cancelled"
  issue_date: string
  due_date: string
  paid_date: string | null
  description: string
  line_items: unknown
  pdf_url: string | null
  created_at: string
}

interface HistoryEvent {
  id: string
  client_id: string
  event_type: string
  event_description: string
  reference_id: string | null
  reference_type: string | null
  amount: number | null
  currency: string
  performed_by: string | null
  event_date: string
}

type TabId = "overview" | "advice" | "invoices" | "history"

// -- Helpers -----------------------------------------------------------------

function formatCurrency(amount: number, currency = "USD") {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount)
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

function formatMonth(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
  })
}

function daysUntil(dateStr: string) {
  const diff = new Date(dateStr).getTime() - Date.now()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

// -- Status Badge ------------------------------------------------------------

function StatusBadge({ status }: { status: string }) {
  const { t } = useLanguage()
  const config: Record<string, { labelKey: string; className: string }> = {
    pending: { labelKey: "client.billing.pending", className: "bg-amber-500/10 text-amber-400 border-amber-500/20" },
    approved: { labelKey: "client.billing.approved", className: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" },
    rejected: { labelKey: "client.billing.rejected", className: "bg-red-500/10 text-red-400 border-red-500/20" },
    draft: { labelKey: "client.billing.draft", className: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20" },
    issued: { labelKey: "client.billing.issued", className: "bg-blue-500/10 text-blue-400 border-blue-500/20" },
    paid: { labelKey: "client.billing.paid", className: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" },
    overdue: { labelKey: "client.billing.overdue", className: "bg-red-500/10 text-red-400 border-red-500/20" },
    cancelled: { labelKey: "client.billing.cancelled", className: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20" },
  }
  const c = config[status] || { labelKey: "client.billing.pending", className: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20" }
  return <Badge variant="outline" className={c.className}>{t(c.labelKey)}</Badge>
}

// -- Demo Data ---------------------------------------------------------------

function getDemoSummary(): BillingSummary {
  return { totalOutstanding: 47250.0, totalPaid: 234680.0, pendingApprovals: 2, overdueCount: 1, invoiceCount: 14 }
}

function getDemoAdvice(): BillingAdvice[] {
  return [
    { id: "ba-1", client_id: "c-1", billing_month: "2026-02-01", total_amount: 24500, currency: "USD", engineer_count: 3, status: "pending", notes: "3 engineers deployed: 2x Senior Network, 1x Cloud Architect", approved_by: null, approved_at: null, created_at: "2026-02-01T09:00:00Z" },
    { id: "ba-2", client_id: "c-1", billing_month: "2026-01-01", total_amount: 22750, currency: "USD", engineer_count: 3, status: "pending", notes: "3 engineers deployed: 2x Senior Network, 1x Cloud Architect. One engineer on-call 24/7 for 5 days.", approved_by: null, approved_at: null, created_at: "2026-01-01T09:00:00Z" },
    { id: "ba-3", client_id: "c-1", billing_month: "2025-12-01", total_amount: 19800, currency: "USD", engineer_count: 2, status: "approved", notes: "2 engineers deployed for data centre migration project", approved_by: "John Admin", approved_at: "2025-12-15T14:30:00Z", created_at: "2025-12-01T09:00:00Z" },
    { id: "ba-4", client_id: "c-1", billing_month: "2025-11-01", total_amount: 19800, currency: "USD", engineer_count: 2, status: "approved", notes: "2 engineers deployed for data centre migration project", approved_by: "John Admin", approved_at: "2025-11-14T11:00:00Z", created_at: "2025-11-01T09:00:00Z" },
    { id: "ba-5", client_id: "c-1", billing_month: "2025-10-01", total_amount: 15400, currency: "USD", engineer_count: 2, status: "approved", notes: "2 engineers: network configuration and security audit", approved_by: "John Admin", approved_at: "2025-10-12T09:15:00Z", created_at: "2025-10-01T09:00:00Z" },
  ]
}

function getDemoInvoices(): Invoice[] {
  return [
    { id: "inv-1", client_id: "c-1", invoice_number: "FIX-2026-0201", billing_advice_id: "ba-3", amount: 19800, currency: "USD", tax_amount: 0, total_amount: 19800, status: "issued", issue_date: "2026-01-15T00:00:00Z", due_date: "2026-02-14T00:00:00Z", paid_date: null, description: "IT Engineering Services - December 2025", line_items: null, pdf_url: null, created_at: "2026-01-15T00:00:00Z" },
    { id: "inv-2", client_id: "c-1", invoice_number: "FIX-2025-1103", billing_advice_id: "ba-4", amount: 19800, currency: "USD", tax_amount: 0, total_amount: 19800, status: "overdue", issue_date: "2025-12-01T00:00:00Z", due_date: "2025-12-31T00:00:00Z", paid_date: null, description: "IT Engineering Services - November 2025", line_items: null, pdf_url: null, created_at: "2025-12-01T00:00:00Z" },
    { id: "inv-3", client_id: "c-1", invoice_number: "FIX-2025-1002", billing_advice_id: "ba-5", amount: 15400, currency: "USD", tax_amount: 0, total_amount: 15400, status: "paid", issue_date: "2025-11-01T00:00:00Z", due_date: "2025-11-30T00:00:00Z", paid_date: "2025-11-22T00:00:00Z", description: "IT Engineering Services - October 2025", line_items: null, pdf_url: null, created_at: "2025-11-01T00:00:00Z" },
    { id: "inv-4", client_id: "c-1", invoice_number: "FIX-2025-0901", billing_advice_id: null, amount: 12600, currency: "USD", tax_amount: 0, total_amount: 12600, status: "paid", issue_date: "2025-10-01T00:00:00Z", due_date: "2025-10-31T00:00:00Z", paid_date: "2025-10-18T00:00:00Z", description: "IT Engineering Services - September 2025", line_items: null, pdf_url: null, created_at: "2025-10-01T00:00:00Z" },
    { id: "inv-5", client_id: "c-1", invoice_number: "FIX-2025-0802", billing_advice_id: null, amount: 18200, currency: "USD", tax_amount: 0, total_amount: 18200, status: "paid", issue_date: "2025-09-01T00:00:00Z", due_date: "2025-09-30T00:00:00Z", paid_date: "2025-09-25T00:00:00Z", description: "IT Engineering Services - August 2025", line_items: null, pdf_url: null, created_at: "2025-09-01T00:00:00Z" },
    { id: "inv-6", client_id: "c-1", invoice_number: "FIX-2025-0703", billing_advice_id: null, amount: 14280, currency: "USD", tax_amount: 0, total_amount: 14280, status: "paid", issue_date: "2025-08-01T00:00:00Z", due_date: "2025-08-31T00:00:00Z", paid_date: "2025-08-20T00:00:00Z", description: "IT Engineering Services - July 2025", line_items: null, pdf_url: null, created_at: "2025-08-01T00:00:00Z" },
  ]
}

function getDemoHistory(): HistoryEvent[] {
  return [
    { id: "h-1", client_id: "c-1", event_type: "advice_created", event_description: "advice_created|February 2026", reference_id: "ba-1", reference_type: "billing_advice", amount: 24500, currency: "USD", performed_by: "System", event_date: "2026-02-01T09:00:00Z" },
    { id: "h-2", client_id: "c-1", event_type: "advice_created", event_description: "advice_created|January 2026", reference_id: "ba-2", reference_type: "billing_advice", amount: 22750, currency: "USD", performed_by: "System", event_date: "2026-01-01T09:00:00Z" },
    { id: "h-3", client_id: "c-1", event_type: "invoice_issued", event_description: "invoice_issued|FIX-2026-0201|December 2025", reference_id: "inv-1", reference_type: "invoice", amount: 19800, currency: "USD", performed_by: "FixoreIT Finance", event_date: "2026-01-15T10:00:00Z" },
    { id: "h-4", client_id: "c-1", event_type: "advice_approved", event_description: "advice_approved|December 2025", reference_id: "ba-3", reference_type: "billing_advice", amount: 19800, currency: "USD", performed_by: "John Admin", event_date: "2025-12-15T14:30:00Z" },
    { id: "h-5", client_id: "c-1", event_type: "invoice_overdue", event_description: "invoice_overdue|FIX-2025-1103", reference_id: "inv-2", reference_type: "invoice", amount: 19800, currency: "USD", performed_by: "System", event_date: "2026-01-01T00:00:00Z" },
    { id: "h-6", client_id: "c-1", event_type: "payment_received", event_description: "payment_received|FIX-2025-1002", reference_id: "inv-3", reference_type: "invoice", amount: 15400, currency: "USD", performed_by: "System", event_date: "2025-11-22T08:30:00Z" },
    { id: "h-7", client_id: "c-1", event_type: "advice_approved", event_description: "advice_approved|November 2025", reference_id: "ba-4", reference_type: "billing_advice", amount: 19800, currency: "USD", performed_by: "John Admin", event_date: "2025-11-14T11:00:00Z" },
    { id: "h-8", client_id: "c-1", event_type: "payment_received", event_description: "payment_received|FIX-2025-0901", reference_id: "inv-4", reference_type: "invoice", amount: 12600, currency: "USD", performed_by: "System", event_date: "2025-10-18T14:00:00Z" },
    { id: "h-9", client_id: "c-1", event_type: "advice_approved", event_description: "advice_approved|October 2025", reference_id: "ba-5", reference_type: "billing_advice", amount: 15400, currency: "USD", performed_by: "John Admin", event_date: "2025-10-12T09:15:00Z" },
    { id: "h-10", client_id: "c-1", event_type: "payment_received", event_description: "payment_received|FIX-2025-0802", reference_id: "inv-5", reference_type: "invoice", amount: 18200, currency: "USD", performed_by: "System", event_date: "2025-09-25T11:00:00Z" },
  ]
}

function getTranslatedEventDescription(t: (key: string, params?: Record<string, string | number>) => string, eventDesc: string): string {
  const [eventType, ...params] = eventDesc.split('|')
  
  switch (eventType) {
    case 'advice_created':
      return `Billing advice for ${params[0] || 'Unknown'} generated`
    case 'advice_approved':
      return `Billing advice for ${params[0] || 'Unknown'} approved`
    case 'invoice_issued':
      return `Invoice ${params[0] || 'Unknown'} issued for ${params[1] || 'Unknown'} services`
    case 'invoice_overdue':
      return `Invoice ${params[0] || 'Unknown'} marked overdue - payment past due date`
    case 'payment_received':
      return `Payment received for Invoice ${params[0] || 'Unknown'}`
    default:
      return eventDesc
  }
}

// == Main Page Component =====================================================

export default function BillingPage() {
  const { t } = useLanguage()
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<TabId>("overview")
  const [summary, setSummary] = useState<BillingSummary>(getDemoSummary())
  const [advice, setAdvice] = useState<BillingAdvice[]>(getDemoAdvice())
  const [invoices, setInvoices] = useState<Invoice[]>(getDemoInvoices())
  const [history, setHistory] = useState<HistoryEvent[]>(getDemoHistory())
  const [loading, setLoading] = useState(false)

  // Filters
  const [invoiceFilter, setInvoiceFilter] = useState("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc")

  // Modals
  const [selectedAdvice, setSelectedAdvice] = useState<BillingAdvice | null>(null)
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null)
  const [rejectReason, setRejectReason] = useState("")
  const [showRejectForm, setShowRejectForm] = useState(false)
  const [processing, setProcessing] = useState(false)

  const loadData = useCallback(async () => {
    try {
      setLoading(true)
      const clientId = typeof window !== "undefined" ? localStorage.getItem("client_id") : null
      if (!clientId) return
      const res = await fetch(`/api/billing?client_id=${clientId}&type=overview`)
      if (res.ok) {
        const data = await res.json()
        if (data.summary) setSummary(data.summary)
        if (data.advice?.length) setAdvice(data.advice)
        if (data.invoices?.length) setInvoices(data.invoices)
        if (data.history?.length) setHistory(data.history)
      }
    } catch {
      // Use demo data on error
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadData() }, [loadData])

  // Approve billing advice
  async function handleApprove(adv: BillingAdvice) {
    setProcessing(true)
    try {
      await fetch("/api/billing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "approve_advice", adviceId: adv.id, approvedBy: "Client User" }),
      })
      setAdvice((prev) => prev.map((a) => a.id === adv.id ? { ...a, status: "approved", approved_at: new Date().toISOString(), approved_by: "Client User" } : a))
      setSummary((prev) => ({ ...prev, pendingApprovals: Math.max(0, prev.pendingApprovals - 1) }))
      setSelectedAdvice(null)
    } catch { /* noop */ } finally { setProcessing(false) }
  }

  // Reject billing advice
  async function handleReject(adv: BillingAdvice) {
    setProcessing(true)
    try {
      await fetch("/api/billing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reject_advice", adviceId: adv.id, rejectedBy: "Client User", reason: rejectReason }),
      })
      setAdvice((prev) => prev.map((a) => a.id === adv.id ? { ...a, status: "rejected" } : a))
      setSummary((prev) => ({ ...prev, pendingApprovals: Math.max(0, prev.pendingApprovals - 1) }))
      setSelectedAdvice(null)
      setShowRejectForm(false)
      setRejectReason("")
    } catch { /* noop */ } finally { setProcessing(false) }
  }

  // Filtered & sorted invoices
  const filteredInvoices = invoices
    .filter((inv) => invoiceFilter === "all" || inv.status === invoiceFilter)
    .filter((inv) =>
      searchQuery === "" ||
      inv.invoice_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.description.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      const da = new Date(a.issue_date).getTime()
      const db = new Date(b.issue_date).getTime()
      return sortOrder === "desc" ? db - da : da - db
    })

  const tabs: { id: TabId; label: string; icon: React.ReactNode; count?: number }[] = [
    { id: "overview", label: t('client.billing.overview'), icon: <TrendingUp className="h-4 w-4" /> },
    { id: "advice", label: t('client.billing.billingAdvice'), icon: <FileCheck className="h-4 w-4" />, count: summary.pendingApprovals },
    { id: "invoices", label: t('client.billing.invoices'), icon: <Receipt className="h-4 w-4" />, count: summary.overdueCount },
    { id: "history", label: t('client.billing.history'), icon: <History className="h-4 w-4" /> },
  ]

  const eventTypeIcons: Record<string, React.ReactNode> = {
    advice_created: <FileText className="h-4 w-4 text-blue-400" />,
    advice_approved: <CheckCircle2 className="h-4 w-4 text-emerald-400" />,
    advice_rejected: <XCircle className="h-4 w-4 text-red-400" />,
    invoice_issued: <Send className="h-4 w-4 text-blue-400" />,
    invoice_overdue: <AlertTriangle className="h-4 w-4 text-red-400" />,
    payment_received: <DollarSign className="h-4 w-4 text-emerald-400" />,
    invoice_downloaded: <Download className="h-4 w-4 text-zinc-400" />,
  }

  // -------------------------------------------------------------------------

  return (
    <div className="min-h-screen bg-gray-50">
    {/* Header */}
    <div className="border-b border-gray-200 bg-white sticky top-0 z-30">
        <div className="max-w-[1400px] mx-auto px-4 py-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#00e5a0]/10 flex items-center justify-center">
              <CreditCard className="h-5 w-5 text-[#00e5a0]" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-gray-900">{t('client.billingPageTitle')}</h1>
              <p className="text-sm text-gray-500">{t('client.billingPageDesc')}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={loadData}
                disabled={loading}
                className="bg-white border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
                {t('client.billing.refresh')}
              </Button>
            <Button
              size="sm"
              className="bg-teal-600 text-white hover:bg-teal-700 font-medium"
              onClick={() => setActiveTab("advice")}
            >
              <FileCheck className="h-4 w-4 mr-2" />
              {t('client.reviewPending')} ({summary.pendingApprovals})
            </Button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="max-w-[1400px] mx-auto px-4">
          <div className="flex gap-1 overflow-x-auto pb-px">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? "border-teal-600 text-teal-700"
                    : "border-transparent text-gray-600 hover:text-gray-800"
                }`}
              >
                {tab.icon}
                {tab.label}
                {tab.count !== undefined && tab.count > 0 && (
                  <span className="ml-1 px-1.5 py-0.5 text-xs rounded-full bg-red-500/20 text-red-400">
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-4 py-6">
        {/* ============ OVERVIEW TAB ============ */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="bg-white border-gray-200">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">{t('client.outstanding')}</span>
                    <div className="h-8 w-8 rounded-lg bg-amber-100 flex items-center justify-center">
                      <Clock className="h-4 w-4 text-amber-600" />
                    </div>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{formatCurrency(summary.totalOutstanding)}</p>
                  <p className="text-xs text-gray-500 mt-1">{t('client.billing.outstandingDesc')} {summary.invoiceCount - summary.overdueCount > 0 ? summary.invoiceCount - 4 : 1} {t('client.billing.issuedInvoices')}</p>
                </CardContent>
              </Card>
              <Card className="bg-white border-gray-200">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">{t('client.billing.totalPaid')}</span>
                    <div className="h-8 w-8 rounded-lg bg-emerald-100 flex items-center justify-center">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    </div>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{formatCurrency(summary.totalPaid)}</p>
                  <p className="text-xs text-gray-500 mt-1">{t('client.billing.lifetimePayments')}</p>
                </CardContent>
              </Card>
              <Card className="bg-white border-gray-200">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">{t('client.billing.pendingApprovals')}</span>
                    <div className="h-8 w-8 rounded-lg bg-blue-100 flex items-center justify-center">
                      <FileCheck className="h-4 w-4 text-blue-600" />
                    </div>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{summary.pendingApprovals}</p>
                  <p className="text-xs text-gray-500 mt-1">{t('client.billing.billingAdviceAwaitingReview')}</p>
                </CardContent>
              </Card>
              <Card className={`border-gray-200 ${summary.overdueCount > 0 ? "bg-red-50" : "bg-white"}`}>
                <CardContent className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">{t('client.overdue')}</span>
                    <div className={`h-8 w-8 rounded-lg flex items-center justify-center ${summary.overdueCount > 0 ? "bg-red-100" : "bg-gray-100"}`}>
                      <AlertTriangle className={`h-4 w-4 ${summary.overdueCount > 0 ? "text-red-600" : "text-gray-500"}`} />
                    </div>
                  </div>
                  <p className={`text-2xl font-bold ${summary.overdueCount > 0 ? "text-red-600" : "text-gray-900"}`}>{summary.overdueCount}</p>
                  <p className="text-xs text-gray-500 mt-1">{summary.overdueCount > 0 ? t('client.requireImmediateAttention') : t('client.allInvoicesUpToDate')}</p>
                </CardContent>
              </Card>
            </div>

            {/* Pending Approvals Quick Access */}
            {summary.pendingApprovals > 0 && (
              <Card className="bg-amber-50 border-amber-200">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base text-amber-700 flex items-center gap-2">
                    <FileCheck className="h-4 w-4" />
                    {t('client.billingAdviceAwaitingYourApproval')}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {advice.filter((a) => a.status === "pending").map((adv) => (
                    <div
                      key={adv.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-lg bg-[#111] border border-white/[0.06] hover:border-amber-500/30 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg bg-amber-500/10 flex items-center justify-center shrink-0">
                          <Calendar className="h-5 w-5 text-amber-400" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-white">{formatMonth(adv.billing_month)}</p>
                          <p className="text-xs text-zinc-500">{adv.engineer_count} {t('client.engineersDeployed')}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-lg font-semibold text-white">{formatCurrency(adv.total_amount, adv.currency)}</span>
                        <Button
                          size="sm"
                          className="bg-[#00e5a0] text-[#0a0a0a] hover:bg-[#00e5a0]/90 font-medium"
                          onClick={() => setSelectedAdvice(adv)}
                        >
                          {t('client.billing.review')}
                          <ChevronRight className="h-4 w-4 ml-1" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Recent Invoices */}
            <Card className="bg-[#111] border-white/[0.06]">
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <CardTitle className="text-base text-white flex items-center gap-2">
                  <Receipt className="h-4 w-4 text-[#00e5a0]" />
                  {t('client.billing.recentInvoices')}
                </CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setActiveTab("invoices")}
                  className="text-zinc-400 hover:text-white"
                >
                  {t('client.billing.viewAll')} <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {invoices.slice(0, 5).map((inv) => (
                    <div
                      key={inv.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-lg hover:bg-white/[0.03] transition-colors cursor-pointer"
                      onClick={() => setSelectedInvoice(inv)}
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-lg bg-white/[0.05] flex items-center justify-center shrink-0">
                          <FileText className="h-4 w-4 text-zinc-400" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-white">{inv.invoice_number}</p>
                          <p className="text-xs text-zinc-500">{inv.description}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 sm:gap-4">
                        <StatusBadge status={inv.status} />
                        <span className="text-sm font-semibold text-white min-w-[90px] text-right">{formatCurrency(inv.total_amount, inv.currency)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card className="bg-[#111] border-white/[0.06]">
              <CardHeader className="flex flex-row items-center justify-between pb-3">
                <CardTitle className="text-base text-white flex items-center gap-2">
                  <History className="h-4 w-4 text-[#00e5a0]" />
                  {t('client.billing.recentActivity')}
                </CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setActiveTab("history")}
                  className="text-zinc-400 hover:text-white"
                >
                  {t('client.billing.viewAll')} <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </CardHeader>
              <CardContent>
                <div className="space-y-1">
                  {history.slice(0, 6).map((evt) => (
                    <div key={evt.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-white/[0.03] transition-colors">
                      <div className="h-8 w-8 rounded-full bg-white/[0.05] flex items-center justify-center shrink-0 mt-0.5">
                        {eventTypeIcons[evt.event_type] || <History className="h-4 w-4 text-zinc-500" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-zinc-300">{getTranslatedEventDescription(t, evt.event_description)}</p>
                        <p className="text-xs text-zinc-600 mt-0.5">{formatDate(evt.event_date)} &middot; {evt.performed_by || "System"}</p>
                      </div>
                      {evt.amount && (
                        <span className="text-sm font-medium text-zinc-400 shrink-0">{formatCurrency(evt.amount, evt.currency)}</span>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* ============ BILLING ADVICE TAB ============ */}
        {activeTab === "advice" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">Monthly Billing Advice</h2>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="bg-amber-500/10 text-amber-400 border-amber-500/20">
                  {advice.filter((a) => a.status === "pending").length} Pending
                </Badge>
              </div>
            </div>

            <div className="space-y-3">
              {advice.map((adv) => (
                <Card key={adv.id} className={`border-white/[0.06] transition-colors ${adv.status === "pending" ? "bg-[#111] border-amber-500/20 hover:border-amber-500/40" : "bg-[#111] hover:border-white/10"}`}>
                  <CardContent className="p-5">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="flex items-start gap-4">
                        <div className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 ${
                          adv.status === "pending" ? "bg-amber-500/10" : adv.status === "approved" ? "bg-emerald-500/10" : "bg-red-500/10"
                        }`}>
                          <Calendar className={`h-6 w-6 ${
                            adv.status === "pending" ? "text-amber-400" : adv.status === "approved" ? "text-emerald-400" : "text-red-400"
                          }`} />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="text-base font-semibold text-white">{formatMonth(adv.billing_month)}</h3>
                            <StatusBadge status={adv.status} />
                          </div>
                          <p className="text-sm text-zinc-400 mb-2">{adv.notes}</p>
                          <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-500">
                            <span className="flex items-center gap-1">
                              <Building2 className="h-3.5 w-3.5" />
                              {adv.engineer_count} engineer{adv.engineer_count !== 1 ? "s" : ""}
                            </span>
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3.5 w-3.5" />
                              Created {formatDate(adv.created_at)}
                            </span>
                            {adv.approved_by && (
                              <span className="flex items-center gap-1">
                                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                                Approved by {adv.approved_by}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 lg:shrink-0">
                        <span className="text-xl font-bold text-white">{formatCurrency(adv.total_amount, adv.currency)}</span>
                        {adv.status === "pending" && (
                          <Button
                            size="sm"
                            className="bg-[#00e5a0] text-[#0a0a0a] hover:bg-[#00e5a0]/90 font-medium"
                            onClick={() => setSelectedAdvice(adv)}
                          >
                            {t('client.billing.review')}
                          </Button>
                        )}
                        {adv.status !== "pending" && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="bg-transparent border-white/10 text-zinc-400 hover:text-white"
                            onClick={() => setSelectedAdvice(adv)}
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            View
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* ============ INVOICES TAB ============ */}
        {activeTab === "invoices" && (
          <div className="space-y-4">
            {/* Filters Bar */}
            <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
                <Input
                  placeholder="Search invoices..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 bg-[#111] border-white/[0.06] text-white placeholder:text-zinc-600 focus:border-[#00e5a0]/50"
                />
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center bg-[#111] border border-white/[0.06] rounded-lg overflow-hidden">
                  {["all", "issued", "paid", "overdue"].map((f) => (
                    <button
                      key={f}
                      onClick={() => setInvoiceFilter(f)}
                      className={`px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                        invoiceFilter === f
                          ? "bg-[#00e5a0]/10 text-[#00e5a0]"
                          : "text-zinc-500 hover:text-zinc-300"
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSortOrder(sortOrder === "desc" ? "asc" : "desc")}
                  className="bg-transparent border-white/10 text-zinc-400 hover:text-white"
                >
                  <ArrowUpDown className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Invoices Table */}
            <Card className="bg-[#111] border-white/[0.06] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-white/[0.06]">
                      <th className="px-5 py-3 text-left text-xs font-medium text-zinc-500 uppercase tracking-wider">Invoice</th>
                      <th className="px-5 py-3 text-left text-xs font-medium text-zinc-500 uppercase tracking-wider">Description</th>
                      <th className="px-5 py-3 text-left text-xs font-medium text-zinc-500 uppercase tracking-wider">Status</th>
                      <th className="px-5 py-3 text-left text-xs font-medium text-zinc-500 uppercase tracking-wider">Issue Date</th>
                      <th className="px-5 py-3 text-left text-xs font-medium text-zinc-500 uppercase tracking-wider">Due Date</th>
                      <th className="px-5 py-3 text-right text-xs font-medium text-zinc-500 uppercase tracking-wider">Amount</th>
                      <th className="px-5 py-3 text-right text-xs font-medium text-zinc-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.04]">
                    {filteredInvoices.map((inv) => {
                      const dueDays = daysUntil(inv.due_date)
                      return (
                        <tr key={inv.id} className="hover:bg-white/[0.02] transition-colors">
                          <td className="px-5 py-4">
                            <span className="text-sm font-medium text-white">{inv.invoice_number}</span>
                          </td>
                          <td className="px-5 py-4">
                            <span className="text-sm text-zinc-400">{inv.description}</span>
                          </td>
                          <td className="px-5 py-4">
                            <StatusBadge status={inv.status} />
                          </td>
                          <td className="px-5 py-4">
                            <span className="text-sm text-zinc-400">{formatDate(inv.issue_date)}</span>
                          </td>
                          <td className="px-5 py-4">
                            <div>
                              <span className="text-sm text-zinc-400">{formatDate(inv.due_date)}</span>
                              {inv.status === "issued" && dueDays > 0 && dueDays <= 7 && (
                                <p className="text-xs text-amber-400 mt-0.5">Due in {dueDays} day{dueDays !== 1 ? "s" : ""}</p>
                              )}
                              {inv.status === "overdue" && (
                                <p className="text-xs text-red-400 mt-0.5">{Math.abs(dueDays)} day{Math.abs(dueDays) !== 1 ? "s" : ""} overdue</p>
                              )}
                              {inv.status === "paid" && inv.paid_date && (
                                <p className="text-xs text-emerald-500 mt-0.5">Paid {formatDate(inv.paid_date)}</p>
                              )}
                            </div>
                          </td>
                          <td className="px-5 py-4 text-right">
                            <span className="text-sm font-semibold text-white">{formatCurrency(inv.total_amount, inv.currency)}</span>
                          </td>
                          <td className="px-5 py-4 text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0 text-zinc-500 hover:text-white"
                                onClick={() => setSelectedInvoice(inv)}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0 text-zinc-500 hover:text-white"
                              >
                                <Download className="h-4 w-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
                {filteredInvoices.length === 0 && (
                  <div className="flex flex-col items-center justify-center py-16 text-zinc-500">
                    <Receipt className="h-10 w-10 mb-3 text-zinc-600" />
                    <p className="text-sm">No invoices found</p>
                    <p className="text-xs text-zinc-600 mt-1">Try adjusting your filters</p>
                  </div>
                )}
              </div>
            </Card>
          </div>
        )}

        {/* ============ HISTORY TAB ============ */}
        {activeTab === "history" && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-white">Billing History</h2>
            <Card className="bg-[#111] border-white/[0.06]">
              <CardContent className="p-0">
                <div className="divide-y divide-white/[0.04]">
                  {history.map((evt, idx) => (
                    <div key={evt.id} className="flex items-start gap-4 p-5 hover:bg-white/[0.02] transition-colors">
                      <div className="relative flex flex-col items-center">
                        <div className="h-9 w-9 rounded-full bg-white/[0.05] flex items-center justify-center shrink-0">
                          {eventTypeIcons[evt.event_type] || <History className="h-4 w-4 text-zinc-500" />}
                        </div>
                        {idx < history.length - 1 && (
                          <div className="w-px h-full bg-white/[0.06] absolute top-10 left-1/2 -translate-x-1/2" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0 pt-1">
                        <p className="text-sm text-zinc-200">{evt.event_description}</p>
                        <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-zinc-600">
                          <span>{formatDate(evt.event_date)}</span>
                          <span>&middot;</span>
                          <span>{evt.performed_by || "System"}</span>
                          {evt.reference_type && (
                            <>
                              <span>&middot;</span>
                              <span className="capitalize">{evt.reference_type.replace("_", " ")}</span>
                            </>
                          )}
                        </div>
                      </div>
                      {evt.amount && (
                        <span className={`text-sm font-semibold shrink-0 pt-1 ${
                          evt.event_type === "payment_received" ? "text-emerald-400" :
                          evt.event_type === "invoice_overdue" ? "text-red-400" : "text-zinc-300"
                        }`}>
                          {evt.event_type === "payment_received" ? "+" : ""}{formatCurrency(evt.amount, evt.currency)}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      {/* ============ ADVICE DETAIL MODAL ============ */}
      {selectedAdvice && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => { setSelectedAdvice(null); setShowRejectForm(false); setRejectReason("") }}>
          <div className="bg-[#141414] border border-white/[0.08] rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-white/[0.06] flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-white">Billing Advice</h3>
                <p className="text-sm text-zinc-500">{formatMonth(selectedAdvice.billing_month)}</p>
              </div>
              <button onClick={() => { setSelectedAdvice(null); setShowRejectForm(false); setRejectReason("") }} className="h-8 w-8 rounded-lg hover:bg-white/10 flex items-center justify-center text-zinc-400 hover:text-white transition-colors">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-6 space-y-5">
              <div className="flex items-center justify-between">
                <span className="text-sm text-zinc-500">Status</span>
                <StatusBadge status={selectedAdvice.status} />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-zinc-500">Total Amount</span>
                <span className="text-xl font-bold text-white">{formatCurrency(selectedAdvice.total_amount, selectedAdvice.currency)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-zinc-500">Engineers Deployed</span>
                <span className="text-sm text-white">{selectedAdvice.engineer_count}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-zinc-500">Generated</span>
                <span className="text-sm text-zinc-300">{formatDate(selectedAdvice.created_at)}</span>
              </div>
              {selectedAdvice.approved_by && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-zinc-500">Approved By</span>
                  <span className="text-sm text-zinc-300">{selectedAdvice.approved_by} on {formatDate(selectedAdvice.approved_at!)}</span>
                </div>
              )}
              {selectedAdvice.notes && (
                <div className="p-4 rounded-lg bg-white/[0.03] border border-white/[0.06]">
                  <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider mb-2">Details</p>
                  <p className="text-sm text-zinc-300 leading-relaxed">{selectedAdvice.notes}</p>
                </div>
              )}

              {/* Reject form */}
              {showRejectForm && (
                <div className="p-4 rounded-lg bg-red-950/20 border border-red-500/20 space-y-3">
                  <p className="text-sm font-medium text-red-300">Reason for Rejection</p>
                  <textarea
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    placeholder="Please provide a reason..."
                    rows={3}
                    className="w-full px-3 py-2 rounded-lg bg-[#111] border border-white/[0.08] text-sm text-white placeholder:text-zinc-600 resize-none focus:outline-none focus:border-red-500/40"
                  />
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => { setShowRejectForm(false); setRejectReason("") }}
                      className="bg-transparent border-white/10 text-zinc-400 hover:text-white"
                    >
                      Cancel
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => handleReject(selectedAdvice)}
                      disabled={processing || !rejectReason.trim()}
                      className="bg-red-600 text-white hover:bg-red-700"
                    >
                      {processing ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Ban className="h-4 w-4 mr-1" />}
                      Confirm Rejection
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {/* Actions */}
            {selectedAdvice.status === "pending" && !showRejectForm && (
              <div className="p-6 border-t border-white/[0.06] flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1 bg-transparent border-red-500/30 text-red-400 hover:bg-red-500/10 hover:border-red-500/50"
                  onClick={() => setShowRejectForm(true)}
                  disabled={processing}
                >
                  <XCircle className="h-4 w-4 mr-2" />
                  Reject
                </Button>
                <Button
                  className="flex-1 bg-[#00e5a0] text-[#0a0a0a] hover:bg-[#00e5a0]/90 font-medium"
                  onClick={() => handleApprove(selectedAdvice)}
                  disabled={processing}
                >
                  {processing ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <CheckCheck className="h-4 w-4 mr-2" />}
                  Approve
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ============ INVOICE DETAIL MODAL ============ */}
      {selectedInvoice && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setSelectedInvoice(null)}>
          <div className="bg-[#141414] border border-white/[0.08] rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-white/[0.06] flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-white">{selectedInvoice.invoice_number}</h3>
                <p className="text-sm text-zinc-500">{selectedInvoice.description}</p>
              </div>
              <button onClick={() => setSelectedInvoice(null)} className="h-8 w-8 rounded-lg hover:bg-white/10 flex items-center justify-center text-zinc-400 hover:text-white transition-colors">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-zinc-500">Status</span>
                <StatusBadge status={selectedInvoice.status} />
              </div>
              <div className="h-px bg-white/[0.06]" />
              <div className="flex items-center justify-between">
                <span className="text-sm text-zinc-500">Subtotal</span>
                <span className="text-sm text-zinc-300">{formatCurrency(selectedInvoice.amount, selectedInvoice.currency)}</span>
              </div>
              {selectedInvoice.tax_amount > 0 && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-zinc-500">Tax</span>
                  <span className="text-sm text-zinc-300">{formatCurrency(selectedInvoice.tax_amount, selectedInvoice.currency)}</span>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-zinc-400">Total</span>
                <span className="text-xl font-bold text-white">{formatCurrency(selectedInvoice.total_amount, selectedInvoice.currency)}</span>
              </div>
              <div className="h-px bg-white/[0.06]" />
              <div className="flex items-center justify-between">
                <span className="text-sm text-zinc-500">Issue Date</span>
                <span className="text-sm text-zinc-300">{formatDate(selectedInvoice.issue_date)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-zinc-500">Due Date</span>
                <span className={`text-sm ${selectedInvoice.status === "overdue" ? "text-red-400 font-medium" : "text-zinc-300"}`}>
                  {formatDate(selectedInvoice.due_date)}
                  {selectedInvoice.status === "overdue" && ` (${Math.abs(daysUntil(selectedInvoice.due_date))} days overdue)`}
                </span>
              </div>
              {selectedInvoice.paid_date && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-zinc-500">Paid Date</span>
                  <span className="text-sm text-emerald-400">{formatDate(selectedInvoice.paid_date)}</span>
                </div>
              )}
            </div>
            <div className="p-6 border-t border-white/[0.06] flex gap-3">
              <Button
                variant="outline"
                className="flex-1 bg-transparent border-white/10 text-zinc-400 hover:text-white hover:border-white/20"
              >
                <Paperclip className="h-4 w-4 mr-2" />
                View Attachment
              </Button>
              <Button
                className="flex-1 bg-[#00e5a0] text-[#0a0a0a] hover:bg-[#00e5a0]/90 font-medium"
              >
                <Download className="h-4 w-4 mr-2" />
                Download PDF
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
