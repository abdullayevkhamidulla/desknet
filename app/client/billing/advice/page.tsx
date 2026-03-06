"use client"

import { useState } from "react"
import {
  ScrollText, Calendar, Building2, CheckCircle2, Clock, XCircle, Eye,
  ChevronRight, Download, ArrowLeft, DollarSign, Users,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { useTranslation } from "@/hooks/useTranslation"

function formatCurrency(amount: number, currency = "USD") {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount)
}
function formatMonth(d: string) {
  return new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "long" })
}
function formatDate(d: string) {
  return new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })
}

interface Advice {
  id: string; month: string; amount: number; currency: string; engineers: number;
  status: "pending" | "approved" | "rejected"; notes: string; approvedBy?: string; approvedAt?: string; created: string;
  lineItems: { engineer: string; role: string; days: number; rate: number }[];
}

const demoAdvice: Advice[] = [
  { id: "ba-1", month: "2026-02-01", amount: 24500, currency: "USD", engineers: 3, status: "pending", notes: "3 engineers deployed: 2x Senior Network, 1x Cloud Architect", created: "2026-02-01T09:00:00Z", lineItems: [
    { engineer: "James O.", role: "Senior Network Engineer", days: 20, rate: 550 },
    { engineer: "Sarah K.", role: "Senior Network Engineer", days: 20, rate: 500 },
    { engineer: "Mike P.", role: "Cloud Architect", days: 10, rate: 650 },
  ]},
  { id: "ba-2", month: "2026-01-01", amount: 22750, currency: "USD", engineers: 3, status: "pending", notes: "3 engineers deployed. One engineer on-call 24/7 for 5 days.", created: "2026-01-01T09:00:00Z", lineItems: [
    { engineer: "James O.", role: "Senior Network Engineer", days: 20, rate: 550 },
    { engineer: "Sarah K.", role: "Senior Network Engineer", days: 15, rate: 500 },
    { engineer: "Mike P.", role: "Cloud Architect", days: 5, rate: 650 },
  ]},
  { id: "ba-3", month: "2025-12-01", amount: 19800, currency: "USD", engineers: 2, status: "approved", notes: "2 engineers for data centre migration", approvedBy: "John Admin", approvedAt: "2025-12-15T14:30:00Z", created: "2025-12-01T09:00:00Z", lineItems: [
    { engineer: "James O.", role: "Senior Network Engineer", days: 18, rate: 550 },
    { engineer: "Sarah K.", role: "Senior Network Engineer", days: 18, rate: 500 },
  ]},
  { id: "ba-4", month: "2025-11-01", amount: 19800, currency: "USD", engineers: 2, status: "approved", notes: "2 engineers deployed for DC migration project", approvedBy: "John Admin", approvedAt: "2025-11-14T11:00:00Z", created: "2025-11-01T09:00:00Z", lineItems: [
    { engineer: "James O.", role: "Senior Network Engineer", days: 18, rate: 550 },
    { engineer: "Sarah K.", role: "Senior Network Engineer", days: 18, rate: 500 },
  ]},
  { id: "ba-5", month: "2025-10-01", amount: 15400, currency: "USD", engineers: 2, status: "approved", notes: "Network configuration and security audit", approvedBy: "John Admin", approvedAt: "2025-10-12T09:15:00Z", created: "2025-10-01T09:00:00Z", lineItems: [
    { engineer: "James O.", role: "Senior Network Engineer", days: 14, rate: 550 },
    { engineer: "Sarah K.", role: "Senior Network Engineer", days: 14, rate: 500 },
  ]},
]

function StatusBadge({ status, t }: { status: string; t: (key: string) => string }) {
  const cfg: Record<string, { label: string; cls: string }> = {
    pending: { label: t("client.billing.pending"), cls: "bg-amber-500/10 text-amber-400 border-amber-500/20" },
    approved: { label: t("client.billing.approved"), cls: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" },
    rejected: { label: t("client.billing.rejected"), cls: "bg-red-500/10 text-red-400 border-red-500/20" },
  }
  const c = cfg[status] || cfg.pending
  return <Badge variant="outline" className={c.cls}>{c.label}</Badge>
}

export default function BillingAdvicePage() {
  const { t } = useTranslation()
  const [expanded, setExpanded] = useState<string | null>(null)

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
            <ScrollText className="h-5 w-5 text-[#00e5a0]" />
            <h1 className="text-xl font-semibold text-white">{t("client.billing.monthlyBillingAdvice")}</h1>
          </div>
        </div>

        {/* Summary Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <Card className="bg-[#111] border-white/[0.06]">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-amber-500/10 flex items-center justify-center">
                <Clock className="h-5 w-5 text-amber-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{demoAdvice.filter(a => a.status === "pending").length}</p>
                <p className="text-xs text-zinc-500">{t("client.billing.reviewPending")}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-[#111] border-white/[0.06]">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                <CheckCircle2 className="h-5 w-5 text-emerald-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{demoAdvice.filter(a => a.status === "approved").length}</p>
                <p className="text-xs text-zinc-500">{t("client.billing.approved")}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-[#111] border-white/[0.06]">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                <DollarSign className="h-5 w-5 text-blue-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{formatCurrency(demoAdvice.reduce((s, a) => s + a.amount, 0))}</p>
                <p className="text-xs text-zinc-500">{t("client.billing.totalAdvised")}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Advice List */}
        <div className="space-y-3">
          {demoAdvice.map((adv) => (
            <Card key={adv.id} className={`border-white/[0.06] transition-all ${adv.status === "pending" ? "bg-[#111] border-amber-500/20" : "bg-[#111]"}`}>
              <CardContent className="p-0">
                <button
                  className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-5 text-left"
                  onClick={() => setExpanded(expanded === adv.id ? null : adv.id)}
                >
                  <div className="flex items-center gap-3">
                    <div className={`h-10 w-10 rounded-lg flex items-center justify-center shrink-0 ${adv.status === "pending" ? "bg-amber-500/10" : "bg-emerald-500/10"}`}>
                      <Calendar className={`h-5 w-5 ${adv.status === "pending" ? "text-amber-400" : "text-emerald-400"}`} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-semibold text-white">{formatMonth(adv.month)}</h3>
                        <StatusBadge status={adv.status} t={t} />
                      </div>
                      <p className="text-xs text-zinc-500 mt-0.5">{adv.engineers} {t("client.billing.engineers")} &middot; {t("client.billing.created")} {formatDate(adv.created)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-lg font-bold text-white">{formatCurrency(adv.amount, adv.currency)}</span>
                    <ChevronRight className={`h-4 w-4 text-zinc-500 transition-transform ${expanded === adv.id ? "rotate-90" : ""}`} />
                  </div>
                </button>
                {expanded === adv.id && (
                  <div className="px-5 pb-5 border-t border-white/[0.04] pt-4">
                    <p className="text-sm text-zinc-400 mb-4">{adv.notes}</p>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-white/[0.06]">
                            <th className="text-left py-2 text-xs text-zinc-500 font-medium">{t("client.billing.engineer")}</th>
                            <th className="text-left py-2 text-xs text-zinc-500 font-medium">{t("client.billing.role") || "Role"}</th>
                            <th className="text-right py-2 text-xs text-zinc-500 font-medium">{t("client.billing.days") || "Days"}</th>
                            <th className="text-right py-2 text-xs text-zinc-500 font-medium">{t("client.billing.dayRate") || "Day Rate"}</th>
                            <th className="text-right py-2 text-xs text-zinc-500 font-medium">{t("client.billing.total")}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {adv.lineItems.map((li, i) => (
                            <tr key={i} className="border-b border-white/[0.03]">
                              <td className="py-2.5 text-white">{li.engineer}</td>
                              <td className="py-2.5 text-zinc-400">{li.role}</td>
                              <td className="py-2.5 text-right text-zinc-300">{li.days}</td>
                              <td className="py-2.5 text-right text-zinc-300">{formatCurrency(li.rate)}</td>
                              <td className="py-2.5 text-right text-white font-medium">{formatCurrency(li.days * li.rate)}</td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot>
                          <tr>
                            <td colSpan={4} className="pt-3 text-right text-sm font-medium text-zinc-400">Total</td>
                            <td className="pt-3 text-right text-base font-bold text-[#00e5a0]">{formatCurrency(adv.amount)}</td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                    {adv.approvedBy && (
                      <p className="text-xs text-zinc-600 mt-3 flex items-center gap-1">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                        Approved by {adv.approvedBy} on {formatDate(adv.approvedAt!)}
                      </p>
                    )}
                    {adv.status === "pending" && (
                      <div className="flex gap-2 mt-4">
                        <Link href="/client/billing/approvals">
                          <Button size="sm" className="bg-[#00e5a0] text-[#0a0a0a] hover:bg-[#00e5a0]/90 font-medium">
                            Review & Approve
                          </Button>
                        </Link>
                        <Button variant="outline" size="sm" className="bg-transparent border-white/10 text-zinc-400 hover:text-white">
                          <Download className="h-4 w-4 mr-1" /> Export
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
