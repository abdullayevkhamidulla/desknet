'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'


import MessagingHub from '@/components/messaging-hub'

interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  role: string
  country: string
}

function AdminMessagesContent() {
  const searchParams = useSearchParams()
  const recipientId = searchParams.get('recipientId')
  const recipientName = searchParams.get('recipientName')

  const [admin, setAdmin] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadAdmin = async () => {
      const currentUser = localStorage.getItem('currentUser')
      if (!currentUser) {
        window.location.href = '/login'
        return
      }

      const userData = JSON.parse(currentUser)
      if (userData.role !== 'admin' && userData.role !== 'recruiter') {
        window.location.href = '/'
        return
      }

      try {
        const response = await fetch(`/api/auth/me?email=${encodeURIComponent(userData.email)}`)
        if (response.ok) {
          const data = await response.json()
          if (data.user && data.user.id) {
            setAdmin({
              id: data.user.id,
              email: data.user.email,
              firstName: data.user.first_name || userData.firstName,
              lastName: data.user.last_name || userData.lastName,
              role: data.user.role || userData.role,
              country: data.user.country || userData.country,
            })
            setLoading(false)
            return
          }
        }
      } catch (error) {
        console.error('Error fetching admin:', error)
      }

      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
      if (userData.id && uuidRegex.test(userData.id)) {
        setAdmin({
          id: userData.id,
          email: userData.email,
          firstName: userData.firstName || '',
          lastName: userData.lastName || '',
          role: userData.role || 'admin',
          country: userData.country || '',
        })
      } else {
        setAdmin({ ...userData, id: '' })
      }
      setLoading(false)
    }

    loadAdmin()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="w-12 h-12 border-2 border-border rounded-full" />
            <div className="absolute inset-0 w-12 h-12 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
          <p className="text-muted-foreground text-sm font-medium">Loading...</p>
        </div>
      </div>
    )
  }

  if (!admin) return null

  return (
    <div className="min-h-screen bg-background">
      <MessagingHub
        currentUserId={admin.id}
        currentUserName={`${admin.firstName} ${admin.lastName}`}
        currentUserRole={admin.role}
        initialRecipientId={recipientId || undefined}
        initialRecipientName={recipientName || undefined}
        isAdmin={true}
      />
    </div>
  )
}

export default function AdminMessagesPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="w-12 h-12 border-2 border-border rounded-full" />
            <div className="absolute inset-0 w-12 h-12 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
          <p className="text-muted-foreground text-sm font-medium">Loading...</p>
        </div>
      </div>
    }>
      <AdminMessagesContent />
    </Suspense>
  )
}
