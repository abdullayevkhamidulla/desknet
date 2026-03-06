'use client'

import SubpageLayout from '@/components/subpage-layout'
import { UserPlus, UserMinus, Mail, Shield, Clock, Search, MoreHorizontal } from 'lucide-react'
import { useState } from 'react'

const TEAM_MEMBERS = [
  { id: '1', name: 'Sarah Johnson', email: 'sarah.johnson@company.com', role: 'Admin', status: 'active', added: '2026-01-05', lastActive: '2 hours ago' },
  { id: '2', name: 'David Park', email: 'david.park@company.com', role: 'Manager', status: 'active', added: '2026-01-10', lastActive: '1 day ago' },
  { id: '3', name: 'Maria Santos', email: 'maria.santos@company.com', role: 'Viewer', status: 'active', added: '2026-01-15', lastActive: '3 days ago' },
  { id: '4', name: 'John Doe', email: 'john.doe@company.com', role: 'Viewer', status: 'pending', added: '2026-02-01', lastActive: 'Never' },
]

export default function AddRemoveUsersPage() {
  const [search, setSearch] = useState('')
  const [showInviteForm, setShowInviteForm] = useState(false)
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState('Viewer')

  const filtered = TEAM_MEMBERS.filter(m =>
    m.name.toLowerCase().includes(search.toLowerCase()) ||
    m.email.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <SubpageLayout title="Add / Remove Users" description="Manage team members who have access to this client portal" icon={<UserPlus size={20} className="text-teal-600" />} parentHref="/client/team" parentLabel="User Management">
      {/* Action bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
        <div className="relative w-full sm:w-72">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search team members..." className="w-full pl-8 pr-3 py-2.5 border border-gray-200 rounded-lg bg-white text-gray-900 placeholder:text-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500" />
        </div>
        <button onClick={() => setShowInviteForm(!showInviteForm)} className="flex items-center gap-2 px-4 py-2.5 bg-teal-600 text-white rounded-lg text-sm font-semibold hover:bg-teal-700 transition-colors">
          <UserPlus size={16} /> Invite User
        </button>
      </div>

      {/* Invite form */}
      {showInviteForm && (
        <div className="bg-teal-50 border border-teal-200 rounded-xl p-5 mb-6">
          <h3 className="text-sm font-bold text-gray-900 mb-3">Invite a New Team Member</h3>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <label className="text-xs text-gray-500 font-medium mb-1 block">Email Address</label>
              <input type="email" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} placeholder="colleague@company.com" className="w-full px-3 py-2.5 border border-gray-200 rounded-lg bg-white text-gray-900 placeholder:text-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500" />
            </div>
            <div className="w-full sm:w-40">
              <label className="text-xs text-gray-500 font-medium mb-1 block">Role</label>
              <select value={inviteRole} onChange={(e) => setInviteRole(e.target.value)} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg bg-white text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500">
                <option>Admin</option>
                <option>Manager</option>
                <option>Viewer</option>
              </select>
            </div>
            <div className="flex items-end gap-2">
              <button className="px-4 py-2.5 bg-teal-600 text-white rounded-lg text-sm font-semibold hover:bg-teal-700 transition-colors">
                <Mail size={14} className="inline mr-1.5" />Send Invite
              </button>
              <button onClick={() => setShowInviteForm(false)} className="px-4 py-2.5 bg-gray-100 text-gray-600 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Members list */}
      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-3 border-b border-gray-100 flex items-center justify-between">
          <p className="text-sm font-semibold text-gray-700">{filtered.length} Team Members</p>
        </div>
        <div className="divide-y divide-gray-50">
          {filtered.map((member) => (
            <div key={member.id} className="flex items-center justify-between px-6 py-4 hover:bg-gray-50/50 transition-colors">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-teal-100 flex items-center justify-center flex-shrink-0">
                  <span className="text-teal-700 font-bold text-sm">{member.name.split(' ').map(n => n[0]).join('')}</span>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-gray-900">{member.name}</p>
                    {member.status === 'pending' && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-100 text-amber-700">Pending</span>
                    )}
                  </div>
                  <p className="text-xs text-gray-400">{member.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right hidden sm:block">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                    <Shield size={10} /> {member.role}
                  </span>
                  <p className="text-[10px] text-gray-400 mt-1 flex items-center gap-1 justify-end"><Clock size={8} /> {member.lastActive}</p>
                </div>
                <button className="p-2 hover:bg-red-50 rounded-lg transition-colors group" title="Remove user">
                  <UserMinus size={16} className="text-gray-300 group-hover:text-red-500" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </SubpageLayout>
  )
}
