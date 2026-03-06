'use client'

import React, { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import {
  BarChart3, TrendingUp, Globe, Users, Ticket, Calendar,
  RefreshCw, DollarSign, Activity, Building2, Download
} from 'lucide-react'

interface ReportData {
  ticketsByMonth: { month: string; count: number }[]
  ticketsByStatus: { status: string; count: number }[]
  revenueByCountry: { country: string; revenue: number; count: number }[]
  customerActivity: { name: string; tickets: number; revenue: number }[]
  engineerUtilization: { name: string; assigned: number; completed: number }[]
  totalTickets: number
  totalRevenue: number
  totalCustomers: number
  totalEngineers: number
}

export default function ReportsPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<ReportData>({
    ticketsByMonth: [], ticketsByStatus: [], revenueByCountry: [],
    customerActivity: [], engineerUtilization: [],
    totalTickets: 0, totalRevenue: 0, totalCustomers: 0, totalEngineers: 0
  })
  const [activeReport, setActiveReport] = useState('overview')
  const [period, setPeriod] = useState('year')

  useEffect(() => {
    const currentUser = localStorage.getItem('currentUser')
    if (!currentUser) { router.push('/login'); return }
    const user = JSON.parse(currentUser)
    if (user.role !== 'admin') { router.push('/dashboard'); return }
    loadReports()
  }, [router])

  const loadReports = useCallback(async () => {
    try {
      const [ticketRes, custRes, engRes] = await Promise.allSettled([
        fetch('/api/admin/tickets'),
        fetch('/api/admin/customers'),
        fetch('/api/engineers'),
      ])

      let tickets: any[] = []
      let customers: any[] = []
      let engineers: any[] = []

      if (ticketRes.status === 'fulfilled' && ticketRes.value.ok) {
        const d = await ticketRes.value.json()
        tickets = d.tickets || []
      }
      if (custRes.status === 'fulfilled' && custRes.value.ok) {
        const d = await custRes.value.json()
        customers = d.clients || []
      }
      if (engRes.status === 'fulfilled' && engRes.value.ok) {
        const d = await engRes.value.json()
        engineers = d.engineers || d || []
      }

      // Tickets by month
      const monthMap: Record<string, number> = {}
      tickets.forEach((t: any) => {
        const m = t.created_at ? new Date(t.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short' }) : 'Unknown'
        monthMap[m] = (monthMap[m] || 0) + 1
      })
      const ticketsByMonth = Object.entries(monthMap).map(([month, count]) => ({ month, count })).slice(-12)

      // Tickets by status
      const statusMap: Record<string, number> = {}
      tickets.forEach((t: any) => {
        const s = t.status || 'unknown'
        statusMap[s] = (statusMap[s] || 0) + 1
      })
      const ticketsByStatus = Object.entries(statusMap).map(([status, count]) => ({ status, count })).sort((a, b) => b.count - a.count)

      // Revenue by country
      const countryMap: Record<string, { revenue: number; count: number }> = {}
      tickets.forEach((t: any) => {
        const c = t.country || 'Unknown'
        if (!countryMap[c]) countryMap[c] = { revenue: 0, count: 0 }
        countryMap[c].count++
        countryMap[c].revenue += Number(t.quotation_amount || 0)
      })
      const revenueByCountry = Object.entries(countryMap).map(([country, data]) => ({ country, ...data })).sort((a, b) => b.revenue - a.revenue)

      // Customer activity
      const customerActivity = customers.slice(0, 10).map((c: any) => ({
        name: c.company_name || 'Unknown',
        tickets: tickets.filter((t: any) => t.client_id === c.id).length,
        revenue: tickets.filter((t: any) => t.client_id === c.id).reduce((sum: number, t: any) => sum + Number(t.quotation_amount || 0), 0),
      })).sort((a, b) => b.tickets - a.tickets)

      // Engineer utilization
      const engineerUtilization = engineers.slice(0, 10).map((e: any) => ({
        name: `${e.first_name || ''} ${e.last_name || ''}`.trim() || 'Unknown',
        assigned: tickets.filter((t: any) => t.engineer_name?.includes(e.first_name)).length,
        completed: tickets.filter((t: any) => t.engineer_name?.includes(e.first_name) && ['completed', 'billed'].includes(t.status)).length,
      })).filter(e => e.assigned > 0).sort((a, b) => b.assigned - a.assigned)

      const totalRevenue = tickets.reduce((sum: number, t: any) => sum + Number(t.quotation_amount || 0), 0)

      setData({
        ticketsByMonth, ticketsByStatus, revenueByCountry,
        customerActivity, engineerUtilization,
        totalTickets: tickets.length, totalRevenue,
        totalCustomers: customers.length, totalEngineers: engineers.length,
      })
    } catch (e) { console.error('Failed to load reports', e) }
    setLoading(false)
  }, [])

  const maxTickets = Math.max(...data.ticketsByMonth.map(t => t.count), 1)
  const maxRevenue = Math.max(...data.revenueByCountry.map(r => r.revenue), 1)

  if (loading) return <div className="p-8 flex items-center justify-center min-h-screen"><RefreshCw className="animate-spin text-gray-400" size={32} /></div>

  return (
    <div className="p-4 lg:p-8 max-w-[1400px] mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reports & Analytics</h1>
          <p className="text-sm text-gray-500 mt-1">Track performance, revenue, and operational metrics</p>
        </div>
        <button onClick={() => loadReports()} className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors">
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Tickets', value: data.totalTickets.toString(), icon: Ticket, color: 'text-blue-600 bg-blue-50' },
          { label: 'Total Revenue', value: `$${data.totalRevenue.toLocaleString()}`, icon: DollarSign, color: 'text-green-600 bg-green-50' },
          { label: 'Total Customers', value: data.totalCustomers.toString(), icon: Building2, color: 'text-purple-600 bg-purple-50' },
          { label: 'Total Engineers', value: data.totalEngineers.toString(), icon: Users, color: 'text-amber-600 bg-amber-50' },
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

      {/* Report Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-lg p-1 mb-6 w-fit flex-wrap">
        {[
          { id: 'overview', label: 'Tickets per Month' },
          { id: 'revenue', label: 'Revenue by Country' },
          { id: 'customers', label: 'Customer Activity' },
          { id: 'engineers', label: 'Engineer Utilization' },
        ].map(tab => (
          <button key={tab.id} onClick={() => setActiveReport(tab.id)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${activeReport === tab.id ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tickets per Month Chart */}
      {activeReport === 'overview' && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Tickets per Month</h3>
          {data.ticketsByMonth.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-12">No ticket data available</p>
          ) : (
            <div className="space-y-3">
              {data.ticketsByMonth.map((item) => (
                <div key={item.month} className="flex items-center gap-4">
                  <span className="text-xs text-gray-500 w-20 shrink-0">{item.month}</span>
                  <div className="flex-1 bg-gray-100 rounded-full h-8 overflow-hidden">
                    <div className="bg-blue-500 h-full rounded-full flex items-center justify-end pr-3 transition-all duration-500"
                      style={{ width: `${Math.max((item.count / maxTickets) * 100, 8)}%` }}>
                      <span className="text-xs font-semibold text-white">{item.count}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Revenue by Country */}
      {activeReport === 'revenue' && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Revenue by Country</h3>
          {data.revenueByCountry.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-12">No revenue data available</p>
          ) : (
            <div className="space-y-3">
              {data.revenueByCountry.map((item) => (
                <div key={item.country} className="flex items-center gap-4">
                  <span className="text-sm text-gray-700 w-32 shrink-0 font-medium">{item.country}</span>
                  <div className="flex-1 bg-gray-100 rounded-full h-8 overflow-hidden">
                    <div className="bg-green-500 h-full rounded-full flex items-center justify-end pr-3 transition-all duration-500"
                      style={{ width: `${Math.max((item.revenue / maxRevenue) * 100, 8)}%` }}>
                      <span className="text-xs font-semibold text-white">${item.revenue.toLocaleString()}</span>
                    </div>
                  </div>
                  <span className="text-xs text-gray-400 w-20 text-right">{item.count} tickets</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Customer Activity */}
      {activeReport === 'customers' && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Customer Activity</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Customer</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Tickets</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data.customerActivity.length === 0 ? (
                  <tr><td colSpan={3} className="px-4 py-12 text-center text-gray-400 text-sm">No customer data</td></tr>
                ) : data.customerActivity.map((c) => (
                  <tr key={c.name} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">{c.name}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">{c.tickets}</td>
                    <td className="px-4 py-3 text-sm font-semibold text-gray-900">${c.revenue.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Engineer Utilization */}
      {activeReport === 'engineers' && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Engineer Utilization</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Engineer</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Assigned</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Completed</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data.engineerUtilization.length === 0 ? (
                  <tr><td colSpan={4} className="px-4 py-12 text-center text-gray-400 text-sm">No engineer utilization data</td></tr>
                ) : data.engineerUtilization.map((e) => (
                  <tr key={e.name} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">{e.name}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">{e.assigned}</td>
                    <td className="px-4 py-3 text-sm text-gray-700">{e.completed}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-gray-100 rounded-full h-2 max-w-[100px]">
                          <div className="bg-blue-500 h-full rounded-full" style={{ width: `${e.assigned > 0 ? (e.completed / e.assigned) * 100 : 0}%` }} />
                        </div>
                        <span className="text-xs font-medium text-gray-600">{e.assigned > 0 ? Math.round((e.completed / e.assigned) * 100) : 0}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
