'use client'

import React from 'react'
import ClientSidebar from '@/components/client-sidebar'

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="client-portal min-h-screen bg-[#f9fafb]" style={{ color: '#111827' }}>
      <ClientSidebar />
      <main className="lg:ml-60 min-h-screen">
        {children}
      </main>
    </div>
  )
}
