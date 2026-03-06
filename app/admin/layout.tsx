'use client'

import React from 'react'
import AdminSidebar from '@/components/admin-sidebar'

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="admin-portal min-h-screen bg-[#f9fafb]" style={{ color: '#111827' }}>
      <AdminSidebar />
      <main className="lg:ml-60 min-h-screen">
        {children}
      </main>
    </div>
  )
}
