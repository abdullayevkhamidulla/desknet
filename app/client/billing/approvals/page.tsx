"use client"

import { useState } from "react"
import {
  CheckSquare, Calendar, CheckCircle2, XCircle, Clock, ArrowLeft,
  Loader2, Ban, AlertTriangle, ChevronDown, X,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { useTranslation } from "@/hooks/useTranslation"

function formatCurrency(a: number, c = "USD") {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: c }).format(a)
}
function formatMonth(d: string) {
  return new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "long" })
}

interface PendingAdvice {
  id: string; month: string; amount: number; engineers: number; notes: string;
  lineItems: { engineer: string; role: string; days: number; rate: number }[];
}

const pendingItems: PendingAdvice[] = [
  { id: "ba-1", month: "2026-02-01", amount: 24500, engineers: 3, notes: "3 engineers: 2x Senior Network, 1x Cloud Architect", lineItems: [
    { engineer: "James O.", role: "Senior Network Engineer", days: 20, rate: 550 },
    { engineer: "Sarah K.", role: "Senior Network Engineer", days: 20, rate: 500 },
    { engineer: "Mike P.", role: "Cloud Architect", days: 10, rate: 650 },
  ]},
  { id: "ba-2", month: "2026-01-01", amount: 22750, engineers: 3, notes: "3 engineers deployed. One engineer on-call 24/7 for 5 days.", lineItems: [
    { engineer: "James O.", role: "Senior Network Engineer", days: 20, rate: 550 },
    { engineer: "Sarah K.", role: "Senior Network Engineer", days: 15, rate: 500 },
    { engineer: "Mike P.", role: "Cloud Architect", days: 5, rate: 650 },
  ]},
]

export default function BillingApprovalsPage() {
  const { t } = useTranslation()
  const [items, setItems] = useState(pendingItems)
  const [processing, setProcessing] = useState<string | null>(null)
  const [rejectId, setRejectId] = useState<string | null>(null)
  const [rejectReason, setRejectReason] = useState("")
  const [completed, setCompleted] = useState<{ id: string; action: "approved" | "rejected" }[]>([])

  async function handleApprove(id: string) {
    setProcessing(id)
    try {
      await fetch("/api/billing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "approve_advice", adviceId: id, approvedBy: "Client User" }),
      })
    } catch { /* continue with optimistic update */ }
    setCompleted((p) => [...p, { id, action: "approved" }])
    setProcessing(null)
  }

  async function handleReject(id: string) {
    setProcessing(id)
    try {
      await fetch("/api/billing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reject_advice", adviceId: id, rejectedBy: "Client User", reason: rejectReason }),
      })
    } catch { /* continue */ }
    setCompleted((p) => [...p, { id, action: "rejected" }])
    setRejectId(null)
    setRejectReason("")
    setProcessing(null)
  }

  const activeItems = items.filter((i) => !completed.find((c) => c.id === i.id))
  const doneItems = items.filter((i) => completed.find((c) => c.id === i.id))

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
            <CheckSquare className="h-5 w-5 text-[#00e5a0]" />
            <h1 className="text-xl font-semibold text-white">{t("client.billing.billingAdviceApproval")}</h1>
          </div>
        </div>

        {activeItems.length === 0 && doneItems.length === 0 && (
          <Card className="bg-[#111] border-white/[0.06]">
            <CardContent className="p-12 flex flex-col items-center text-center">
              <CheckCircle2 className="h-12 w-12 text-emerald-400 mb-4" />
              <h2 className="text-lg font-semibold text-white mb-1">{t("client.billing.allCaughtUp")}</h2>
              <p className="text-sm text-zinc-500">{t("client.billing.noBillingAdvicePending")}</p>
            </CardContent>
          </Card>
        )}

        {activeItems.length > 0 && (
          <div className="mb-4">
            <div className="flex items-center gap-2 mb-4">
              <AlertTriangle className="h-4 w-4 text-amber-400" />
              <p className="text-sm text-amber-300">{activeItems.length} {t("client.billing.billingAdviceDocument")}{activeItems.length !== 1 ? "s" : ""} {t("client.billing.awaitingYourApproval")}</p>
            </div>
            <div className="space-y-4">
              {activeItems.map((item) => (
                <Card key={item.id} className="bg-[#111] border-amber-500/20">
                  <CardContent className="p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg bg-amber-500/10 flex items-center justify-center">
                          <Calendar className="h-5 w-5 text-amber-400" />
                        </div>
                        <div>
                          <h3 className="text-base font-semibold text-white">{formatMonth(item.month)}</h3>
                          <p className="text-xs text-zinc-500">{item.engineers} engineers</p>
                        </div>
                      </div>
                      <Badge variant="outline" className="bg-amber-500/10 text-amber-400 border-amber-500/20 self-start">
                        <Clock className="h-3 w-3 mr-1" /> Pending Approval
                      </Badge>
                    </div>
                    <p className="text-sm text-zinc-400 mb-4">{item.notes}</p>
                    <div className="overflow-x-auto mb-5">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-white/[0.06]">
                            <th className="text-left py-2 text-xs text-zinc-500 font-medium">Engineer</th>
                            <th className="text-left py-2 text-xs text-zinc-500 font-medium">Role</th>
                            <th className="text-right py-2 text-xs text-zinc-500 font-medium">Days</th>
                            <th className="text-right py-2 text-xs text-zinc-500 font-medium">Day Rate</th>
                            <th className="text-right py-2 text-xs text-zinc-500 font-medium">Total</th>
                          </tr>
                        </thead>
                        <tbody>
                          {item.lineItems.map((li, i) => (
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
                            <td className="pt-3 text-right text-lg font-bold text-[#00e5a0]">{formatCurrency(item.amount)}</td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>

                    {rejectId === item.id ? (
                      <div className="p-4 rounded-lg bg-red-950/20 border border-red-500/20 space-y-3">
                        <p className="text-sm font-medium text-red-300">{t("client.billing.reasonForRejection")}</p>
                        <textarea
                          value={rejectReason}
                          onChange={(e) => setRejectReason(e.target.value)}
                          placeholder={t("client.billing.provideReason")}
                          rows={3}
                          className="w-full px-3 py-2 rounded-lg bg-[#111] border border-white/[0.08] text-sm text-white placeholder:text-zinc-600 resize-none focus:outline-none focus:border-red-500/40"
                        />
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" onClick={() => { setRejectId(null); setRejectReason("") }} className="bg-transparent border-white/10 text-zinc-400 hover:text-white">{t("client.billing.cancel")}</Button>
                          <Button size="sm" onClick={() => handleReject(item.id)} disabled={processing === item.id || !rejectReason.trim()} className="bg-red-600 text-white hover:bg-red-700">
                            {processing === item.id ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Ban className="h-4 w-4 mr-1" />}
                            {t("client.billing.confirmReject")}
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex gap-3">
                        <Button
                          variant="outline"
                          className="flex-1 bg-transparent border-red-500/30 text-red-400 hover:bg-red-500/10"
                          onClick={() => setRejectId(item.id)}
                          disabled={processing === item.id}
                        >
                          <XCircle className="h-4 w-4 mr-2" /> {t("client.billing.reject")}
                        </Button>
                        <Button
                          className="flex-1 bg-[#00e5a0] text-[#0a0a0a] hover:bg-[#00e5a0]/90 font-medium"
                          onClick={() => handleApprove(item.id)}
                          disabled={processing === item.id}
                        >
                          {processing === item.id ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <CheckCircle2 className="h-4 w-4 mr-2" />}
                          {t("client.billing.approve")}
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {doneItems.length > 0 && (
          <div className="mt-6">
            <h3 className="text-sm font-medium text-zinc-500 uppercase tracking-wider mb-3">{t("client.billing.completedThisSession")}</h3>
            <div className="space-y-2">
              {doneItems.map((item) => {
                const action = completed.find((c) => c.id === item.id)
                return (
                  <div key={item.id} className="flex items-center justify-between p-4 rounded-lg bg-[#111] border border-white/[0.06]">
                    <div className="flex items-center gap-3">
                      {action?.action === "approved" ? <CheckCircle2 className="h-5 w-5 text-emerald-400" /> : <XCircle className="h-5 w-5 text-red-400" />}
                      <div>
                        <p className="text-sm font-medium text-white">{formatMonth(item.month)}</p>
                        <p className="text-xs text-zinc-500">{action?.action === "approved" ? t("client.billing.approved") : t("client.billing.rejected")}</p>
                      </div>
                    </div>
                    <span className="text-sm font-semibold text-zinc-400">{formatCurrency(item.amount)}</span>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
