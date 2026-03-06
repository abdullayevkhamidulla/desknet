'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutDashboard, Briefcase, User, MessageCircle,
  LogOut, X, Menu, Settings, FileText,
} from 'lucide-react'
import LanguageSelectorSidebar from './language-selector-sidebar'
import { useEngineerPortalTranslation } from '@/hooks/useEngineerPortalTranslation'

interface NavItem {
  href: string
  labelKey: string
  icon: React.ComponentType<{ size?: number; className?: string }>
}

const navItems: NavItem[] = [
  { href: '/profile', labelKey: 'nav.myProfile', icon: User },
  { href: '/jobs', labelKey: 'nav.findJobs', icon: Briefcase },
  { href: '/messages', labelKey: 'nav.messages', icon: MessageCircle },
  { href: '/account-settings', labelKey: 'nav.settings', icon: Settings },
]

interface EngineerUser {
  firstName?: string
  first_name?: string
  lastName?: string
  last_name?: string
  email?: string
  role?: string
}

export default function EngineerSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const { t } = useEngineerPortalTranslation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false)
  const [user, setUser] = useState<EngineerUser | null>(null)

  useEffect(() => {
    try {
      const currentUser = localStorage.getItem('currentUser')
      if (currentUser) {
        setUser(JSON.parse(currentUser))
      }
    } catch {}
  }, [])

  const isActive = (path: string) => {
    if (path === '/profile') return pathname === '/profile' || pathname === '/profile/edit'
    return pathname === path || pathname?.startsWith(path + '/')
  }

  const handleLogout = () => {
    localStorage.removeItem('currentUser')
    setShowLogoutConfirm(false)
    router.push('/')
  }

  const displayName = user
    ? `${user.firstName || user.first_name || ''} ${user.lastName || user.last_name || ''}`.trim()
    : ''
  const initials = user
    ? `${(user.firstName || user.first_name || '').charAt(0)}${(user.lastName || user.last_name || '').charAt(0)}`
    : ''

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-5 border-b border-gray-200">
        <Link href="/profile" className="flex items-center gap-3" onClick={() => setMobileOpen(false)}>
          <img src="/desk-net-logo.png" alt="DeskNet Logo" className="h-8 w-auto rounded-sm" />
        </Link>
      </div>

      {/* User badge */}
      <div className="px-4 pt-4 pb-2">
        <div className="flex items-center gap-3 px-3 py-2.5 bg-teal-50 border border-teal-100 rounded-lg">
          <div className="w-8 h-8 rounded-full bg-teal-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-gray-900 truncate">{displayName}</p>
            <p className="text-[11px] text-teal-600 font-medium">Engineer Portal</p>
          </div>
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
                    ? 'bg-teal-600 text-white shadow-sm'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`}
              >
                <Icon size={18} className={active ? 'text-white' : 'text-gray-400'} />
                {t(item.labelKey)}
              </Link>
            )
          })}
        </div>
      </nav>

      {/* Logout */}
      <div className="p-3 border-t border-gray-200 space-y-3">
        <LanguageSelectorSidebar />
        <button
          onClick={() => setShowLogoutConfirm(true)}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-500 hover:bg-red-50 hover:text-red-600 transition-all w-full"
        >
          <LogOut size={18} />
          {t('nav.logout')}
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
              <h3 className="text-lg font-bold text-gray-900">{t('common.confirmLogout')}</h3>
              <button onClick={() => setShowLogoutConfirm(false)} className="p-1 hover:bg-gray-100 rounded-lg transition-colors">
                <X size={20} className="text-gray-400" />
              </button>
            </div>
            <p className="text-gray-500 mb-6">{t('common.logoutMessage')}</p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="flex-1 px-4 py-2.5 bg-gray-100 text-gray-600 rounded-lg font-medium hover:bg-gray-200 transition-colors"
              >
                {t('common.cancel')}
              </button>
              <button
                onClick={handleLogout}
                className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors"
              >
                {t('nav.logout')}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
