'use client'

import SubpageLayout from '@/components/subpage-layout'
import { UserPlus, UserMinus, Mail, Shield, Clock, Search } from 'lucide-react'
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
  last_active: string | null
  created_at: string
}

export default function AddRemoveUsersPage() {
  const { language } = useLanguage()
  const t = (key: string) => {
    const keys = key.split('.')
    let value: any = portalTranslations[language as keyof typeof portalTranslations]
    for (const k of keys) {
      value = value?.[k as any]
    }
    return value || key
  }

  const [search, setSearch] = useState('')
  const [showInviteForm, setShowInviteForm] = useState(false)
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteName, setInviteName] = useState('')
  const [inviteRole, setInviteRole] = useState('viewer')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [clientId, setClientId] = useState<string | null>(null)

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

  const filtered = members.filter(m =>
    m.name.toLowerCase().includes(search.toLowerCase()) ||
    m.email.toLowerCase().includes(search.toLowerCase())
  )

  const handleRemove = async (id: string) => {
    if (!confirm(t('areYouSureRemove'))) return
    try {
      const res = await fetch(`/api/client/users?memberId=${id}&clientId=${clientId}`, { method: 'DELETE' })
      const result = await res.json()
      if (result.success) {
        mutate()
      } else {
        alert(result.error || t('failedToRemoveUser'))
      }
    } catch {
      alert(t('failedToRemoveUser'))
    }
  }

  const handleInvite = async () => {
    if (!inviteEmail) return
    setSubmitting(true)
    setError('')
    try {
      const name = inviteName || inviteEmail.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
      const res = await fetch('/api/client/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientId,
          name,
          email: inviteEmail,
          role: inviteRole,
        }),
      })
      const result = await res.json()
      if (result.success) {
        mutate()
        setInviteEmail('')
        setInviteName('')
        setShowInviteForm(false)
      } else {
        setError(result.error || t('failedToInviteUser'))
      }
    } catch {
      setError(t('failedToInviteUser'))
    } finally {
      setSubmitting(false)
    }
  }

  function timeAgo(dateStr: string | null): string {
    if (!dateStr) return t('never')
    const now = new Date()
    const date = new Date(dateStr)
    const diffMs = now.getTime() - date.getTime()
    const mins = Math.floor(diffMs / 60000)
    if (mins < 1) return t('justNow')
    if (mins < 60) return `${mins}m ${t('minutesAgo')}`
    const hours = Math.floor(mins / 60)
    if (hours < 24) return `${hours}h ${t('hoursAgo')}`
    const days = Math.floor(hours / 24)
    if (days < 7) return `${days}d ${t('daysAgo')}`
    return date.toLocaleDateString()
  }

  return (
    <SubpageLayout title={t('addRemoveUsers')} description={t('addRemoveUsersDesc')} icon={UserPlus} parentHref="/client/user-management" parentLabel={t('userManagement')}>
      {/* Action bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
        <div className="relative w-full sm:w-72">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('searchTeamMembers')} className="w-full pl-8 pr-3 py-2.5 border border-gray-200 rounded-lg bg-white text-gray-900 placeholder:text-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500" />
        </div>
        <button onClick={() => setShowInviteForm(!showInviteForm)} className="flex items-center gap-2 px-4 py-2.5 bg-teal-600 text-white rounded-lg text-sm font-semibold hover:bg-teal-700 transition-colors">
          <UserPlus size={16} /> {t('inviteUser')}
        </button>
      </div>

      {/* Invite form */}
      {showInviteForm && (
        <div className="bg-teal-50 border border-teal-200 rounded-xl p-5 mb-6">
          <h3 className="text-sm font-bold text-gray-900 mb-3">{t('inviteNewTeamMember')}</h3>
          {error && (
            <div className="mb-3 px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-xs text-red-600">{error}</div>
          )}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <label className="text-xs text-gray-500 font-medium mb-1 block">{t('fullName')}</label>
              <input type="text" value={inviteName} onChange={(e) => setInviteName(e.target.value)} placeholder={t('nameExample')} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg bg-white text-gray-900 placeholder:text-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500" />
            </div>
            <div className="flex-1">
              <label className="text-xs text-gray-500 font-medium mb-1 block">{t('emailAddress')}</label>
              <input type="email" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} placeholder={t('emailExample')} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg bg-white text-gray-900 placeholder:text-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500" />
            </div>
            <div className="w-full sm:w-40">
              <label className="text-xs text-gray-500 font-medium mb-1 block">{t('role')}</label>
              <select value={inviteRole} onChange={(e) => setInviteRole(e.target.value)} className="w-full px-3 py-2.5 border border-gray-200 rounded-lg bg-white text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500">
                <option value="admin">Admin</option>
                <option value="manager">Manager</option>
                <option value="viewer">Viewer</option>
              </select>
            </div>
            <div className="flex items-end gap-2">
              <button onClick={handleInvite} disabled={submitting || !inviteEmail} className="px-4 py-2.5 bg-teal-600 text-white rounded-lg text-sm font-semibold hover:bg-teal-700 transition-colors whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed">
                <Mail size={14} className="inline mr-1.5" />{submitting ? t('sending') : t('sendInvite')}
              </button>
              <button onClick={() => { setShowInviteForm(false); setError('') }} className="px-4 py-2.5 bg-gray-100 text-gray-600 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors">{t('cancel')}</button>
            </div>
          </div>
        </div>
      )}

      {/* Members list */}
      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-3 border-b border-gray-100 flex items-center justify-between">
          <p className="text-sm font-semibold text-gray-700">{filtered.length} {t('teamMembers')}{filtered.length !== 1 ? 's' : ''}</p>
          <span className="text-xs text-gray-400">{members.filter(m => m.status === 'pending').length} {t('pending')}</span>
        </div>
        <div className="divide-y divide-gray-50">
          {filtered.map((member) => (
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
                  </div>
                  <p className="text-xs text-gray-400">{member.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right hidden sm:block">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600 capitalize">
                    <Shield size={10} /> {member.role}
                  </span>
                  <p className="text-[10px] text-gray-400 mt-1 flex items-center gap-1 justify-end"><Clock size={8} /> {timeAgo(member.last_active)}</p>
                </div>
                <button onClick={() => handleRemove(member.id)} className="p-2 hover:bg-red-50 rounded-lg transition-colors group" title={t('removeUser')}>
                  <UserMinus size={16} className="text-gray-300 group-hover:text-red-500" />
                </button>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="px-6 py-8 text-center text-sm text-gray-400">
              {members.length === 0 ? t('noTeamMembers') : t('noTeamMembersFound')}
            </div>
          )}
        </div>
      </div>
    </SubpageLayout>
  )
}
