'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Info, Sparkles, Menu, X } from 'lucide-react'
import { useState } from 'react'
import LanguageMenu from './language-menu'
import { useLanguage } from '@/lib/language-context'

export default function PublicNavbar() {
  const pathname = usePathname()
  const { t } = useLanguage()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const navLinks = [
    { href: '/', label: t('nav.dashboard') || 'Home', icon: Home },

    { href: '/about', label: t('nav.about') || 'About', icon: Info },
    { href: '/why-desknet', label: t('nav.whyDesknet') || 'Why DeskNet', icon: Sparkles },
  ]

  const isActive = (path: string) => {
    if (path === '/') return pathname === '/'
    return pathname?.startsWith(path)
  }

  return (
    <>
      <nav className="border-b border-border bg-background/80 backdrop-blur-xl fixed top-0 left-0 right-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          
          {/* Logo */}
          <Link href="/" className="flex items-center group">
            <img 
              src="/desknet-logo.png" 
              alt="DESK & NET" 
              className="w-auto object-contain cursor-pointer group-hover:opacity-80 transition-opacity duration-300 rounded-sm h-11" 
            />
          </Link>
          
          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center gap-1 glass p-1.5 rounded-xl">
            {navLinks.map((link) => {
              const Icon = link.icon
              const active = isActive(link.href)
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
                    active
                      ? 'text-primary-foreground bg-primary shadow-lg glow-teal'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                  }`}
                >
                  <Icon size={16} />
                  <span>{link.label}</span>
                </Link>
              )
            })}
          </div>

          {/* Desktop Auth Buttons + Language */}
          <div className="hidden md:flex items-center gap-3">
            <LanguageMenu />
            <Link 
              href="/login" 
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors px-4 py-2 rounded-lg hover:bg-muted"
            >
              {t('nav.login') || 'Log In'}
            </Link>
            <Link href="/register">
              <button className="px-5 py-2.5 bg-primary text-primary-foreground font-semibold rounded-lg hover:bg-primary/90 transition-all shadow-lg glow-teal hover:glow-teal-strong">
                {t('nav.signup') || 'Sign Up'}
              </button>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button 
            className="md:hidden p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-border bg-background/95 backdrop-blur-xl">
            <div className="px-6 py-4 space-y-2">
              {navLinks.map((link) => {
                const Icon = link.icon
                const active = isActive(link.href)
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                      active
                        ? 'text-primary-foreground bg-primary'
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                    }`}
                  >
                    <Icon size={18} />
                    <span>{link.label}</span>
                  </Link>
                )
              })}
              <div className="pt-4 border-t border-border space-y-2">
                <div className="px-4 py-2">
                  <LanguageMenu />
                </div>
                <Link href="/login" onClick={() => setMobileMenuOpen(false)}>
                  <button className="w-full px-4 py-3 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted rounded-xl transition-all text-left">
                    {t('nav.login') || 'Log In'}
                  </button>
                </Link>
                <Link href="/register" onClick={() => setMobileMenuOpen(false)}>
                  <button className="w-full px-4 py-3 bg-primary text-primary-foreground font-semibold rounded-xl hover:bg-primary/90 transition-all">
                    {t('nav.signup') || 'Sign Up'}
                  </button>
                </Link>
              </div>
            </div>
          </div>
        )}
      </nav>
      {/* Spacer for fixed navbar */}
      <div className="h-[73px]" />
    </>
  )
}
