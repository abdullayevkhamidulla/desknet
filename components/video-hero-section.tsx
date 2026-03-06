'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Play } from 'lucide-react'
import { useLanguage } from '@/lib/language-context'

interface VideoHeroProps {
  onWatchDemo: () => void
}

export default function VideoHeroSection({ onWatchDemo }: VideoHeroProps) {
  const { t } = useLanguage()
  
  const [showContent, setShowContent] = useState(false)
  
  useEffect(() => {
    const timer = setTimeout(() => setShowContent(true), 300)
    return () => clearTimeout(timer)
  }, [])
  
  const metrics = [
    { value: '3.5K+', label: t('home.verifiedEngineers'), growth: '+89%' },
    { value: '35+', label: t('home.partnerCompanies'), growth: '+156%' },
    { value: '92', label: t('home.countries'), growth: '+127%' },
    { value: '98%', label: t('home.customerSatisfaction'), growth: '+12%' },
  ]

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">
      {/* Animated Gradient Background */}
      <div className="absolute inset-0 z-0 bg-gradient-to-br from-[#0a1628] via-[#0f1d32] to-background">
        <div className="absolute inset-0 opacity-30" style={{
          backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(45, 212, 191, 0.15) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(59, 130, 246, 0.1) 0%, transparent 40%)',
        }} />
        <div className="absolute inset-0 bg-background/10" />
      </div>
      

      
      <div className="relative z-10 max-w-7xl mx-auto px-6 py-32 w-full">
        <div className="max-w-4xl mx-auto text-center">
            {/* Announcement Banner */}
            <div className="flex justify-center mb-8">
              
            </div>
            
            {/* Main Headline */}
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold mb-6 tracking-tight leading-[1.1]">
              <span className="block text-foreground">{t('home.hero')}</span>
              <span className="block text-foreground">{t('home.heroHighlight').split(' ')[0]} <span className="gradient-text">{t('home.heroHighlight').split(' ').slice(1).join(' ')}</span></span>
            </h1>
            
            <p className="text-xl text-muted-foreground mb-8 leading-relaxed max-w-2xl mx-auto">
              {t('home.heroDesc')}
            </p>
            
            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 mb-12 justify-center">
              <Link href="/register?role=recruiter">
                <button className="group px-8 py-4 bg-primary text-primary-foreground font-semibold rounded-xl hover:bg-primary/90 transition-all flex items-center gap-2 justify-center shadow-lg shadow-primary/25">
                  {t('home.startHiring')}
                  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </button>
              </Link>
              <button 
                onClick={onWatchDemo}
                className="group px-8 py-4 border border-border bg-background/50 backdrop-blur-sm text-foreground font-semibold rounded-xl hover:bg-background/80 transition-all flex items-center gap-3 justify-center"
              >
                <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center group-hover:bg-primary/30 transition-colors">
                  <Play size={14} className="text-primary ml-0.5" />
                </div>
                {t('home.watchDemo')}
              </button>
            </div>
            
            {/* Key Metrics Row */}
            
        </div>
      </div>
      
      {/* Scroll Indicator */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10">
        
      </div>
    </section>
  )
}
