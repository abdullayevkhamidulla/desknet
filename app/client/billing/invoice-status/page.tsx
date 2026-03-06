"use client"

import {
  Activity, CheckCircle2, Clock, AlertTriangle, XCircle, FileText, ArrowLeft,
  TrendingUp, DollarSign,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"

function formatCurrency(a: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(a)
}
function formatDate(d: string) {
  return new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })
}

const statusGroups = [
  {
    status: "issued",
    label: "Issued",
    color: "blue",
    icon: <Clock className="h-5 w-5 text-blue-400" />,
    bgIcon: "bg-blue-500/10",
    items: [
      { number: "FIX-2026-0201", desc: "IT Engineering - Dec 2025", amount: 19800, dueDate: "2026-02-14", issuedDate: "2026-01-15" },
    ],
  },
  {
    status: "paid",
    label: "Paid",
    color: "emerald",
    icon: <CheckCircle2 className="h-5 w-5 text-emerald-400" />,
    bgIcon: "bg-emerald-500/10",
    items: [
      { number: "FIX-2025-1002", desc: "IT Engineering - Oct 2025", amount: 15400, dueDate: "2025-11-30", issuedDate: "2025-11-01", paidDate: "2025-11-22" },
      { number: "FIX-2025-0901", desc: "IT Engineering - Sep 2025", amount: 12600, dueDate: "2025-10-31", issuedDate: "2025-10-01", paidDate: "2025-10-18" },
      { number: "FIX-2025-0802", desc: "IT Engineering - Aug 2025", amount: 18200, dueDate: "2025-09-30", issuedDate: "2025-09-01", paidDate: "2025-09-25" },
      { number: "FIX-2025-0703", desc: "IT Engineering - Jul 2025", amount: 14280, dueDate: "2025-08-31", issuedDate: "2025-08-01", paidDate: "2025-08-20" },
    ],
  },
  {
    status: "overdue",
    label: "Overdue",
    color: "red",
    icon: <AlertTriangle className="h-5 w-5 text-red-400" />,
    bgIcon: "bg-red-500/10",
    items: [
      { number: "FIX-2025-1103", desc: "IT Engineering - Nov 2025", amount: 19800, dueDate: "2025-12-31", issuedDate: "2025-12-01" },
    ],
  },
]

export default function InvoiceStatusPage() {
  const totalIssued = statusGroups.find(g => g.status === "issued")?.items.reduce((s, i) => s + i.amount, 0) || 0
  const totalPaid = statusGroups.find(g => g.status === "paid")?.items.reduce((s, i) => s + i.amount, 0) || 0
  const totalOverdue = statusGroups.find(g => g.status === "overdue")?.items.reduce((s, i) => s + i.amount, 0) || 0

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <div className="max-w-[1200px] mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-8">
          <Link href="/client/billing">
            <Button variant="ghost" size="sm" className="text-zinc-400 hover:text-white">
              <ArrowLeft className="h-4 w-4 mr-1" /> Billing
            </Button>
          </Link>
          <div className="h-4 w-px bg-white/10" />
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-[#00e5a0]" />
            <h1 className="text-xl font-semibold text-white">Invoice Status</h1>
          </div>
        </div>

        {/* Summary Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <Card className="bg-[#111] border-blue-500/20">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center"><Clock className="h-5 w-5 text-blue-400" /></div>
              <div><p className="text-lg font-bold text-white">{formatCurrency(totalIssued)}</p><p className="text-xs text-zinc-500">Issued</p></div>
            </CardContent>
          </Card>
          <Card className="bg-[#111] border-emerald-500/20">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center"><CheckCircle2 className="h-5 w-5 text-emerald-400" /></div>
              <div><p className="text-lg font-bold text-white">{formatCurrency(totalPaid)}</p><p className="text-xs text-zinc-500">Paid</p></div>
            </CardContent>
          </Card>
          <Card className={`border-white/[0.06] ${totalOverdue > 0 ? "bg-red-950/20 border-red-500/20" : "bg-[#111]"}`}>
            <CardContent className="p-4 flex items-center gap-3">
              <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${totalOverdue > 0 ? "bg-red-500/20" : "bg-zinc-500/10"}`}><AlertTriangle className={`h-5 w-5 ${totalOverdue > 0 ? "text-red-400" : "text-zinc-500"}`} /></div>
              <div><p className={`text-lg font-bold ${totalOverdue > 0 ? "text-red-400" : "text-white"}`}>{formatCurrency(totalOverdue)}</p><p className="text-xs text-zinc-500">Overdue</p></div>
            </CardContent>
          </Card>
        </div>

        {/* Status Groups */}
        <div className="space-y-6">
          {statusGroups.map((group) => (
            <Card key={group.status} className={`bg-[#111] border-white/[0.06] ${group.status === "overdue" && group.items.length > 0 ? "border-red-500/20" : ""}`}>
              <CardHeader className="pb-3">
                <CardTitle className="text-base text-white flex items-center gap-2">
                  <div className={`h-8 w-8 rounded-lg ${group.bgIcon} flex items-center justify-center`}>{group.icon}</div>
                  {group.label}
                  <Badge variant="outline" className="ml-2 bg-white/[0.05] text-zinc-400 border-white/10">{group.items.length}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {group.items.map((inv) => (
                    <div key={inv.number} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-lg hover:bg-white/[0.03] transition-colors">
                      <div className="flex items-center gap-3">
                        <FileText className="h-4 w-4 text-zinc-500 shrink-0" />
                        <div>
                          <p className="text-sm font-medium text-white">{inv.number}</p>
                          <p className="text-xs text-zinc-500">{inv.desc}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="text-xs text-zinc-500">Due: {formatDate(inv.dueDate)}</p>
                          {"paidDate" in inv && inv.paidDate && <p className="text-xs text-emerald-500">Paid: {formatDate(inv.paidDate as string)}</p>}
                        </div>
                        <span className="text-sm font-semibold text-white min-w-[80px] text-right">{formatCurrency(inv.amount)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
