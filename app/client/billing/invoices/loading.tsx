import { Receipt } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"

export default function InvoicesLoading() {
  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <div className="max-w-[1200px] mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-8">
          <div className="h-9 w-20 bg-white/10 rounded-lg animate-pulse" />
          <div className="h-4 w-px bg-white/10" />
          <div className="flex items-center gap-2">
            <Receipt className="h-5 w-5 text-[#00e5a0]" />
            <div className="h-6 w-32 bg-white/10 rounded animate-pulse" />
          </div>
        </div>

        {/* Filters skeleton */}
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between mb-5">
          <div className="h-10 w-full max-w-md bg-white/10 rounded-lg animate-pulse" />
          <div className="flex items-center gap-2">
            <div className="h-10 flex-1 bg-white/10 rounded-lg animate-pulse" />
            <div className="h-10 w-10 bg-white/10 rounded-lg animate-pulse" />
          </div>
        </div>

        {/* Table skeleton */}
        <Card className="bg-[#111] border-white/[0.06] overflow-hidden">
          <div className="space-y-0">
            <div className="flex border-b border-white/[0.06] px-5 py-3">
              <div className="flex-1 h-4 bg-white/10 rounded animate-pulse" />
              <div className="flex-1 h-4 bg-white/10 rounded animate-pulse" />
              <div className="flex-1 h-4 bg-white/10 rounded animate-pulse" />
              <div className="flex-1 h-4 bg-white/10 rounded animate-pulse" />
            </div>
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex border-b border-white/[0.04] px-5 py-4">
                <div className="flex-1 h-4 bg-white/10 rounded animate-pulse" />
                <div className="flex-1 h-4 bg-white/10 rounded animate-pulse" />
                <div className="flex-1 h-4 bg-white/10 rounded animate-pulse" />
                <div className="flex-1 h-4 bg-white/10 rounded animate-pulse" />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
