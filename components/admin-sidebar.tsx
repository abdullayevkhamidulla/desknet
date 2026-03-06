'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutDashboard, Users, Briefcase, Plus, MessageCircle,
  LogOut, X, Menu, Building2, Ticket, FileText, MapPin, CheckCircle2,
  DollarSign, BarChart3, Settings as SettingsIcon,
} from 'lucide-react'
import { useLanguage } from '@/lib/language-context'
import { portalTranslations } from '@/lib/portal-translations'

export default function AdminSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const { language } = useLanguage()
  const t = portalTranslations[language as keyof typeof portalTranslations]?.admin || portalTranslations.en.admin
  const [mobileOpen, setMobileOpen] = useState(false)
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false)

  const navItems = [
    { href: '/admin/dashboard', label: t.dashboard, icon: LayoutDashboard },
    { href: '/admin/customers', label: t.customers, icon: Building2 },
    { href: '/admin/tickets', label: t.tickets, icon: Ticket },
    { href: '/admin/quotations', label: t.quotations, icon: FileText },
    { href: '/admin/onsite-jobs', label: t.onsiteJobs, icon: MapPin },
    { href: '/admin/completed-jobs', label: t.completedJobs, icon: CheckCircle2 },
    { href: '/admin/engineers', label: t.engineers, icon: Users },
    { href: '/admin/client-jobs', label: t.clientJobs, icon: Briefcase },
    { href: '/admin/billing', label: t.billing, icon: DollarSign },
    { href: '/admin/reports', label: t.reports, icon: BarChart3 },
    { href: '/admin/post-job', label: t.postJob, icon: Plus },
    { href: '/admin/messages', label: t.messages, icon: MessageCircle },
    { href: '/admin/settings', label: t.settings, icon: SettingsIcon },
  ]

  const isActive = (path: string) => pathname === path || pathname?.startsWith(path + '/')

  const handleLogout = () => {
    localStorage.removeItem('currentUser')
    setShowLogoutConfirm(false)
    router.push('/')
  }

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-5 border-b border-gray-200">
        <Link href="/admin/dashboard" className="flex items-center gap-3" onClick={() => setMobileOpen(false)}>
          <img src="/desk-net-logo.png" alt="DeskNet Logo" className="h-8 w-auto rounded-sm" />
        </Link>
      </div>

      {/* Admin badge */}
      <div className="px-4 pt-4 pb-2">
        <div className="flex items-center gap-2 px-3 py-2 bg-red-50 border border-red-100 rounded-lg">
          <div className="w-2 h-2 rounded-full bg-red-500" />
          <span className="text-xs font-semibold text-red-700 uppercase tracking-wider">{t.adminPanel}</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-2 px-3">
        <div className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon
            const active = isActive(item.href)

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                  active
                    ? 'bg-red-600 text-white shadow-sm'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`}
              >
                <Icon size={18} className={active ? 'text-white' : 'text-gray-400'} />
                {item.label}
              </Link>
            )
          })}
        </div>
      </nav>

      {/* Logout */}
      <div className="p-3 border-t border-gray-200">
        <button
          onClick={() => setShowLogoutConfirm(true)}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-500 hover:bg-red-50 hover:text-red-600 transition-all w-full"
        >
          <LogOut size={18} />
          {t.logout}
        </button>
      </div>
    </div>
  )

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setMobileOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white border border-gray-200 rounded-lg shadow-sm hover:bg-gray-50 transition-colors"
        aria-label="Open menu"
      >
        <Menu size={20} className="text-gray-700" />
      </button>

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col fixed top-0 left-0 bottom-0 w-60 bg-white border-r border-gray-200 z-40">
        {sidebarContent}
      </aside>

      {/* Mobile sidebar */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside className="absolute top-0 left-0 bottom-0 w-64 bg-white shadow-xl">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute top-4 right-4 p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X size={20} className="text-gray-500" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Logout modal */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
          <div className="bg-white rounded-2xl shadow-xl p-6 max-w-sm w-full border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">{t.confirmLogout}</h3>
              <button onClick={() => setShowLogoutConfirm(false)} className="p-1 hover:bg-gray-100 rounded-lg transition-colors">
                <X size={20} className="text-gray-400" />
              </button>
            </div>
            <p className="text-gray-500 mb-6">{t.logoutMessage}</p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="flex-1 px-4 py-2.5 bg-gray-100 text-gray-600 rounded-lg font-medium hover:bg-gray-200 transition-colors"
              >
                {portalTranslations[language as keyof typeof portalTranslations]?.common?.cancel || 'Cancel'}
              </button>
              <button
                onClick={handleLogout}
                className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors"
              >
                {t.logout}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
