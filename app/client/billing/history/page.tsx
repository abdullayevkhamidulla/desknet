"use client"

import React from "react"

import {
  History, FileText, CheckCircle2, XCircle, Send, AlertTriangle,
  DollarSign, Download, ArrowLeft, Calendar, Filter,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { useState } from "react"
import Link from "next/link"
import { useTranslation } from "@/hooks/useTranslation"

function formatCurrency(a: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(a)
}
function formatDate(d: string, locale: string = "en-US") {
  return new Date(d).toLocaleDateString(locale, { year: "numeric", month: "short", day: "numeric" })
}

interface HistoryEvent {
  id: string; type: string; description: string; amount?: number; by: string; date: string;
}

const events: HistoryEvent[] = [
  { id: "h-1", type: "advice_created", description: "Billing advice for February 2026 generated", amount: 24500, by: "System", date: "2026-02-01T09:00:00Z" },
  { id: "h-2", type: "advice_created", description: "Billing advice for January 2026 generated", amount: 22750, by: "System", date: "2026-01-01T09:00:00Z" },
  { id: "h-3", type: "invoice_issued", description: "Invoice FIX-2026-0201 issued for December 2025 services", amount: 19800, by: "FixoreIT Finance", date: "2026-01-15T10:00:00Z" },
  { id: "h-4", type: "advice_approved", description: "Billing advice for December 2025 approved", amount: 19800, by: "John Admin", date: "2025-12-15T14:30:00Z" },
  { id: "h-5", type: "invoice_overdue", description: "Invoice FIX-2025-1103 marked overdue - payment past due date", amount: 19800, by: "System", date: "2026-01-01T00:00:00Z" },
  { id: "h-6", type: "payment_received", description: "Payment received for Invoice FIX-2025-1002", amount: 15400, by: "System", date: "2025-11-22T08:30:00Z" },
  { id: "h-7", type: "advice_approved", description: "Billing advice for November 2025 approved", amount: 19800, by: "John Admin", date: "2025-11-14T11:00:00Z" },
  { id: "h-8", type: "payment_received", description: "Payment received for Invoice FIX-2025-0901", amount: 12600, by: "System", date: "2025-10-18T14:00:00Z" },
  { id: "h-9", type: "advice_approved", description: "Billing advice for October 2025 approved", amount: 15400, by: "John Admin", date: "2025-10-12T09:15:00Z" },
  { id: "h-10", type: "payment_received", description: "Payment received for Invoice FIX-2025-0802", amount: 18200, by: "System", date: "2025-09-25T11:00:00Z" },
  { id: "h-11", type: "invoice_issued", description: "Invoice FIX-2025-1103 issued for November 2025 services", amount: 19800, by: "FixoreIT Finance", date: "2025-12-01T10:00:00Z" },
  { id: "h-12", type: "invoice_issued", description: "Invoice FIX-2025-1002 issued for October 2025 services", amount: 15400, by: "FixoreIT Finance", date: "2025-11-01T10:00:00Z" },
]

const typeIcons: Record<string, React.ReactNode> = {
  advice_created: <FileText className="h-4 w-4 text-blue-400" />,
  advice_approved: <CheckCircle2 className="h-4 w-4 text-emerald-400" />,
  advice_rejected: <XCircle className="h-4 w-4 text-red-400" />,
  invoice_issued: <Send className="h-4 w-4 text-blue-400" />,
  invoice_overdue: <AlertTriangle className="h-4 w-4 text-red-400" />,
  payment_received: <DollarSign className="h-4 w-4 text-emerald-400" />,
  invoice_downloaded: <Download className="h-4 w-4 text-zinc-400" />,
}

export default function BillingHistoryPage() {
  const { t } = useTranslation()
  const [filter, setFilter] = useState("all")
  const types = Array.from(new Set(events.map((e) => e.type)))
  const filtered = filter === "all" ? events : events.filter((e) => e.type === filter)

  const typeLabels: Record<string, string> = {
    advice_created: t("client.billing.adviceCreated"),
    advice_approved: t("client.billing.adviceApproved"),
    advice_rejected: t("client.billing.adviceRejected"),
    invoice_issued: t("client.billing.invoiceIssued"),
    invoice_overdue: t("client.billing.invoiceOverdue"),
    payment_received: t("client.billing.paymentReceived"),
    invoice_downloaded: t("client.billing.invoiceDownloaded"),
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <div className="max-w-[1000px] mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-8">
          <Link href="/client/billing">
            <Button variant="ghost" size="sm" className="text-zinc-400 hover:text-white">
              <ArrowLeft className="h-4 w-4 mr-1" /> {t("client.billing.billing")}
            </Button>
          </Link>
          <div className="h-4 w-px bg-white/10" />
          <div className="flex items-center gap-2">
            <History className="h-5 w-5 text-[#00e5a0]" />
            <h1 className="text-xl font-semibold text-white">{t("client.billing.billingHistoryTitle")}</h1>
          </div>
        </div>

        {/* Filter */}
        <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-1">
          <Filter className="h-4 w-4 text-zinc-500 shrink-0" />
          <button onClick={() => setFilter("all")} className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${filter === "all" ? "bg-[#00e5a0]/10 text-[#00e5a0]" : "text-zinc-500 hover:text-zinc-300 bg-[#111]"}`}>{t("client.billing.all")}</button>
          {types.map((t_key) => (
            <button key={t_key} onClick={() => setFilter(t_key)} className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${filter === t_key ? "bg-[#00e5a0]/10 text-[#00e5a0]" : "text-zinc-500 hover:text-zinc-300 bg-[#111]"}`}>
              {typeLabels[t_key] || t_key}
            </button>
          ))}
        </div>

        {/* Timeline */}
        <Card className="bg-[#111] border-white/[0.06]">
          <CardContent className="p-0">
            <div className="divide-y divide-white/[0.04]">
              {filtered.map((evt, idx) => {
                let description = evt.description
                if (evt.type === "advice_created") {
                  const month = new Date(evt.date).toLocaleDateString("en-US", { month: "long", year: "numeric" })
                  description = t("client.billing.billingAdviceFor").replace("{month}", month)
                } else if (evt.type === "invoice_issued") {
                  const month = new Date(evt.date).toLocaleDateString("en-US", { month: "long", year: "numeric" })
                  description = t("client.billing.invoiceForServices").replace("{month}", month).replace("{invoiceNumber}", evt.description.split("FIX-")[1]?.split(" ")[0] || "")
                } else if (evt.type === "advice_approved") {
                  const month = new Date(evt.date).toLocaleDateString("en-US", { month: "long", year: "numeric" })
                  description = t("client.billing.billingAdviceApprovedFor").replace("{month}", month)
                } else if (evt.type === "invoice_overdue") {
                  const invoiceNum = evt.description.split("FIX-")[1]?.split(" ")[0] || ""
                  description = t("client.billing.invoiceMarkedOverdue").replace("{invoiceNumber}", invoiceNum)
                } else if (evt.type === "payment_received") {
                  const invoiceNum = evt.description.split("FIX-")[1]?.split(" ")[0] || ""
                  description = t("client.billing.paymentReceivedFor").replace("{invoiceNumber}", invoiceNum)
                }
                return (
                  <div key={evt.id} className="flex items-start gap-4 p-5 hover:bg-white/[0.02] transition-colors">
                    <div className="relative flex flex-col items-center">
                      <div className="h-9 w-9 rounded-full bg-white/[0.05] flex items-center justify-center shrink-0">
                        {typeIcons[evt.type] || <History className="h-4 w-4 text-zinc-500" />}
                      </div>
                      {idx < filtered.length - 1 && (
                        <div className="w-px h-full bg-white/[0.06] absolute top-10 left-1/2 -translate-x-1/2" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0 pt-1">
                      <p className="text-sm text-zinc-200">{description}</p>
                      <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-zinc-600">
                        <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{formatDate(evt.date)}</span>
                        <span>&middot;</span>
                        <span>{evt.by === "System" ? t("client.billing.system") : evt.by}</span>
                      </div>
                    </div>
                    {evt.amount && (
                      <span className={`text-sm font-semibold shrink-0 pt-1 ${
                        evt.type === "payment_received" ? "text-emerald-400" :
                        evt.type === "invoice_overdue" ? "text-red-400" : "text-zinc-300"
                      }`}>
                        {evt.type === "payment_received" ? "+" : ""}{formatCurrency(evt.amount)}
                      </span>
                    )}
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
