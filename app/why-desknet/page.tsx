'use client'

import Link from 'next/link'
import { useEffect, useState, useRef } from 'react'
import { Check, Shield, Users, Zap, Globe, Clock, Award, ChevronRight, Play, ArrowRight, Star, X } from 'lucide-react'
import PublicNavbar from '@/components/public-navbar'
import Globe3D from '@/components/globe-3d'
import { useTranslation } from '@/hooks/useTranslation'

function AnimatedCounter({ end, duration = 2000, suffix = '' }: { end: number; duration?: number; suffix?: string }) {
  const [count, setCount] = useState(0)
  const [isVisible, setIsVisible] = useState(false)
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true)
        }
      },
      { threshold: 0.1 }
    )

    if (ref.current) {
      observer.observe(ref.current)
    }

    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!isVisible) return

    let startTime: number
    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp
      const progress = Math.min((timestamp - startTime) / duration, 1)
      setCount(Math.floor(progress * end))
      if (progress < 1) {
        requestAnimationFrame(animate)
      }
    }
    requestAnimationFrame(animate)
  }, [isVisible, end, duration])

  return <span ref={ref}>{count}{suffix}</span>
}

export default function WhyDesknet() {
  const { t } = useTranslation()
  const [activeSection, setActiveSection] = useState(0)
  const [showVideo, setShowVideo] = useState(false)

  const benefits = [
    {
      icon: Users,
      title: t('pages.whyDesknet.vettedTalent') || 'Vetted Talent Pool',
      description: t('pages.whyDesknet.vettedTalentDesc') || 'Every engineer on our platform is carefully vetted and verified.',
      color: 'from-primary/20 to-accent/20',
      iconColor: 'text-primary',
    },
    {
      icon: Award,
      title: t('pages.whyDesknet.fairCompensation') || 'Fair Compensation',
      description: t('pages.whyDesknet.fairCompensationDesc') || 'Engineers set their own rates and have full transparency.',
      color: 'from-accent/20 to-primary/20',
      iconColor: 'text-accent',
    },
    {
      icon: Shield,
      title: t('pages.whyDesknet.securePayments') || 'Secure Payments',
      description: t('pages.whyDesknet.securePaymentsDesc') || 'Our escrow system protects both parties.',
      color: 'from-primary/20 to-accent/20',
      iconColor: 'text-primary',
    },
    {
      icon: Clock,
      title: t('pages.whyDesknet.support247') || '24/7 Support',
      description: t('pages.whyDesknet.support247Desc') || 'Our dedicated support team is always available.',
      color: 'from-accent/20 to-primary/20',
      iconColor: 'text-accent',
    },
    {
      icon: Zap,
      title: t('pages.whyDesknet.fastMatching') || 'Fast Matching',
      description: t('pages.whyDesknet.fastMatchingDesc') || 'Our intelligent matching algorithm connects you quickly.',
      color: 'from-primary/20 to-accent/20',
      iconColor: 'text-primary',
    },
    {
      icon: Globe,
      title: t('pages.whyDesknet.globalNetwork') || 'Global Network',
      description: t('pages.whyDesknet.globalNetworkDesc') || 'Access talent from around the world.',
      color: 'from-accent/20 to-primary/20',
      iconColor: 'text-accent',
    },
  ]

  const comparisons = [
    { feature: t('pages.whyDesknet.talentVerification'), desknet: true, others: t('pages.whyDesknet.limited') },
    { feature: t('pages.whyDesknet.transparentPricing'), desknet: true, others: t('pages.whyDesknet.hiddenFees') },
    { feature: t('pages.whyDesknet.escrowProtection'), desknet: true, others: t('pages.whyDesknet.varies') },
    { feature: t('pages.whyDesknet.aiPoweredMatching'), desknet: true, others: t('pages.whyDesknet.manual') },
    { feature: t('pages.whyDesknet.globalReach'), desknet: '92+ Countries', others: t('pages.whyDesknet.regional') },
    { feature: t('pages.whyDesknet.supportResponse'), desknet: '< 2 hours', others: t('pages.whyDesknet.hours_24_48') },
  ]

  useEffect(() => {
    const handleScroll = () => {
      const sections = document.querySelectorAll('.scroll-section')
      sections.forEach((section, index) => {
        const rect = section.getBoundingClientRect()
        if (rect.top < window.innerHeight / 2 && rect.bottom > window.innerHeight / 2) {
          setActiveSection(index)
        }
      })
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <div className="min-h-screen bg-background">
      <PublicNavbar />

      {/* Video Modal */}
      {showVideo && (
        <div 
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowVideo(false)}
        >
          <div 
            className="relative w-full max-w-5xl bg-card rounded-2xl overflow-hidden border border-border"
            onClick={(e) => e.stopPropagation()}
          >
            <button 
              onClick={() => setShowVideo(false)}
              className="absolute top-4 right-4 z-20 p-2 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors"
            >
              <X size={24} />
            </button>
            
            <div className="aspect-video">
              <video
                autoPlay
                controls
                className="w-full h-full object-cover"
              >
                <source src="/images/20260205-1149-45.mp4" type="video/mp4" />
              </video>
            </div>
          </div>
        </div>
      )}

      {/* Hero Section with Video Background */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
        {/* Video Background */}
        <div className="absolute inset-0">
          <video
            autoPlay
            muted
            loop
            playsInline
            className="w-full h-full object-cover"
            style={{ filter: 'brightness(0.3)' }}
          >
            <source src="/images/20260205-1149-45.mp4" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/40 to-background" />
          <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-accent/10" />
        </div>

        {/* Video Background */}
        <div className="absolute inset-0">
          <video
            autoPlay
            muted
            loop
            playsInline
            className="w-full h-full object-cover scale-110"
            style={{ filter: 'brightness(0.4) blur(4px)' }}
          >
            <source src="/images/screen-20recording-202026-02-05-20165015.mp4" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-gradient-to-b from-background/50 via-background/40 to-background" />
        </div>
        
        {/* Animated Background Elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-10 w-72 h-72 bg-primary/20 rounded-full blur-[100px] animate-morph" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent/20 rounded-full blur-[120px] animate-morph delay-300" />
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-6xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 border border-primary/30 rounded-full mb-8 animate-fade-in">
            <Star className="w-4 h-4 text-primary" />
            <span className="text-sm text-primary font-medium">{t('pages.whyDesknet.trustedBy')}</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-bold mb-6 animate-reveal">
            <span className="text-foreground">{t('pages.whyDesknet.titlePrefix')} </span>
            <span className="gradient-text">DeskNet?</span>
          </h1>

          <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto mb-12 animate-reveal delay-200">
            {t('pages.whyDesknet.subtitle')}
          </p>

          {/* Stats Row */}
          <div className="flex flex-wrap justify-center gap-8 md:gap-16 mb-12">
            <div className="text-center animate-reveal delay-300">
              <div className="text-4xl md:text-5xl font-bold text-primary mb-2">
                <AnimatedCounter end={25} suffix="K+" />
              </div>
              <p className="text-muted-foreground">{t('pages.whyDesknet.verifiedEngineers')}</p>
            </div>
            <div className="text-center animate-reveal delay-400">
              <div className="text-4xl md:text-5xl font-bold text-accent mb-2">
                <AnimatedCounter end={92} suffix="+" />
              </div>
              <p className="text-muted-foreground">{t('pages.whyDesknet.countries')}</p>
            </div>
            <div className="text-center animate-reveal delay-500">
              <div className="text-4xl md:text-5xl font-bold text-primary mb-2">
                <AnimatedCounter end={98} suffix="%" />
              </div>
              <p className="text-muted-foreground">{t('pages.whyDesknet.successRate')}</p>
            </div>
          </div>

          {/* Video Button */}
          <button 
            onClick={() => setShowVideo(true)}
            className="group inline-flex items-center gap-4 px-8 py-4 bg-card/50 backdrop-blur-sm border border-border rounded-full hover:border-primary/50 transition-all hover-lift"
          >
            <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center play-button-pulse">
              <Play className="w-5 h-5 text-primary-foreground fill-current ml-1" />
            </div>
            <span className="text-foreground font-semibold">{t('pages.whyDesknet.watchHowItWorks')}</span>
            <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce-gentle">
          <div className="w-6 h-10 border-2 border-muted-foreground/30 rounded-full flex justify-center pt-2">
            <div className="w-1.5 h-3 bg-primary rounded-full animate-pulse" />
          </div>
        </div>
      </section>

      {/* Scrolling Marquee */}
      <section className="py-6 bg-primary/5 border-y border-border overflow-hidden">
        <div className="flex whitespace-nowrap scroll-left">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="flex items-center gap-12 mx-6">
              {[t('pages.whyDesknet.vettedTalent'), t('pages.whyDesknet.fairCompensation'), t('pages.whyDesknet.securePayments'), t('pages.whyDesknet.globalNetwork'), t('pages.whyDesknet.fastMatching'), t('pages.whyDesknet.support247'), t('home.aiPoweredMatching')].map((item, j) => (
                <span key={j} className="flex items-center gap-3 text-lg font-medium text-muted-foreground">
                  <span className="w-2 h-2 bg-primary rounded-full" />
                  {item}
                </span>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* Benefits Grid - Systeral Style */}
      <section className="py-24 px-6 scroll-section">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-4 mb-4">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-border to-transparent" />
            <span className="text-primary font-mono text-sm">/ {t('pages.whyDesknet.benefits')}</span>
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-border to-transparent" />
          </div>

          <h2 className="text-4xl md:text-5xl font-bold text-center mb-4">
            <span className="text-foreground">{t('pages.whyDesknet.everythingYouNeed').split(' ').slice(0, -1).join(' ')} </span>
            <span className="text-primary">{t('pages.whyDesknet.everythingYouNeed').split(' ').pop()}</span>
          </h2>
          <p className="text-xl text-muted-foreground text-center max-w-2xl mx-auto mb-16">
            {t('pages.whyDesknet.comprehensiveFeatures')}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 stagger-reveal">
            {benefits.map((benefit, index) => (
              <div 
                key={index}
                className="group relative p-8 bg-card border border-border rounded-2xl hover:border-primary/50 transition-all hover-lift perspective-card"
              >
                {/* Number Badge */}
                <div className="absolute top-4 right-4 text-6xl font-bold text-muted/10 group-hover:text-primary/10 transition-colors">
                  0{index + 1}
                </div>

                {/* Icon */}
                <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${benefit.color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                  <benefit.icon className={`w-7 h-7 ${benefit.iconColor}`} />
                </div>

                <h3 className="text-xl font-bold text-foreground mb-3 group-hover:text-primary transition-colors">
                  {benefit.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {benefit.description}
                </p>

                {/* Hover Arrow */}
                <Link href="/about" className="mt-6 flex items-center gap-2 text-primary opacity-0 group-hover:opacity-100 transition-opacity hover:underline">
                  <span className="text-sm font-medium">{t('pages.whyDesknet.learnMore')}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Image Section with Parallax */}
      <section className="relative py-32 overflow-hidden scroll-section">
        <div className="absolute inset-0">
          <img 
            src="/talent-verification.jpg" 
            alt="Talent verification" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/90 to-background/70" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 border border-primary/30 rounded-full mb-6">
              <Shield className="w-4 h-4 text-primary" />
              <span className="text-sm text-primary font-medium">{t('pages.whyDesknet.verificationProcess')}</span>
            </div>

            <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              {t('pages.whyDesknet.everyEngineer')}
              <span className="block text-primary">{t('pages.whyDesknet.thoroughlyVerified')}</span>
            </h2>

            <p className="text-lg text-muted-foreground mb-8">
              {t('pages.whyDesknet.verificationDescription')}
            </p>

            <div className="space-y-4">
              {[t('pages.whyDesknet.skillAssessment'), t('pages.whyDesknet.backgroundVerification'), t('pages.whyDesknet.certificationCheck'), t('pages.whyDesknet.portfolioReview')].map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-6 h-6 bg-primary/20 rounded-full flex items-center justify-center">
                    <Check className="w-4 h-4 text-primary" />
                  </div>
                  <span className="text-foreground">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Comparison Table - Systeral Style */}
      <section className="py-24 px-6 bg-card/50 scroll-section">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center gap-4 mb-4">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-border to-transparent" />
            <span className="text-primary font-mono text-sm">/ {t('pages.whyDesknet.comparison')}</span>
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-border to-transparent" />
          </div>

          <h2 className="text-4xl md:text-5xl font-bold text-center mb-4">
            <span className="text-foreground">{t('pages.whyDesknet.desknetVs')} </span>
            <span className="text-muted-foreground">{t('pages.whyDesknet.theRest')}</span>
          </h2>
          <p className="text-xl text-muted-foreground text-center max-w-2xl mx-auto mb-16">
            {t('pages.whyDesknet.comparisonDescription')}
          </p>

          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            {/* Header */}
            <div className="grid grid-cols-3 bg-muted/50 border-b border-border">
              <div className="p-6 font-semibold text-muted-foreground">{t('pages.whyDesknet.feature')}</div>
              <div className="p-6 font-semibold text-primary text-center border-x border-border bg-primary/5">DeskNet</div>
              <div className="p-6 font-semibold text-muted-foreground text-center">{t('pages.whyDesknet.others')}</div>
            </div>

            {/* Rows */}
            {comparisons.map((row, index) => (
              <div 
                key={index} 
                className="grid grid-cols-3 border-b border-border last:border-0 hover:bg-muted/30 transition-colors"
              >
                <div className="p-6 text-foreground font-medium">{row.feature}</div>
                <div className="p-6 text-center border-x border-border bg-primary/5">
                  {typeof row.desknet === 'boolean' ? (
                    <div className="inline-flex items-center justify-center w-8 h-8 bg-primary/20 rounded-full">
                      <Check className="w-5 h-5 text-primary" />
                    </div>
                  ) : (
                    <span className="text-primary font-semibold">{row.desknet}</span>
                  )}
                </div>
                <div className="p-6 text-center text-muted-foreground">{row.others}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Global Network Section with 3D Globe */}
      <section className="relative py-32 overflow-hidden scroll-section">
        <div className="absolute inset-0 bg-gradient-to-b from-card/50 via-background to-card/50" />

        <div className="relative z-10 max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left - Content */}
            <div className="text-center lg:text-left">
              <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
                {t('pages.whyDesknet.trulyGlobal')} <span className="text-primary">{t('pages.whyDesknet.global')}</span> {t('pages.whyDesknet.network')}
              </h2>
              <p className="text-xl text-muted-foreground mb-12">
                {t('pages.whyDesknet.globalDescription')}
              </p>

              <div className="grid grid-cols-2 gap-6">
                {[
                  { label: t('pages.whyDesknet.engineers'), value: '3.5K+' },
                  { label: t('pages.whyDesknet.companies'), value: '35+' },
                  { label: t('pages.whyDesknet.countries'), value: '92+' },
                  { label: t('pages.whyDesknet.uptime'), value: '99.9%' },
                ].map((stat, i) => (
                  <div key={i} className="p-6 bg-card/50 backdrop-blur-sm border border-border rounded-xl hover-lift">
                    <div className="text-3xl md:text-4xl font-bold text-primary mb-2">{stat.value}</div>
                    <div className="text-muted-foreground">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Right - 3D Globe */}
            <div className="hidden lg:block">
              <div className="w-full h-[500px] relative">
                <Globe3D className="w-full h-full" />
                
                {/* Floating Stats */}
                <div className="absolute top-10 right-10 glass rounded-xl px-4 py-3 border border-border animate-float">
                  <p className="text-sm text-muted-foreground">{t('pages.whyDesknet.liveEngineers')}</p>
                  <p className="text-2xl font-bold gradient-text">3,500+</p>
                </div>
                
                <div className="absolute bottom-20 left-10 glass rounded-xl px-4 py-3 border border-border animate-float" style={{ animationDelay: '1.5s' }}>
                  <p className="text-sm text-muted-foreground">{t('pages.whyDesknet.activeProjects')}</p>
                  <p className="text-2xl font-bold gradient-text">3,241</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6 scroll-section">
        <div className="max-w-5xl mx-auto">
          <div className="relative overflow-hidden rounded-3xl">
            {/* Background */}
            <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary/90 to-accent" />
            <div className="absolute inset-0 opacity-30">
              <div className="absolute top-0 right-0 w-96 h-96 bg-white/20 rounded-full blur-3xl" />
              <div className="absolute bottom-0 left-0 w-96 h-96 bg-accent/30 rounded-full blur-3xl" />
            </div>

            {/* Content */}
            <div className="relative z-10 p-12 md:p-20 text-center">
              <h2 className="text-4xl md:text-5xl font-bold text-primary-foreground mb-6">
                {t('pages.whyDesknet.readyToDifference')}
              </h2>
              <p className="text-xl text-primary-foreground/80 max-w-2xl mx-auto mb-10">
                {t('pages.whyDesknet.joinThousands')}
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/register?role=engineer">
                  <button className="group px-8 py-4 bg-background text-primary font-semibold rounded-xl hover:shadow-2xl hover:shadow-black/20 transition-all hover-lift flex items-center justify-center gap-2">
                    {t('pages.whyDesknet.startEarning')}
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </button>
                </Link>
                <Link href="/register?role=recruiter">
                  <button className="group px-8 py-4 bg-transparent border-2 border-primary-foreground/30 text-primary-foreground font-semibold rounded-xl hover:bg-primary-foreground/10 transition-all flex items-center justify-center gap-2">
                    {t('pages.whyDesknet.startHiring')}
                    <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </button>
                </Link>
              </div>

              {/* Trust Badges */}
              <div className="mt-12 flex flex-wrap items-center justify-center gap-6 text-primary-foreground/60 text-sm">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4" />
                  <span>SOC 2 Certified</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4" />
                  <span>No Hidden Fees</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  <span>24/7 Support</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Video Modal */}
      {showVideo && (
        <div 
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-6"
          onClick={() => setShowVideo(false)}
        >
          <div className="relative w-full max-w-4xl aspect-video bg-card rounded-2xl overflow-hidden">
            <button 
              onClick={() => setShowVideo(false)}
              className="absolute top-4 right-4 z-10 w-10 h-10 bg-background/80 rounded-full flex items-center justify-center hover:bg-background transition-colors"
            >
              <span className="text-2xl text-foreground">&times;</span>
            </button>
            <div className="w-full h-full flex items-center justify-center">
              <p className="text-muted-foreground">Video player placeholder</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
