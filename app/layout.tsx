import React from 'react'
import type { Metadata, Viewport } from 'next'
import { Inter, Geist_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import Footer from '@/components/footer'
import FooterWrapper from '@/components/footer-wrapper'
import { LanguageProvider } from '@/lib/language-context'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-mono' })

export const metadata: Metadata = {
  title: 'DeskNet - Where Deep Tech Meets Human Talent',
  description: 'Connect with pre-vetted IT engineers for your projects. The premier platform for IT talent and opportunities.',
  generator: 'v0.app',
  keywords: ['IT engineers', 'tech talent', 'job platform', 'software engineers', 'IT support', 'hire developers'],
  authors: [{ name: 'DeskNet' }],
  openGraph: {
    title: 'DeskNet - Where Deep Tech Meets Human Talent',
    description: 'Connect with pre-vetted IT engineers for your projects.',
    type: 'website',
  },
}

export const viewport: Viewport = {
  themeColor: '#0a0f1a',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} ${geistMono.variable} font-sans antialiased`}>
        <LanguageProvider>
          <div className="flex flex-col min-h-screen">
            <main className="flex-1">{children}</main>
            <FooterWrapper />
          </div>
        </LanguageProvider>
        <Analytics />
      </body>
    </html>
  )
}
