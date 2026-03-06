'use client'

import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useEffect, useState, useRef, useCallback } from 'react'
import { FiArrowRight, FiArrowUpRight, FiUsers, FiShield, FiZap, FiCode, FiMonitor, FiServer, FiChevronRight, FiBriefcase, FiMessageSquare, FiTrendingUp, FiPlay, FiStar, FiCheckCircle, FiGlobe, FiClock, FiAward, FiX, FiCheck, FiHeadphones, FiFilter, FiTarget, FiLayers, FiBarChart2, FiLineChart, FiPieChart, FiFileText, FiDownload, FiDollarSign, FiUser, FiEdit, FiMail, FiMapPin } from 'react-icons/fi'
import { MdDiversity3, MdVerifiedUser, MdBusinessCenter } from 'react-icons/md'
import AuthNavbar from '@/components/auth-navbar'
import PublicNavbar from '@/components/public-navbar'
import VideoHeroSection from '@/components/video-hero-section'
import AnimatedStatsSection from '@/components/animated-stats-section'
import PlatformShowcase from '@/components/platform-showcase'
import Globe3D from '@/components/globe-3d'
import { useTranslation } from '@/hooks/useTranslation'
import { getAllUsers, getCurrentUser } from '@/lib/auth-utils'

interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  role: string
  country: string
  profilePicture?: string
  photoFile?: string
  cv?: string
  cvFileName?: string
  dateOfBirth?: string
  specialization?: string
  experience?: string
  skills?: string[]
  hourlyRate?: string
  halfDayRate?: string
  fullDayRate?: string
  languages?: { language: string; level: string }[]
  profileSetupComplete?: boolean
  completedQuestions?: number
}

export default function HomePageContent() {
  const { t } = useTranslation()
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [allUsers, setAllUsers] = useState<User[]>([])
  const [visibleTestimonials, setVisibleTestimonials] = useState<boolean[]>([true, false, false])
  const [allMetrics, setAllMetrics] = useState(0)
  const [isDemoOpen, setIsDemoOpen] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const fetchData = async () => {
      try {
        const user = await getCurrentUser()
        setCurrentUser(user)
        const users = await getAllUsers()
        setAllUsers(users)
      } catch (error) {
        console.log('Not authenticated')
      }
    }
    fetchData()
  }, [])

  const metrics = [
    { value: '3.5K+', label: t('home.verifiedEngineers') || 'Verified Engineers', growth: '+89%' },
    { value: '35+', label: t('home.partnerCompanies') || 'Partner Companies', growth: '+156%' },
    { value: '92', label: t('home.countries') || 'Countries', growth: '+127%' },
    { value: '98%', label: t('home.customerSatisfaction') || 'Customer satisfaction', growth: '+12%' },
  ]

  const clientLogos = ['Microsoft', 'Google', 'Amazon', 'Meta', 'Apple', 'Netflix', 'Uber', 'Airbnb', 'Stripe', 'Shopify', 'Slack', 'Zoom']

  const features = [
    {
      icon: Target,
      title: t('home.aiPoweredMatching') || 'AI-Powered Matching',
      description: t('home.aiMatchingDesc') || 'Our proprietary algorithm matches your requirements with pre-vetted talent in under 48 hours.',
      stat: '48hr',
      statLabel: t('home.avgMatchTime') || 'avg. match time',
    },
    {
      icon: Shield,
      title: t('home.enterpriseSecurity') || 'Enterprise Security',
      description: t('home.securityDesc') || 'SOC 2 Type II certified. Bank-grade encryption. Full compliance with GDPR, HIPAA, and more.',
      stat: '100%',
      statLabel: t('home.complianceRate') || 'compliance rate',
    },
    {
      icon: Globe,
      title: t('home.globalTalent') || 'Global Talent Network',
      description: t('home.globalTalentDesc') || 'Access verified engineers across 92+ countries, all time zones covered, 24/7 support.',
      stat: '92+',
      statLabel: t('home.countriesCovered') || 'countries covered',
    },
    {
      icon: Layers,
      title: t('home.modularPlatform') || 'Modular Platform',
      description: t('home.modularDesc') || 'Pick and choose the services you need. Scale up or down instantly based on demand.',
      stat: '6x',
      statLabel: t('home.fasterScaling') || 'faster scaling',
    },
  ]

  const testimonials = [
    {
      quote: t('home.testimonial1') || "DeskNet transformed our IT hiring. We reduced time-to-hire by 73% and improved quality of hires significantly.",
      author: 'Sarah Chen',
      role: 'CTO',
      company: 'TechStart',
      logo: 'T',
      metric: '73%',
      metricLabel: t('home.fasterHiring') || 'faster hiring',
    },
    {
      quote: t('home.testimonial2') || "The platform's AI matching is remarkably accurate. We've scaled our engineering team efficiently.",
      author: 'Marcus Johnson',
      role: 'VP Engineering',
      company: 'ScaleUp',
      logo: 'S',
      metric: '4x',
      metricLabel: t('home.teamGrowth') || 'team growth',
    },
    {
      quote: t('home.testimonial3') || 'The best platform for global tech talent. Highly recommended for any growing company.',
      author: 'Emily Rodriguez',
      role: 'CEO',
      company: 'Innovation Labs',
      logo: 'I',
      metric: '10+',
      metricLabel: t('home.timeSaved') || 'time saved',
    },
  ]

  return (
    <div className="min-h-screen bg-background text-foreground">
      {currentUser ? <AuthNavbar /> : <PublicNavbar />}

      <main className="min-h-screen">
        <section className="relative min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8 overflow-hidden">
          <div className="absolute inset-0">
            <video autoPlay muted loop playsInline className="w-full h-full object-cover opacity-20">
              <source src="/videos/hero-background.mp4" type="video/mp4" />
            </video>
            <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/50 to-background" />
          </div>

          <div className="relative z-10 max-w-4xl mx-auto text-center space-y-8 py-20">
            <div className="space-y-6">
              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-white text-balance leading-tight">
                {t('home.hero') || 'The infrastructure'}
                <br />
                <span className="bg-gradient-to-r from-teal-400 via-cyan-300 to-blue-400 bg-clip-text text-transparent">
                  {t('home.heroHighlight') || 'for global talent'}
                </span>
              </h1>
              <p className="text-lg sm:text-xl text-gray-300 max-w-2xl mx-auto text-balance">
                {t('home.heroDesc') || 'Access 3,500+ pre-vetted IT professionals across 92 countries. AI-powered matching delivers your perfect candidate in 48 hours.'}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-6">
              <Link href="/post-job">
                <button className="px-8 py-4 bg-teal-500 text-white font-bold rounded-xl hover:bg-teal-600 transition-all shadow-2xl hover:shadow-3xl text-lg">
                  {t('home.startHiring') || 'Start Hiring'} <ArrowRight className="inline ml-2" size={20} />
                </button>
              </Link>
              <button onClick={() => setIsDemoOpen(true)} className="px-8 py-4 border-2 border-gray-500 text-white font-bold rounded-xl hover:border-gray-300 hover:bg-white/5 transition-all text-lg flex items-center gap-2">
                <Play size={20} />
                {t('home.watchDemo') || 'Watch Demo'}
              </button>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-background to-background/50">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
              {metrics.map((metric, i) => (
                <div key={i} className="text-center space-y-2">
                  <div className="text-4xl sm:text-5xl font-bold text-teal-400">{metric.value}</div>
                  <div className="text-sm sm:text-base text-gray-400">{metric.label}</div>
                  <div className="text-xs sm:text-sm text-green-400">{metric.growth}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-background/50 to-background">
          <div className="max-w-6xl mx-auto space-y-12">
            <div className="text-center space-y-4">
              <h2 className="text-4xl sm:text-5xl font-bold text-white">{t('home.whyChoose') || 'Why Choose DeskNet'}</h2>
              <p className="text-lg text-gray-400 max-w-2xl mx-auto">{t('home.platformBenefits') || 'We provide the most comprehensive solution for global tech talent.'}</p>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              {features.map((feature, i) => {
                const Icon = feature.icon
                return (
                  <div key={i} className="group p-8 rounded-2xl bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700 hover:border-teal-500/50 hover:shadow-2xl transition-all duration-300">
                    <div className="flex items-start justify-between mb-4">
                      <Icon className="w-12 h-12 text-teal-400 group-hover:scale-110 transition-transform" />
                      <div className="text-right">
                        <div className="text-3xl font-bold text-teal-400">{feature.stat}</div>
                        <div className="text-xs text-gray-400">{feature.statLabel}</div>
                      </div>
                    </div>
                    <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
                    <p className="text-gray-400">{feature.description}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-background to-background/50">
          <div className="max-w-4xl mx-auto space-y-12">
            <div className="text-center space-y-4">
              <h2 className="text-4xl sm:text-5xl font-bold text-white">{t('home.testimonials') || 'Trusted by Leading Companies'}</h2>
            </div>

            <div className="space-y-6">
              {testimonials.map((testimonial, i) => (
                <div key={i} className="p-8 rounded-2xl bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700 hover:border-teal-500/50 transition-all duration-300">
                  <div className="flex items-start gap-4 mb-6">
                    <div className="w-12 h-12 rounded-full bg-teal-500/20 flex items-center justify-center flex-shrink-0">
                      <span className="font-bold text-teal-400">{testimonial.logo}</span>
                    </div>
                    <div>
                      <p className="font-bold text-white">{testimonial.author}</p>
                      <p className="text-sm text-gray-400">
                        {testimonial.role} at {testimonial.company}
                      </p>
                    </div>
                  </div>
                  <p className="text-gray-300 mb-4 italic">"{testimonial.quote}"</p>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-bold text-teal-400">{testimonial.metric}</span>
                    <span className="text-sm text-gray-400">{testimonial.metricLabel}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-teal-900/30 to-blue-900/30 border-y border-teal-500/20">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <h2 className="text-4xl sm:text-5xl font-bold text-white">{t('home.readyToStart') || 'Ready to Transform Your Hiring?'}</h2>
            <p className="text-lg text-gray-300 max-w-2xl mx-auto">{t('home.getStarted') || 'Join hundreds of companies finding their perfect engineers on DeskNet.'}</p>
            <Link href="/register">
              <button className="px-8 py-4 bg-teal-500 text-white font-bold rounded-xl hover:bg-teal-600 transition-all shadow-2xl hover:shadow-3xl text-lg">
                {t('home.getStartedBtn') || 'Get Started Today'} <ArrowRight className="inline ml-2" size={20} />
              </button>
            </Link>
          </div>
        </section>
      </main>
    </div>
  )
}
