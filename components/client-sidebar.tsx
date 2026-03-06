'use client'

import React, { useState, useRef, useCallback } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  FiLayout, FiPlus, FiCheckSquare, FiBriefcase, FiFileText, FiMessageSquare,
  FiCreditCard, FiHome, FiUsers, FiHelpCircle, FiLogOut, FiX, FiMenu, FiChevronRight,
  FiZap, FiPlusCircle, FiTrendingUp, FiClipboard, FiAlertCircle, FiBell, FiUserCheck,
  FiShield, FiList, FiFilter, FiGitBranch, FiDollarSign, FiTool, FiMessageCircle,
  FiCheckCircle, FiTruck, FiFolderPlus, FiSettings, FiServer,
  FiBarChart2, FiBookOpen, FiLayers, FiGlobe, FiLock, FiPaperclip,
  FiUserPlus, FiHeadphones, FiMonitor,
} from 'react-icons/fi'
import { FiMessageSquare as FiMessages, FiBell as FiBellRing, FiBarChart2 as FiActivity, FiFileText as FiScroll } from 'react-icons/fi'
import LanguageSelectorSidebar from './language-selector-sidebar'
import { useTranslation } from '@/hooks/useTranslation'
import { clearCurrentUser } from '@/lib/auth-utils'

/* ─── Submenu Definitions ─── */
interface SubMenuItem {
  href: string
  labelKey: string
  icon: React.ComponentType<{ size?: number; className?: string }>
}

interface SubmenuData {
  label: string
  items: SubMenuItem[]
}

type SubmenusMap = Record<string, SubmenuData>

const navItems = [
  { href: '/client/dashboard', labelKey: 'nav.dashboard', icon: FiLayout },
  { href: '/client/log-ticket', labelKey: 'nav.logTicket', icon: FiPlus },
  { href: '/client/my-tickets', labelKey: 'nav.myTickets', icon: FiCheckSquare },
  { href: '/client/services-rates', labelKey: 'nav.servicesRates', icon: FiLayers },
  { href: '/client/opportunities', labelKey: 'nav.opportunities', icon: FiBriefcase },
  { href: '/client/billing', labelKey: 'nav.billing', icon: FiCreditCard },
  { href: '/client/user-management', labelKey: 'nav.userManagement', icon: FiUsers },
  { href: '/client/company-profile', labelKey: 'nav.companyProfile', icon: FiHome },
  { href: '/client/help-support', labelKey: 'nav.helpSupport', icon: FiHelpCircle },
  { href: '/messages', labelKey: 'nav.messages', icon: FiMessages },
]

export default function ClientSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const { t } = useTranslation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false)
  const [activeFlyout, setActiveFlyout] = useState<string | null>(null)
  const [flyoutTop, setFlyoutTop] = useState(0)
  const [mobileExpanded, setMobileExpanded] = useState<string | null>(null)
  const hoverTimeout = useRef<NodeJS.Timeout | null>(null)
  const itemRefs = useRef<Record<string, HTMLDivElement | null>>({})

  const isActive = (path: string) => pathname === path || pathname?.startsWith(path + '/')

  const handleFlyoutEnter = useCallback((href: string) => {
    if (hoverTimeout.current) clearTimeout(hoverTimeout.current)
    const el = itemRefs.current[href]
    if (el) {
      const rect = el.getBoundingClientRect()
      setFlyoutTop(rect.top)
    }
    setActiveFlyout(href)
  }, [])

  const handleFlyoutLeave = useCallback(() => {
    hoverTimeout.current = setTimeout(() => setActiveFlyout(null), 150)
  }, [])

  const handleLogout = async () => {
    // Clear current user from localStorage and all auth data
    clearCurrentUser()
    localStorage.removeItem('currentUser')
    localStorage.removeItem('auth')
    
    // Close all modals
    setShowLogoutConfirm(false)
    setMobileOpen(false)
    setActiveFlyout(null)
    
    // Small delay to ensure state updates before navigation
    await new Promise(resolve => setTimeout(resolve, 100))
    
    // Redirect to login page
    router.push('/login')
  }

  // Build submenus dynamically from translations
  const SUBMENUS = {
    '/client/dashboard': {
      label: t('nav.dashboard'),
      items: [
        { href: '/client/dashboard/quick-actions', labelKey: 'submenus.quickActions', icon: FiZap },
        { href: '/client/log-ticket', labelKey: 'submenus.logNewTicket', icon: FiPlusCircle },
        { href: '/client/dashboard/new-opportunity', labelKey: 'submenus.startNewOpportunity', icon: FiTrendingUp },
        { href: '/client/dashboard/active-tickets', labelKey: 'submenus.activeTicketsSummary', icon: FiClipboard },
        { href: '/client/dashboard/awaiting-action', labelKey: 'submenus.ticketsAwaitingAction', icon: FiAlertCircle },
        { href: '/client/dashboard/recent-updates', labelKey: 'submenus.recentUpdatesNotifications', icon: FiBell },
        { href: '/client/dashboard/coordinator', labelKey: 'submenus.assignedCoordinator', icon: FiUserCheck },
        { href: '/client/dashboard/account-status', labelKey: 'submenus.accountStatus', icon: FiShield },
      ],
    } as SubmenuData,
    '/client/my-tickets': {
      label: t('nav.myTickets'),
      items: [
        { href: '/client/my-tickets/ticket-list', labelKey: 'submenus.ticketList', icon: FiList },
        { href: '/client/my-tickets/filters', labelKey: 'submenus.filters', icon: FiFilter },
        { href: '/client/my-tickets/timeline', labelKey: 'submenus.ticketStatusTimeline', icon: FiGitBranch },
        { href: '/client/my-tickets/quotation', labelKey: 'submenus.quotationCostVisibility', icon: FiDollarSign },
        { href: '/client/my-tickets/engineer', labelKey: 'submenus.engineerAssignmentDetails', icon: FiTool },
        { href: '/client/my-tickets/comments', labelKey: 'submenus.ticketCommentsUpdates', icon: FiMessageCircle },
        { href: '/client/my-tickets/completion', labelKey: 'submenus.completionFeedbackActions', icon: FiCheckCircle },
      ],
    } as SubmenuData,
    '/client/services-rates': {
      label: t('nav.servicesRates'),
      items: [
        { href: '/client/services-rates/services-catalog', labelKey: 'submenus.servicesCatalog', icon: FiMonitor },
        { href: '/client/services-rates/engagement-models', labelKey: 'submenus.engagementModels', icon: FiUsers },
        { href: '/client/services-rates/country-coverage', labelKey: 'submenus.countryCoverage', icon: FiGlobe },
        { href: '/client/services-rates/rate-guidelines', labelKey: 'submenus.standardRateGuidelines', icon: FiDollarSign },
        { href: '/client/services-rates/commercial-notes', labelKey: 'submenus.commercialNotes', icon: FiFileText },
      ],
    } as SubmenuData,
    '/client/billing': {
      label: t('nav.billing'),
      items: [
        { href: '/client/billing/advice', labelKey: 'submenus.monthlyBillingAdvice', icon: FiScroll },
        { href: '/client/billing/approvals', labelKey: 'submenus.billingAdviceApproval', icon: FiCheckCircle },
        { href: '/client/billing/invoices', labelKey: 'submenus.invoices', icon: FiDollarSign },
        { href: '/client/billing/invoice-status', labelKey: 'submenus.invoiceStatus', icon: FiBarChart2 },
        { href: '/client/billing/history', labelKey: 'submenus.billingHistory', icon: FiBarChart2 },
      ],
    } as SubmenuData,
    '/client/opportunities': {
      label: t('nav.opportunities'),
      items: [
        { href: '/client/opportunities/dispatch', labelKey: 'submenus.dispatchOnDemand', icon: FiTruck },
        { href: '/client/opportunities/project', labelKey: 'submenus.projectBasedRequests', icon: FiFolderPlus },
        { href: '/client/opportunities/contract', labelKey: 'submenus.contractBasedEngagements', icon: FiFileText },
        { href: '/client/opportunities/fte', labelKey: 'submenus.fteRequests', icon: FiSettings },
        { href: '/client/opportunities/msp', labelKey: 'submenus.mspRequests', icon: FiServer },
        { href: '/client/opportunities/status', labelKey: 'submenus.opportunityStatusTracking', icon: FiBarChart2 },
        { href: '/client/opportunities/commercial', labelKey: 'submenus.commercialDiscussions', icon: FiBriefcase },
      ],
    } as SubmenuData,
    '/client/user-management': {
      label: t('nav.userManagement'),
      items: [
        { href: '/client/user-management/add-remove', labelKey: 'submenus.addRemoveUsers', icon: FiUserPlus },
        { href: '/client/user-management/roles', labelKey: 'submenus.roleAssignment', icon: FiUsers },
        { href: '/client/user-management/access-control', labelKey: 'submenus.accessControl', icon: FiLock },
        { href: '/client/user-management/activity-logs', labelKey: 'submenus.activityLogs', icon: FiBarChart2 },
      ],
    } as SubmenuData,
    '/client/company-profile': {
      label: t('nav.companyProfile'),
      items: [
        { href: '/client/company-profile/details', labelKey: 'submenus.companyDetails', icon: FiHome },
        { href: '/client/company-profile/billing-info', labelKey: 'submenus.billingInformation', icon: FiCreditCard },
        { href: '/client/company-profile/countries', labelKey: 'submenus.operatingCountries', icon: FiGlobe },
        { href: '/client/company-profile/industry', labelKey: 'submenus.industry', icon: FiLayers },
        { href: '/client/company-profile/account-status', labelKey: 'submenus.accountStatus', icon: FiShield },
        { href: '/client/company-profile/terms', labelKey: 'submenus.termsAcknowledgments', icon: FiFileText },
      ],
    } as SubmenuData,
    '/client/help-support': {
      label: t('nav.helpSupport'),
      items: [
        { href: '/client/help-support/how-it-works', labelKey: 'submenus.howItWorks', icon: FiBookOpen },
        { href: '/client/help-support/faqs', labelKey: 'submenus.faqs', icon: FiHelpCircle },
        { href: '/client/help-support/contact', labelKey: 'submenus.supportContactDetails', icon: FiHeadphones },
        { href: '/client/help-support/portal-guidelines', labelKey: 'submenus.portalGuidelines', icon: FiFileText },
      ],
    } as SubmenuData,
  } as SubmenusMap

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="p-5 border-b border-gray-200">
        <Link href="/client/dashboard" className="flex items-center gap-3" onClick={() => setMobileOpen(false)}>
          <img src="/desk-net-logo.png" alt="DeskNet Logo" className="h-8 w-auto rounded-sm" />
        </Link>
      </div>
      <nav className="flex-1 overflow-y-auto py-4 px-3">
        <div className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon
            const active = isActive(item.href)
            const submenu = SUBMENUS[item.href]
            const label = t(item.labelKey)

            if (submenu) {
              return (
                <div key={item.href}>
                  <div
                    ref={(el) => { itemRefs.current[item.href] = el }}
                    className="hidden lg:block"
                    onMouseEnter={() => handleFlyoutEnter(item.href)}
                    onMouseLeave={handleFlyoutLeave}
                  >
                    <Link href={item.href} className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${active ? 'bg-teal-600 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'}`}>
                      <span className="flex items-center gap-3">
                        <Icon size={18} className={active ? 'text-white' : 'text-gray-400'} />
                        {label}
                      </span>
                      <FiChevronRight size={14} className={`transition-transform duration-200 ${activeFlyout === item.href ? 'translate-x-0.5' : ''} ${active ? 'text-white/70' : 'text-gray-400'}`} />
                    </Link>
                  </div>
                  <div className="lg:hidden">
                    <button
                      onClick={() => setMobileExpanded(mobileExpanded === item.href ? null : item.href)}
                      className={`flex items-center justify-between w-full gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${active ? 'bg-teal-600 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'}`}
                    >
                      <span className="flex items-center gap-3">
                        <Icon size={18} className={active ? 'text-white' : 'text-gray-400'} />
                        {label}
                      </span>
                      <FiChevronRight size={14} className={`transition-transform duration-200 ${mobileExpanded === item.href ? 'rotate-90' : ''} ${active ? 'text-white/70' : 'text-gray-400'}`} />
                    </button>
                    {mobileExpanded === item.href && (
                      <div className="ml-4 mt-1 space-y-0.5 border-l-2 border-gray-100 pl-3">
                        {submenu.items.map((sub) => {
                          const SubIcon = sub.icon
                          return (
                            <Link key={sub.href} href={sub.href} onClick={() => setMobileOpen(false)} className="flex items-center gap-2.5 px-2 py-2 rounded-lg text-sm text-gray-500 hover:bg-teal-50 hover:text-teal-700 transition-colors">
                              <SubIcon size={14} className="text-gray-400 flex-shrink-0" />
                              <span>{t(sub.labelKey)}</span>
                            </Link>
                          )
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )
            }

            return (
              <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${active ? 'bg-teal-600 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'}`}>
                <Icon size={18} className={active ? 'text-white' : 'text-gray-400'} />
                {label}
              </Link>
            )
          })}
        </div>
      </nav>
      <div className="p-3 border-t border-gray-200 space-y-3">
        <LanguageSelectorSidebar />
        <button onClick={() => setShowLogoutConfirm(true)} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-500 hover:bg-red-50 hover:text-red-600 transition-all w-full">
          <FiLogOut size={18} />
          {t('nav.logOut')}
        </button>
      </div>
    </div>
  )

  const flyoutData = activeFlyout ? SUBMENUS[activeFlyout] : null

  return (
    <>
      <button onClick={() => setMobileOpen(true)} className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white border border-gray-200 rounded-lg shadow-sm hover:bg-gray-50 transition-colors" aria-label="Open menu">
        <FiMenu size={20} className="text-gray-700" />
      </button>
      <aside className="hidden lg:flex flex-col fixed top-0 left-0 bottom-0 w-60 bg-white border-r border-gray-200 z-40">
        {sidebarContent}
      </aside>
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside className="absolute top-0 left-0 bottom-0 w-64 bg-white shadow-xl">
            <button onClick={() => setMobileOpen(false)} className="absolute top-4 right-4 p-1.5 hover:bg-gray-100 rounded-lg transition-colors">
              <FiX size={20} className="text-gray-500" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}
      {flyoutData && (
        <div
          className="hidden lg:block fixed w-64 bg-white border border-gray-200 rounded-xl shadow-xl py-2 z-[9999]"
          style={{ left: '15.5rem', top: `${flyoutTop}px` }}
          onMouseEnter={() => activeFlyout && handleFlyoutEnter(activeFlyout)}
          onMouseLeave={handleFlyoutLeave}
        >
          <div className="px-3 py-2 border-b border-gray-100 mb-1">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{flyoutData.label}</p>
          </div>
          {flyoutData.items.map((sub) => {
            const SubIcon = sub.icon
            const isSubActive = pathname === sub.href
            return (
              <Link
                key={sub.href}
                href={sub.href}
                onClick={() => setActiveFlyout(null)}
                className={`group flex items-center gap-2.5 px-3 py-2.5 mx-1.5 rounded-lg text-sm transition-all duration-150 ${isSubActive ? 'bg-teal-600 text-white shadow-sm' : 'text-gray-600 hover:bg-teal-600 hover:text-white hover:shadow-sm'}`}
              >
                <div className={`w-7 h-7 rounded-md flex items-center justify-center flex-shrink-0 transition-colors ${isSubActive ? 'bg-white/20' : 'bg-gray-100 group-hover:bg-white/20'}`}>
                  <SubIcon size={14} className={`transition-colors ${isSubActive ? 'text-white' : 'text-gray-400 group-hover:text-white'}`} />
                </div>
                <span className="font-medium">{t(sub.labelKey)}</span>
              </Link>
            )
          })}
        </div>
      )}
      {showLogoutConfirm && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
          <div className="bg-white rounded-2xl shadow-xl p-6 max-w-sm w-full border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">{t('common.warning')}</h3>
              <button onClick={() => setShowLogoutConfirm(false)} className="p-1 hover:bg-gray-100 rounded-lg transition-colors"><FiX size={20} className="text-gray-400" /></button>
            </div>
            <p className="text-gray-500 mb-6">{t('auth.confirmLogout') || 'Are you sure you want to log out?'}</p>
            <div className="flex gap-3">
              <button onClick={() => setShowLogoutConfirm(false)} className="flex-1 px-4 py-2.5 bg-gray-100 text-gray-600 rounded-lg font-medium hover:bg-gray-200 transition-colors">{t('common.cancel')}</button>
              <button onClick={handleLogout} className="flex-1 px-4 py-2.5 bg-teal-600 text-white rounded-lg font-medium hover:bg-teal-700 transition-colors">{t('nav.logOut')}</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
