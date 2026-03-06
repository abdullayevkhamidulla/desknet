'use client'

import SubpageLayout from '@/components/subpage-layout'
import { Lock, Shield, Eye, Edit, Trash2, CheckCircle, XCircle } from 'lucide-react'

const PERMISSIONS_MATRIX = [
  { feature: 'Dashboard', admin: true, manager: true, viewer: true },
  { feature: 'Log Tickets', admin: true, manager: true, viewer: false },
  { feature: 'View Tickets', admin: true, manager: true, viewer: true },
  { feature: 'Approve Tickets', admin: true, manager: false, viewer: false },
  { feature: 'View Opportunities', admin: true, manager: true, viewer: true },
  { feature: 'Create Opportunities', admin: true, manager: true, viewer: false },
  { feature: 'Approve Billing', admin: true, manager: false, viewer: false },
  { feature: 'View Invoices', admin: true, manager: true, viewer: true },
  { feature: 'Download Invoices', admin: true, manager: true, viewer: false },
  { feature: 'Send Messages', admin: true, manager: true, viewer: true },
  { feature: 'Manage Team', admin: true, manager: false, viewer: false },
  { feature: 'Edit Company Profile', admin: true, manager: false, viewer: false },
]

const Check = () => <CheckCircle size={16} className="text-emerald-500" />
const Cross = () => <XCircle size={16} className="text-gray-300" />

export default function AccessControlPage() {
  return (
    <SubpageLayout title="Access Control" description="Define what each role can see and do in the portal" icon={Lock} parentHref="/client/team" parentLabel="User Management">
      {/* Role descriptions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
        {[
          { role: 'Admin', desc: 'Full access to all portal features including billing approval and team management', icon: Shield, color: 'teal' },
          { role: 'Manager', desc: 'Can create tickets and opportunities, view billing, and communicate with FixoreIT', icon: Edit, color: 'blue' },
          { role: 'Viewer', desc: 'Read-only access to dashboards, tickets, and messaging', icon: Eye, color: 'gray' },
        ].map((r) => {
          const Icon = r.icon
          const bgMap: Record<string, string> = { teal: 'bg-teal-50 border-teal-200', blue: 'bg-blue-50 border-blue-200', gray: 'bg-gray-50 border-gray-200' }
          const iconMap: Record<string, string> = { teal: 'text-teal-600', blue: 'text-blue-600', gray: 'text-gray-500' }
          return (
            <div key={r.role} className={`rounded-xl border p-4 ${bgMap[r.color]}`}>
              <div className="flex items-center gap-2 mb-2">
                <Icon size={16} className={iconMap[r.color]} />
                <span className="text-sm font-bold text-gray-900">{r.role}</span>
              </div>
              <p className="text-xs text-gray-500 leading-relaxed">{r.desc}</p>
            </div>
          )
        })}
      </div>

      {/* Permissions matrix */}
      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h3 className="text-sm font-bold text-gray-900">Permissions Matrix</h3>
          <p className="text-xs text-gray-400 mt-0.5">Overview of feature access by role</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">Feature</th>
                <th className="px-6 py-3 text-center text-xs font-semibold text-teal-600 uppercase">Admin</th>
                <th className="px-6 py-3 text-center text-xs font-semibold text-blue-600 uppercase">Manager</th>
                <th className="px-6 py-3 text-center text-xs font-semibold text-gray-500 uppercase">Viewer</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {PERMISSIONS_MATRIX.map((perm) => (
                <tr key={perm.feature} className="hover:bg-gray-50/50">
                  <td className="px-6 py-3 font-medium text-gray-900">{perm.feature}</td>
                  <td className="px-6 py-3 text-center">{perm.admin ? <Check /> : <Cross />}</td>
                  <td className="px-6 py-3 text-center">{perm.manager ? <Check /> : <Cross />}</td>
                  <td className="px-6 py-3 text-center">{perm.viewer ? <Check /> : <Cross />}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </SubpageLayout>
  )
}
