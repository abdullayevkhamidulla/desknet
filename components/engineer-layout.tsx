'use client'

import React from 'react'
import EngineerSidebar from '@/components/engineer-sidebar'

export default function EngineerLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-white" style={{ color: '#111827' }}>
      <EngineerSidebar />
      <main className="lg:ml-60 min-h-screen">
        {children}
      </main>
    </div>
  )
}
