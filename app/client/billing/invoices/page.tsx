"use client"

import { useState } from "react"
import {
  Receipt, FileText, Download, Eye, Search, ArrowUpDown, ArrowLeft,
  Calendar, X, Paperclip, DollarSign,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import Link from "next/link"
import { useTranslation } from "@/hooks/useTranslation"

function formatCurrency(a: number, c = "USD") {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: c }).format(a)
}
function formatDate(d: string) {
  return new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })
}
function daysUntil(d: string) {
  return Math.ceil((new Date(d).getTime() - Date.now()) / 86400000)
}

function StatusBadge({ status, t }: { status: string; t: (key: string) => string }) {
  const cfg: Record<string, { label: string; cls: string }> = {
    draft: { label: t("client.billing.draft"), cls: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20" },
    issued: { label: t("client.billing.issued"), cls: "bg-blue-500/10 text-blue-400 border-blue-500/20" },
    paid: { label: t("client.billing.paid"), cls: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" },
    overdue: { label: t("client.billing.overdue"), cls: "bg-red-500/10 text-red-400 border-red-500/20" },
    cancelled: { label: t("client.billing.cancelled"), cls: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20" },
  }
  const c = cfg[status] || cfg.draft
  return <Badge variant="outline" className={c.cls}>{c.label}</Badge>
}

interface Invoice {
  id: string; number: string; amount: number; taxAmount: number; total: number;
  currency: string; status: string; issueDate: string; dueDate: string; paidDate: string | null; description: string;
}

const demoInvoices: Invoice[] = [
  { id: "inv-1", number: "FIX-2026-0201", amount: 19800, taxAmount: 0, total: 19800, currency: "USD", status: "issued", issueDate: "2026-01-15", dueDate: "2026-02-14", paidDate: null, description: "IT Engineering Services - December 2025" },
  { id: "inv-2", number: "FIX-2025-1103", amount: 19800, taxAmount: 0, total: 19800, currency: "USD", status: "overdue", issueDate: "2025-12-01", dueDate: "2025-12-31", paidDate: null, description: "IT Engineering Services - November 2025" },
  { id: "inv-3", number: "FIX-2025-1002", amount: 15400, taxAmount: 0, total: 15400, currency: "USD", status: "paid", issueDate: "2025-11-01", dueDate: "2025-11-30", paidDate: "2025-11-22", description: "IT Engineering Services - October 2025" },
  { id: "inv-4", number: "FIX-2025-0901", amount: 12600, taxAmount: 0, total: 12600, currency: "USD", status: "paid", issueDate: "2025-10-01", dueDate: "2025-10-31", paidDate: "2025-10-18", description: "IT Engineering Services - September 2025" },
  { id: "inv-5", number: "FIX-2025-0802", amount: 18200, taxAmount: 0, total: 18200, currency: "USD", status: "paid", issueDate: "2025-09-01", dueDate: "2025-09-30", paidDate: "2025-09-25", description: "IT Engineering Services - August 2025" },
  { id: "inv-6", number: "FIX-2025-0703", amount: 14280, taxAmount: 0, total: 14280, currency: "USD", status: "paid", issueDate: "2025-08-01", dueDate: "2025-08-31", paidDate: "2025-08-20", description: "IT Engineering Services - July 2025" },
]

export default function InvoicesPage() {
  const { t } = useTranslation()
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState("all")
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc")
  const [selected, setSelected] = useState<Invoice | null>(null)

  const filtered = demoInvoices
    .filter((inv) => filter === "all" || inv.status === filter)
    .filter((inv) => !search || inv.number.toLowerCase().includes(search.toLowerCase()) || inv.description.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => sortDir === "desc" ? new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime() : new Date(a.issueDate).getTime() - new Date(b.issueDate).getTime())

  const filterLabels: Record<string, string> = {
    all: t("client.billing.all"),
    issued: t("client.billing.issued"),
    paid: t("client.billing.paid"),
    overdue: t("client.billing.overdue"),
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <div className="max-w-[1200px] mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-8">
          <Link href="/client/billing">
            <Button variant="ghost" size="sm" className="text-zinc-400 hover:text-white">
              <ArrowLeft className="h-4 w-4 mr-1" /> {t("client.billing.billing")}
            </Button>
          </Link>
          <div className="h-4 w-px bg-white/10" />
          <div className="flex items-center gap-2">
            <Receipt className="h-5 w-5 text-[#00e5a0]" />
            <h1 className="text-xl font-semibold text-white">{t("client.billing.invoices")}</h1>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between mb-5">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
            <Input placeholder={t("client.billing.searchInvoices")} value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10 bg-[#111] border-white/[0.06] text-white placeholder:text-zinc-600 focus:border-[#00e5a0]/50" />
          </div>
          <div className="flex items-center gap-2">
            <div className="flex bg-[#111] border border-white/[0.06] rounded-lg overflow-hidden">
              {["all", "issued", "paid", "overdue"].map((f) => (
                <button key={f} onClick={() => setFilter(f)} className={`px-3 py-1.5 text-xs font-medium transition-colors ${filter === f ? "bg-[#00e5a0]/10 text-[#00e5a0]" : "text-zinc-500 hover:text-zinc-300"}`}>{filterLabels[f]}</button>
              ))}
            </div>
            <Button variant="outline" size="sm" onClick={() => setSortDir(sortDir === "desc" ? "asc" : "desc")} className="bg-transparent border-white/10 text-zinc-400 hover:text-white">
              <ArrowUpDown className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Table */}
        <Card className="bg-[#111] border-white/[0.06] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/[0.06]">
                  <th className="px-5 py-3 text-left text-xs font-medium text-zinc-500 uppercase tracking-wider">{t("client.billing.invoice")}</th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-zinc-500 uppercase tracking-wider">{t("client.billing.description")}</th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-zinc-500 uppercase tracking-wider">{t("client.billing.status")}</th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-zinc-500 uppercase tracking-wider">{t("client.billing.issueDate")}</th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-zinc-500 uppercase tracking-wider">{t("client.billing.dueDate")}</th>
                  <th className="px-5 py-3 text-right text-xs font-medium text-zinc-500 uppercase tracking-wider">{t("client.billing.amount")}</th>
                  <th className="px-5 py-3 text-right text-xs font-medium text-zinc-500 uppercase tracking-wider">{t("client.billing.actions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {filtered.map((inv) => (
                  <tr key={inv.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-5 py-4 text-sm font-medium text-white">{inv.number}</td>
                    <td className="px-5 py-4 text-sm text-zinc-400">{inv.description}</td>
                    <td className="px-5 py-4"><StatusBadge status={inv.status} t={t} /></td>
                    <td className="px-5 py-4 text-sm text-zinc-400">{formatDate(inv.issueDate)}</td>
                    <td className="px-5 py-4">
                      <span className="text-sm text-zinc-400">{formatDate(inv.dueDate)}</span>
                      {inv.status === "overdue" && <p className="text-xs text-red-400">{Math.abs(daysUntil(inv.dueDate))}d {t("client.billing.overdue").toLowerCase()}</p>}
                      {inv.status === "paid" && inv.paidDate && <p className="text-xs text-emerald-500">{t("client.billing.paid")} {formatDate(inv.paidDate)}</p>}
                    </td>
                    <td className="px-5 py-4 text-right text-sm font-semibold text-white">{formatCurrency(inv.total, inv.currency)}</td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-zinc-500 hover:text-white" onClick={() => setSelected(inv)}><Eye className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-zinc-500 hover:text-white"><Download className="h-4 w-4" /></Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="flex flex-col items-center py-16 text-zinc-500">
                <Receipt className="h-10 w-10 mb-3 text-zinc-600" />
                <p className="text-sm">{t("client.billing.noInvoices")}</p>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Invoice Detail Modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setSelected(null)}>
          <div className="bg-[#141414] border border-white/[0.08] rounded-2xl max-w-lg w-full" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-white/[0.06] flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-white">{selected.number}</h3>
                <p className="text-sm text-zinc-500">{selected.description}</p>
              </div>
              <button onClick={() => setSelected(null)} className="h-8 w-8 rounded-lg hover:bg-white/10 flex items-center justify-center text-zinc-400 hover:text-white transition-colors">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex justify-between"><span className="text-sm text-zinc-500">{t("client.billing.status")}</span><StatusBadge status={selected.status} t={t} /></div>
              <div className="h-px bg-white/[0.06]" />
              <div className="flex justify-between"><span className="text-sm text-zinc-500">{t("client.billing.subtotal")}</span><span className="text-sm text-zinc-300">{formatCurrency(selected.amount)}</span></div>
              {selected.taxAmount > 0 && <div className="flex justify-between"><span className="text-sm text-zinc-500">{t("client.billing.taxAmount")}</span><span className="text-sm text-zinc-300">{formatCurrency(selected.taxAmount)}</span></div>}
              <div className="flex justify-between"><span className="text-sm font-medium text-zinc-400">{t("client.billing.totalAmount")}</span><span className="text-xl font-bold text-white">{formatCurrency(selected.total)}</span></div>
              <div className="h-px bg-white/[0.06]" />
              <div className="flex justify-between"><span className="text-sm text-zinc-500">{t("client.billing.issueDate")}</span><span className="text-sm text-zinc-300">{formatDate(selected.issueDate)}</span></div>
              <div className="flex justify-between"><span className="text-sm text-zinc-500">{t("client.billing.dueDate")}</span><span className={`text-sm ${selected.status === "overdue" ? "text-red-400" : "text-zinc-300"}`}>{formatDate(selected.dueDate)}</span></div>
              {selected.paidDate && <div className="flex justify-between"><span className="text-sm text-zinc-500">{t("client.billing.paidDate")}</span><span className="text-sm text-emerald-400">{formatDate(selected.paidDate)}</span></div>}
            </div>
            <div className="p-6 border-t border-white/[0.06] flex gap-3">
              <Button variant="outline" className="flex-1 bg-transparent border-white/10 text-zinc-400 hover:text-white"><Paperclip className="h-4 w-4 mr-2" />{t("client.billing.attachment")}</Button>
              <Button className="flex-1 bg-[#00e5a0] text-[#0a0a0a] hover:bg-[#00e5a0]/90 font-medium"><Download className="h-4 w-4 mr-2" />{t("client.billing.downloadInvoice")}</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
