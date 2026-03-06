'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useLanguage } from '@/lib/language-context'

export default function Footer() {
  const pathname = usePathname()
  const { t } = useLanguage()

  // Hide footer on client and engineer pages
  if (pathname?.startsWith('/client') || 
      pathname?.startsWith('/profile') || 
      pathname?.startsWith('/jobs') || 
      pathname?.startsWith('/messages') || 
      pathname?.startsWith('/onboarding') ||
      pathname?.startsWith('/search')) {
    return null
  }

  return (
    <footer className="bg-card border-t border-border relative overflow-hidden">
      {/* Subtle gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-primary/5 to-transparent pointer-events-none" />
      
      <div className="relative max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-12 mb-12">
          <div className="md:col-span-2">
            <div className="relative inline-block mb-4">
              <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full" />
              <img src="/desk-net-logo.png" alt="DESK & NET" className="relative h-8 w-auto border-0 rounded-sm" />
            </div>
            <p className="text-muted-foreground text-sm leading-relaxed mb-6 max-w-xs">
              {t('footer.description')}
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-foreground mb-4 text-sm uppercase tracking-wider">
              {t('footer.product')}
            </h4>
            <ul className="space-y-3 text-sm">
              <li><Link href="/why-desknet" className="text-muted-foreground hover:text-primary transition-colors">
                {t('footer.features')}
              </Link></li>
              <li><Link href="/services" className="text-muted-foreground hover:text-primary transition-colors">{t('nav.postJob')}</Link></li>
              <li><Link href="/find-engineers" className="text-muted-foreground hover:text-primary transition-colors">{t('nav.findEngineers')}</Link></li>
              <li><Link href="/register" className="text-muted-foreground hover:text-primary transition-colors">
                {t('footer.getStarted')}
              </Link></li>
              <li><Link href="/why-desknet" className="text-muted-foreground hover:text-primary transition-colors">
                {t('footer.security')}
              </Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-foreground mb-4 text-sm uppercase tracking-wider">
              {t('footer.company')}
            </h4>
            <ul className="space-y-3 text-sm">
              <li><Link href="/about" className="text-muted-foreground hover:text-primary transition-colors">{t('nav.about')}</Link></li>

              <li><Link href="/register" className="text-muted-foreground hover:text-primary transition-colors">
                {t('footer.careers')}
              </Link></li>
              <li><Link href="/about" className="text-muted-foreground hover:text-primary transition-colors">
                {t('footer.contact')}
              </Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-foreground mb-4 text-sm uppercase tracking-wider">
              {t('footer.legal')}
            </h4>
            <ul className="space-y-3 text-sm">
              <li><Link href="/about" className="text-muted-foreground hover:text-primary transition-colors">
                {t('footer.privacyPolicy')}
              </Link></li>
              <li><Link href="/about" className="text-muted-foreground hover:text-primary transition-colors">
                {t('footer.termsOfService')}
              </Link></li>
              <li><Link href="/about" className="text-muted-foreground hover:text-primary transition-colors">
                {t('footer.cookiePolicy')}
              </Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-border pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-muted-foreground text-sm">&copy; 2026 DeskNet. 
            {t('footer.allRightsReserved')}
          </p>
          <p className="text-muted-foreground/60 text-xs">
            {t('footer.tagline')}
          </p>
        </div>
      </div>
    </footer>
  )
}
