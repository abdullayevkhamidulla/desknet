'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Home, Plus, Newspaper, LogOut, X, MessageCircle, Briefcase, Building2, Ticket, Users } from 'lucide-react'
import LanguageMenu from './language-menu'
import { useLanguage } from '@/lib/language-context'
import { portalTranslations } from '@/lib/portal-translations'

export default function AdminNavbar() {
  const pathname = usePathname()
  const router = useRouter()
  const { language } = useLanguage()
  const t = portalTranslations[language as keyof typeof portalTranslations]?.admin || portalTranslations.en.admin
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false)

  const isActive = (path: string) => {
    return pathname?.startsWith(path)
  }

  const handleLogout = () => {
    localStorage.removeItem('currentUser')
    setShowLogoutConfirm(false)
    router.push('/')
  }

  const navLinks = [
    { href: '/admin/dashboard', label: t.dashboard, icon: Home },
    { href: '/admin/customers', label: t.customers, icon: Building2 },
    { href: '/admin/tickets', label: t.tickets, icon: Ticket },
    { href: '/admin/engineers', label: t.engineers, icon: Users },
    { href: '/admin/messages', label: t.messages, icon: MessageCircle },
    { href: '/admin/client-jobs', label: t.clientJobs, icon: Briefcase },
    { href: '/admin/post-job', label: t.postJob, icon: Plus },
  ]

  return (
    <>
    <nav className="w-full border-b border-gray-200 bg-white fixed top-0 left-0 right-0 z-40 shadow-sm">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Logo */}
        <Link href="/admin/dashboard" className="flex items-center gap-3">
          <img
            src="/desk-net-logo.png"
            alt="DeskNet Logo"
            className="h-8 w-auto hover:scale-105 transition-transform duration-300 rounded-sm"
          />
        </Link>

        {/* Navigation Links */}
        <div className="flex items-center gap-2">
          {navLinks.map((link) => {
            const Icon = link.icon
            const active = isActive(link.href)
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
                  active
                    ? 'text-white bg-red-600 shadow-lg'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                <Icon size={18} />
                <span className="hidden md:inline">{link.label}</span>
              </Link>
            )
          })}
        </div>

        {/* Language + Logout */}
        <div className="flex items-center gap-2">
          <LanguageMenu />
          <button
            onClick={() => setShowLogoutConfirm(true)}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-600 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors"
          >
            <LogOut size={18} />
            <span className="hidden sm:inline">{t.logout}</span>
          </button>
        </div>
      </div>

      {/* Logout Confirmation Modal */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">{t.confirmLogout}</h3>
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X size={20} className="text-gray-600" />
              </button>
            </div>
            <p className="text-gray-600 mb-6">{t.logoutWarning}</p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors"
              >
                {portalTranslations[language as keyof typeof portalTranslations]?.common?.cancel || 'Cancel'}
              </button>
              <button
                onClick={handleLogout}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors"
              >
                {t.logout}
              </button>
            </div>
          </div>
        </div>
      )}
    </nav>
    {/* Spacer for fixed navbar */}
    <div className="h-[65px]" />
    </>
  )
}
