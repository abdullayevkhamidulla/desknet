'use client'

import React from "react"

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { hasCompletedProfileSetup, getCompletedQuestionsCount, getAllUsers, getCurrentUser } from '@/lib/auth-utils'

interface RequireProfileSetupProps {
  children: React.ReactNode
  allowAdmin?: boolean
}

export default function RequireProfileSetup({ children, allowAdmin = true }: RequireProfileSetupProps) {
  const router = useRouter()
  const [isAuthorized, setIsAuthorized] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const checkAuth = () => {
      try {
        const currentUser = getCurrentUser()
        
        if (!currentUser) {
          // Not logged in, redirect to login
          router.push('/login')
          return
        }
        
        // Admin users can skip profile setup if allowAdmin is true
        if (allowAdmin && currentUser.role === 'admin') {
          setIsAuthorized(true)
          setIsLoading(false)
          return
        }
        
        // Get full user data from both currentUser storage AND users array
        const currentUserData = localStorage.getItem('currentUser')
        const currentUserFull = currentUserData ? JSON.parse(currentUserData) : null
        
        const users = getAllUsers()
        const fullUser = users.find(u => u.id === currentUser.id)
        
        // Check BOTH sources for profile setup completion
        const isCompleteFromCurrentUser = currentUserFull?.profileSetupComplete === true
        const isCompleteFromUsers = fullUser?.profileSetupComplete === true
        const isComplete = isCompleteFromCurrentUser || isCompleteFromUsers
        
        if (!isComplete) {
          router.push('/profile-setup')
          return
        }
        
        setIsAuthorized(true)
        setIsLoading(false)
      } catch (error) {
        console.error('[v0] Error checking auth:', error)
        router.push('/login')
      }
    }

    checkAuth()
  }, [router, allowAdmin])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-muted-foreground">Verifying your profile...</p>
        </div>
      </div>
    )
  }

  if (!isAuthorized) {
    return null
  }

  return <>{children}</>
}
