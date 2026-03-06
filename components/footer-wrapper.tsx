'use client'

import { usePathname } from 'next/navigation'
import Footer from './footer'

export default function FooterWrapper() {
  const pathname = usePathname()
  
  // Hide footer on admin, client, profile portal, and settings pages
  const isPortal = pathname?.startsWith('/admin') || 
                   pathname?.startsWith('/client') || 
                   pathname?.startsWith('/profile') ||
                   pathname?.startsWith('/account-settings') ||
                   pathname?.startsWith('/messages') ||
                   pathname?.startsWith('/jobs')
  
  if (isPortal) {
    return null
  }
  
  return <Footer />
}
