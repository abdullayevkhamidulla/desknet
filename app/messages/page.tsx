'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import EngineerLayout from '@/components/engineer-layout'
import MessagingHub from '@/components/messaging-hub'
import { useEngineerPortalTranslation } from '@/hooks/useEngineerPortalTranslation'

interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  role: string
  country: string
}

function MessagesContent() {
  const { t, language } = useEngineerPortalTranslation()
  const searchParams = useSearchParams()
  const recipientId = searchParams.get('recipientId')
  const recipientName = searchParams.get('recipientName')
  const tab = searchParams.get('tab')

  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadUser = async () => {
      const currentUser = localStorage.getItem('currentUser')
      if (!currentUser) {
        window.location.href = '/login'
        return
      }

      const localUser = JSON.parse(currentUser)

      try {
        const response = await fetch(`/api/auth/me?email=${encodeURIComponent(localUser.email)}`)
        if (response.ok) {
          const data = await response.json()
          if (data.user && data.user.id) {
            setUser({
              id: data.user.id,
              email: data.user.email,
              firstName: data.user.first_name || data.user.firstName || localUser.firstName,
              lastName: data.user.last_name || data.user.lastName || localUser.lastName,
              role: data.user.role || localUser.role,
              country: data.user.country || localUser.country
            })
            setLoading(false)
            return
          }
        }
      } catch (error) {
        console.error('Error fetching user from API:', error)
      }

      setUser(localUser)
      setLoading(false)
    }

    loadUser()
  }, [language])

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="w-12 h-12 border-2 border-slate-700 rounded-full" />
            <div className="absolute inset-0 w-12 h-12 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
          </div>
          <p className="text-slate-400 text-sm font-medium">{t('messages.loading')}</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  const isAdmin = user.role === 'admin' || user.role === 'recruiter'

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <EngineerLayout>
        <div className="h-[calc(100vh-64px)] flex w-full bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
          <MessagingHub
            currentUserId={user.id}
            currentUserName={`${user.firstName} ${user.lastName}`}
            currentUserRole={user.role}
            initialRecipientId={recipientId || undefined}
            initialRecipientName={recipientName || undefined}
            initialTab={tab as 'messages' | 'tickets' | 'notifications' | undefined}
            isAdmin={isAdmin}
          />
        </div>
      </EngineerLayout>
    </div>
  )
}

function MessagesSuspenseFallback() {
  const { t } = useEngineerPortalTranslation()
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="relative">
          <div className="w-12 h-12 border-2 border-border rounded-full" />
          <div className="absolute inset-0 w-12 h-12 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
        <p className="text-muted-foreground text-sm font-medium">{t('messages.loading')}</p>
      </div>
    </div>
  )
}

export default function MessagesPage() {
  return (
    <Suspense fallback={<MessagesSuspenseFallback />}>
      <MessagesContent />
    </Suspense>
  )
}
