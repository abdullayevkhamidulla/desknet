'use client'

import SubpageLayout from '@/components/subpage-layout'
import { ShieldCheck, Shield, Edit, Eye, UserCog, Check, AlertCircle } from 'lucide-react'
import { useState, useEffect } from 'react'
import useSWR from 'swr'
import { useLanguage } from '@/lib/language-context'
import { portalTranslations } from '@/lib/portal-translations'

const fetcher = (url: string) => fetch(url).then(r => r.json())

type Member = {
  id: string
  name: string
  email: string
  role: string
  status: string
}

const ROLES = [
  { name: 'admin', display: 'Admin', icon: Shield, color: 'bg-teal-100 text-teal-700 border-teal-200', desc: 'client.userManagement.adminRoleDesc' },
  { name: 'manager', display: 'Manager', icon: Edit, color: 'bg-blue-100 text-blue-700 border-blue-200', desc: 'client.userManagement.managerRoleDesc' },
  { name: 'viewer', display: 'Viewer', icon: Eye, color: 'bg-gray-100 text-gray-600 border-gray-200', desc: 'client.userManagement.viewerRoleDesc' },
]

export default function RoleAssignmentPage() {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [saved, setSaved] = useState<string | null>(null)
  const [clientId, setClientId] = useState<string | null>(null)
  const { language } = useLanguage()

  const t = (key: string) => {
    const keys = key.split('.')
    let value: any = portalTranslations[language as keyof typeof portalTranslations]
    for (const k of keys) {
      value = value?.[k as any]
    }
    return value || key
  }

  useEffect(() => {
    const userData = localStorage.getItem('currentUser')
    if (userData) {
      const user = JSON.parse(userData)
      setClientId(user.clientId || user.id)
    }
  }, [])

  const { data, mutate } = useSWR(
    clientId ? `/api/client/users?clientId=${clientId}` : null,
    fetcher
  )

  const members: Member[] = data?.members || []

  const handleRoleChange = async (id: string, newRole: string) => {
    try {
      const res = await fetch('/api/client/users', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ memberId: id, clientId, role: newRole }),
      })
      const result = await res.json()
      if (result.success) {
        mutate()
        setEditingId(null)
        setSaved(id)
        setTimeout(() => setSaved(null), 2000)
      }
    } catch {
      alert(t('failedToUpdateRole'))
    }
  }

  const roleBadge = (role: string) => {
    const r = ROLES.find(r => r.name === role)
    if (!r) return <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border bg-gray-100 text-gray-600 border-gray-200 capitalize">{role}</span>
    const Icon = r.icon
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${r.color}`}>
        <Icon size={12} /> {r.display}
      </span>
    )
  }

  return (
    <SubpageLayout title={t('client.userManagement.roleAssignment')} description={t('client.userManagement.roleAssignmentDesc')} icon={ShieldCheck} parentHref="/client/user-management" parentLabel={t('client.userManagement.userManagement')}>
      {/* Role overview cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
        {ROLES.map((role) => {
          const Icon = role.icon
          const count = members.filter(m => m.role === role.name).length
          const displayName = role.name.charAt(0).toUpperCase() + role.name.slice(1)
          return (
            <div key={role.name} className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Icon size={16} className="text-gray-600" />
                  <span className="text-sm font-bold text-gray-900">{displayName}</span>
                </div>
                <span className="text-lg font-bold text-teal-600">{count}</span>
              </div>
              <p className="text-xs text-gray-400 leading-relaxed">{t(role.desc)}</p>
            </div>
          )
        })}
      </div>

      {/* Admin-only notice */}
      <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-lg px-4 py-2.5 mb-4">
        <AlertCircle size={14} className="text-amber-600 flex-shrink-0" />
        <p className="text-xs text-amber-700">{t('client.userManagement.roleChangeNotice')}</p>
      </div>

      {/* Members table */}
      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h3 className="text-sm font-bold text-gray-900">{t('client.userManagement.teamMembers')}</h3>
          <p className="text-xs text-gray-400 mt-0.5">{t('client.userManagement.clickRoleToChange')}</p>
        </div>
        <div className="divide-y divide-gray-50">
          {members.map((member) => (
            <div key={member.id} className="flex items-center justify-between px-6 py-4 hover:bg-gray-50/50 transition-colors">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-teal-100 flex items-center justify-center flex-shrink-0">
                  <span className="text-teal-700 font-bold text-sm">{member.name.split(' ').map(n => n[0]).join('').substring(0, 2)}</span>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-gray-900">{member.name}</p>
                    {member.status === 'pending' && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-100 text-amber-700">{t('pending')}</span>
                    )}
                    {saved === member.id && (
                      <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-100 text-emerald-700">
                        <Check size={10} /> {t('saved')}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-400">{member.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {editingId === member.id ? (
                  <div className="flex items-center gap-2">
                    {ROLES.map((role) => (
                      <button
                        key={role.name}
                        onClick={() => handleRoleChange(member.id, role.name)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                          member.role === role.name
                            ? 'bg-teal-600 text-white border-teal-600'
                            : 'bg-transparent text-gray-600 border-gray-200 hover:border-teal-300 hover:text-teal-700'
                        }`}
                      >
                        {role.display}
                      </button>
                    ))}
                    <button onClick={() => setEditingId(null)} className="text-xs text-gray-400 hover:text-gray-600 ml-1">{t('cancel')}</button>
                  </div>
                ) : (
                  <button onClick={() => setEditingId(member.id)} className="flex items-center gap-2 group">
                    {roleBadge(member.role)}
                    <UserCog size={14} className="text-gray-300 group-hover:text-teal-500 transition-colors" />
                  </button>
                )}
              </div>
            </div>
          ))}
          {members.length === 0 && (
            <div className="px-6 py-8 text-center text-sm text-gray-400">{t('noTeamMembersFound')}</div>
          )}
        </div>
      </div>
    </SubpageLayout>
  )
}
