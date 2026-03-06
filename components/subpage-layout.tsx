'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ChevronRight } from 'lucide-react'

interface SubpageLayoutProps {
  title: string
  description: string
  icon: React.ComponentType<{ size?: number; className?: string }>
  parentHref: string
  parentLabel: string
  children: React.ReactNode
}

export default function SubpageLayout({ title, description, icon: Icon, parentHref, parentLabel, children }: SubpageLayoutProps) {
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const userData = localStorage.getItem('currentUser')
    if (!userData) { router.push('/login'); return }
    const user = JSON.parse(userData)
    if (user.role !== 'client') { router.push('/login'); return }
    setLoading(false)
  }, [router])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-6 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-sm text-gray-400 mb-6">
          <Link href={parentHref} className="hover:text-teal-600 transition-colors font-medium">{parentLabel}</Link>
          <ChevronRight size={14} />
          <span className="text-gray-700 font-medium">{title}</span>
        </nav>

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-lg bg-teal-50 flex items-center justify-center">
              <Icon size={20} className="text-teal-600" />
            </div>
            {title}
          </h1>
          <p className="text-gray-500 mt-2 ml-[52px]">{description}</p>
        </div>

        {/* Content */}
        {children}
      </div>
    </div>
  )
}
