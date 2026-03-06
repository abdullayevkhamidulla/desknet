'use client'

import Link from "next/link"
import { useCallback } from "react"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { useRef } from "react"
import { useState } from "react"
import HomePageContent from '@/components/homepage-content'
import AuthNavbar from '@/components/auth-navbar'
import PublicNavbar from '@/components/public-navbar'
import VideoHeroSection from '@/components/video-hero-section'
import AnimatedStatsSection from '@/components/animated-stats-section'
import Globe3D from '@/components/globe-3d'
import { Target, Shield, Globe, Layers, DollarSign, FileText, Download, User as UserIcon, CheckCircle, Clock, Mail, MapPin, Edit, Briefcase, Award, ArrowRight, ArrowUpRight, TrendingUp, Zap } from 'lucide-react'
import { useLanguage } from '@/lib/language-context'

interface User {
  id: number;
  email: string;
  role: string;
  firstName?: string;
  lastName?: string;
  specialization?: string;
  experience?: string;
  dateOfBirth?: string;
  profilePicture?: string;
  photoFile?: string;
  cv?: string;
  cvFileName?: string;
  hourlyRate?: string;
  halfDayRate?: string;
  fullDayRate?: string;
  languages?: { language: string; level: string }[];
  profileSetupComplete?: boolean;
  completedQuestions?: number;
}

// Will be dynamically created in component with translations

const clientLogos = [
  'Microsoft', 'Google', 'Amazon', 'Meta', 'Apple', 'Netflix', 'Uber', 'Airbnb', 'Stripe', 'Shopify', 'Slack', 'Zoom'
]

// Will be dynamically created in component with translations

// Will be dynamically created in component with translations

const investorStats = [
  { label: 'Series B Funding', value: '$85M', desc: 'Led by Sequoia & a16z' },
  { label: 'Year-over-Year Growth', value: '312%', desc: 'Revenue growth' },
  { label: 'Net Revenue Retention', value: '145%', desc: 'Industry-leading NRR' },
  { label: 'Market Opportunity', value: '$340B', desc: 'Total addressable market' },
]

// Counter animation hook
function useCountUp(end: number, duration: number = 2000, startOnView: boolean = true) {
  const [count, setCount] = useState(0)
  const [hasStarted, setHasStarted] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!startOnView || hasStarted) return
    
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasStarted) {
          setHasStarted(true)
        }
      },
      { threshold: 0.5 }
    )

    if (ref.current) {
      observer.observe(ref.current)
    }

    return () => observer.disconnect()
  }, [hasStarted, startOnView])

  useEffect(() => {
    if (!hasStarted) return

    let startTime: number
    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime
      const progress = Math.min((currentTime - startTime) / duration, 1)
      setCount(Math.floor(progress * end))
      if (progress < 1) {
        requestAnimationFrame(animate)
      }
    }
    requestAnimationFrame(animate)
  }, [hasStarted, end, duration])

  return { count, ref }
}

const getAllUsers = () => {
  // Mock implementation for demonstration purposes
  return [
    { id: 1, firstName: 'John', lastName: 'Doe', role: 'engineer', profileSetupComplete: true, completedQuestions: 8 },
    { id: 2, firstName: 'Jane', lastName: 'Smith', role: 'admin' }
  ]
}

export default function HomePage() {
  const { language, t } = useLanguage()
  const router = useRouter()
  
  const [user, setUser] = useState<User | null>(null)
  const [mounted, setMounted] = useState(false)
  const [activeTestimonial, setActiveTestimonial] = useState(0)
  const [showVideoModal, setShowVideoModal] = useState(false)
  const [hoveredFeature, setHoveredFeature] = useState<number | null>(null)
  const [currentSlide, setCurrentSlide] = useState(0)
  const slideIntervalRef = useRef<NodeJS.Timeout | null>(null)
  
  // Dynamically create arrays with translations
  const metrics = [
    { value: '3.5K+', label: t('home.verifiedEngineers'), growth: '+89%' },
    { value: '35+', label: t('home.partnerCompanies'), growth: '+156%' },
    { value: '92', label: t('home.countries'), growth: '+127%' },
    { value: '98%', label: t('home.customerSatisfaction'), growth: '+12%' },
  ]

  const features = [
    { 
      icon: Target, 
      title: t('home.aiPoweredMatching'),
      description: t('home.aiMatchingDesc'),
      stat: '48hr',
      statLabel: t('home.avgMatchTime')
    },
    { 
      icon: Shield, 
      title: t('home.enterpriseSecurity'),
      description: t('home.securityDesc'),
      stat: '100%',
      statLabel: t('home.complianceRate')
    },
    { 
      icon: Globe, 
      title: t('home.globalTalent'),
      description: t('home.globalTalentDesc'),
      stat: '92+',
      statLabel: t('home.countriesCovered')
    },
    { 
      icon: Layers, 
      title: t('home.modularPlatform'),
      description: t('home.modularDesc'),
      stat: '6x',
      statLabel: t('home.fasterScaling')
    },
  ]

  const testimonials = [
    {
      quote: t('home.testimonial1'),
      author: "Sarah Chen",
      role: "CTO",
      company: "TechStart",
      logo: "T",
      metric: "73%",
      metricLabel: t('home.fasterHiring')
    },
    {
      quote: t('home.testimonial2'),
      author: "Marcus Johnson",
      role: "VP Engineering",
      company: "ScaleUp",
      logo: "S",
      metric: "4x",
      metricLabel: t('home.teamGrowth')
    },
    {
      quote: t('home.testimonial3'),
      author: "Emily Rodriguez",
      role: "HR Director",
      company: "CloudNine",
      logo: "C",
      metric: "98%",
      metricLabel: "satisfaction"
    }
  ]

  const demoSlides = [
    {
      image: '/demo-slide-1.jpg',
      title: 'Discover Top IT Talent',
      description: 'Access our curated network of verified engineers with detailed skill profiles and real-time availability.',
    },
    {
      image: '/demo-slide-2.jpg',
      title: 'Streamlined Hiring Process',
      description: 'Review candidates, schedule interviews, and make offers - all in one powerful platform.',
    },
    {
      image: '/demo-slide-3.jpg',
      title: 'Global Talent Network',
      description: 'Connect with skilled professionals worldwide. 150+ countries, one seamless experience.',
    },
  ]

  useEffect(() => {
    const currentUserData = localStorage.getItem('currentUser')
    if (currentUserData) {
      try {
        const parsedUser = JSON.parse(currentUserData)
        if (parsedUser.role === 'admin') {
          router.push('/admin/dashboard')
          return
        }
        
        // Get full user data from users array (primary source of truth)
        const users = getAllUsers()
        const fullUser = users.find(u => u.id === parsedUser.id)
        
        // Check profile completeness from ALL sources
        // The users array is the most reliable since currentUser can get overwritten
        const hasProfileFlag = parsedUser.profileSetupComplete || fullUser?.profileSetupComplete
        const hasProfileData = !!(
          (fullUser?.specialization || parsedUser.specialization) &&
          (fullUser?.skills?.length || parsedUser.skills?.length)
        )
        const isProfileComplete = hasProfileFlag || hasProfileData
        
        // Merge data: fullUser has profile data, parsedUser has auth data
        const mergedUser: User = {
          ...parsedUser,
          ...fullUser,
          id: String(parsedUser.id),
          email: parsedUser.email,
          role: parsedUser.role,
          firstName: fullUser?.firstName || parsedUser.firstName,
          lastName: fullUser?.lastName || parsedUser.lastName,
          profileSetupComplete: isProfileComplete,
          completedQuestions: fullUser?.completedQuestions || parsedUser.completedQuestions || 0,
        }
        
        // Check if profile setup is complete, if not redirect
        if (!isProfileComplete && mergedUser.role === 'engineer') {
          router.push('/profile-setup')
          return
        }
        
        // Redirect engineers with complete profiles to their profile page
        if (isProfileComplete && mergedUser.role === 'engineer') {
          router.push('/profile')
          return
        }
        
        setUser(mergedUser)
      } catch (error) {
        console.error('[v0] Error parsing user data:', error)
      }
    }
    setMounted(true)
  }, [router])

  // Auto-rotate testimonials
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveTestimonial((prev) => (prev + 1) % testimonials.length)
    }, 6000)
    return () => clearInterval(interval)
  }, [])

  // Scroll animation observer
  useEffect(() => {
    if (!mounted) return
    
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible')
          }
        })
      },
      { threshold: 0.1 }
    )

    document.querySelectorAll('.scroll-animate').forEach((el) => {
      observer.observe(el)
    })

    return () => observer.disconnect()
  }, [mounted])

  const openVideoModal = useCallback(() => {
    setShowVideoModal(true)
    setCurrentSlide(0)
    // Start auto-advancing slides
    slideIntervalRef.current = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % demoSlides.length)
    }, 4000)
  }, [demoSlides.length])
  
  const closeVideoModal = useCallback(() => {
    setShowVideoModal(false)
    if (slideIntervalRef.current) {
      clearInterval(slideIntervalRef.current)
      slideIntervalRef.current = null
    }
  }, [])

  if (!mounted) {
    return <div className="min-h-screen bg-background" />
  }

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      {/* Video Modal - Animated Demo Slideshow */}
      {showVideoModal && (
        <div 
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={closeVideoModal}
        >
          <div 
            className="relative w-full max-w-5xl bg-card rounded-2xl overflow-hidden border border-border shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button 
              onClick={closeVideoModal}
              className="absolute top-4 right-4 z-20 p-2 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors"
            >
              <Target size={24} />
            </button>
            
            {/* Slideshow Container */}
            <div className="relative aspect-video overflow-hidden">
              {/* Slides */}
              {demoSlides.map((slide, index) => (
                <div
                  key={index}
                  className={`absolute inset-0 transition-opacity duration-1000 ${
                    index === currentSlide ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  <img
                    src={slide.image || "/placeholder.svg"}
                    alt={slide.title}
                    className="w-full h-full object-cover"
                  />
                  {/* Overlay with text */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent">
                    <div className="absolute bottom-0 left-0 right-0 p-8">
                      <h3 className="text-3xl md:text-4xl font-bold text-white mb-3">
                        {slide.title}
                      </h3>
                      <p className="text-lg text-white/80 max-w-2xl">
                        {slide.description}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
              
              {/* Progress Indicators */}
              <div className="absolute bottom-4 right-8 flex items-center gap-2">
                {demoSlides.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentSlide(index)}
                    className={`h-1.5 rounded-full transition-all ${
                      index === currentSlide 
                        ? 'w-8 bg-primary' 
                        : 'w-4 bg-white/40 hover:bg-white/60'
                    }`}
                  />
                ))}
              </div>
              
              {/* Navigation Arrows */}
              <button
                onClick={() => setCurrentSlide((prev) => (prev - 1 + demoSlides.length) % demoSlides.length)}
                className="absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors"
              >
                <Shield size={24} className="rotate-180" />
              </button>
              <button
                onClick={() => setCurrentSlide((prev) => (prev + 1) % demoSlides.length)}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors"
              >
                <Shield size={24} />
              </button>
            </div>
            
            {/* Bottom Bar */}
            <div className="bg-card border-t border-border p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Globe size={18} className="text-primary ml-0.5" />
                </div>
                <div>
                  <p className="font-semibold text-foreground">DeskNet Platform Demo</p>
                  <p className="text-sm text-muted-foreground">Discover how we connect talent with opportunity</p>
                </div>
              </div>
              <Link href="/register">
                <button className="px-10 py-5 bg-primary text-primary-foreground font-bold rounded-xl hover:bg-primary/90 transition-all flex items-center gap-2 justify-center text-lg">
                  Get Started
                </button>
              </Link>
            </div>
          </div>
        </div>
      )}

      {user ? (
        <>
          <AuthNavbar user={user} />
          
          {/* Profile Home Content */}
          <main className="max-w-4xl mx-auto px-4 py-8">
            {/* Profile Header Card */}
            <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden mb-6">
              {/* Cover/Banner */}
              <div className="h-32 bg-gradient-to-r from-primary/20 via-primary/10 to-accent/20"></div>
              
              {/* Profile Info */}
              <div className="px-6 pb-6">
                <div className="flex flex-col md:flex-row gap-6 -mt-16">
                  {/* Profile Photo */}
                  <div className="flex-shrink-0">
                    {user.profilePicture || user.photoFile ? (
                      <img 
                        src={user.profilePicture || user.photoFile} 
                        alt={`${user.firstName} ${user.lastName}`}
                        className="w-32 h-32 rounded-full object-cover border-4 border-card shadow-lg"
                      />
                    ) : (
                      <div className="w-32 h-32 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-4xl font-bold text-primary-foreground border-4 border-card shadow-lg">
                        {user.firstName?.charAt(0)}{user.lastName?.charAt(0)}
                      </div>
                    )}
                  </div>
                  
                  {/* Basic Info */}
                  <div className="flex-1 pt-16 md:pt-4">
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                      <div>
                        <h1 className="text-3xl font-bold text-foreground">
                          {user.firstName} {user.lastName}
                        </h1>
                        {user.specialization && (
                          <p className="text-lg text-primary font-medium mt-1">{user.specialization}</p>
                        )}
                        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mt-3">
                          <div className="flex items-center gap-1.5">
                            <Mail className="h-4 w-4" />
                            <span>{user.email}</span>
                          </div>
                          {user.country && (
                            <div className="flex items-center gap-1.5">
                              <MapPin className="h-4 w-4" />
                              <span>{user.country}</span>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <Link
                        href="/profile/edit"
                        className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-medium"
                      >
                        <Edit className="h-4 w-4" />
                        Edit Profile
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Profile Details Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Column - Main Info */}
              <div className="lg:col-span-2 space-y-6">
                {/* Experience & Specialization */}
                <div className="bg-card rounded-xl border border-border p-6">
                  <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                    <Briefcase className="h-5 w-5 text-primary" />
                    Professional Details
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 bg-muted/50 rounded-lg">
                      <p className="text-sm text-muted-foreground mb-1">Specialization</p>
                      <p className="font-medium text-foreground">{user.specialization || 'Not specified'}</p>
                    </div>
                    <div className="p-4 bg-muted/50 rounded-lg">
                      <p className="text-sm text-muted-foreground mb-1">Experience</p>
                      <p className="font-medium text-foreground">{user.experience || 'Not specified'}</p>
                    </div>
                    {user.dateOfBirth && (
                      <div className="p-4 bg-muted/50 rounded-lg">
                        <p className="text-sm text-muted-foreground mb-1">Date of Birth</p>
                        <p className="font-medium text-foreground">{user.dateOfBirth}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Skills */}
                <div className="bg-card rounded-xl border border-border p-6">
                  <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                    <Award className="h-5 w-5 text-primary" />
                    Skills
                  </h2>
                  {user.skills && user.skills.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {user.skills.map((skill, index) => (
                        <span 
                          key={index}
                          className="px-3 py-1.5 bg-primary/10 text-primary rounded-full text-sm font-medium"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted-foreground">No skills added yet</p>
                  )}
                </div>

                {/* Languages */}
                <div className="bg-card rounded-xl border border-border p-6">
                  <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    Languages
                  </h2>
                  {user.languages && user.languages.length > 0 ? (
                    <div className="space-y-3">
                      {user.languages.map((lang, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                          <span className="font-medium text-foreground">{lang.language}</span>
                          <span className="text-sm text-muted-foreground bg-background px-2 py-1 rounded">{lang.level}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted-foreground">No languages added yet</p>
                  )}
                </div>
              </div>

              {/* Right Column - Sidebar */}
              <div className="space-y-6">
                {/* Rates */}
                <div className="bg-card rounded-xl border border-border p-6">
                  <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                    <DollarSign className="h-5 w-5 text-primary" />
                    Rates
                  </h2>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Hourly</span>
                      <span className="font-semibold text-foreground">
                        {user.hourlyRate ? `$${user.hourlyRate}` : '-'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Half Day</span>
                      <span className="font-semibold text-foreground">
                        {user.halfDayRate ? `$${user.halfDayRate}` : '-'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Full Day</span>
                      <span className="font-semibold text-foreground">
                        {user.fullDayRate ? `$${user.fullDayRate}` : '-'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* CV Download */}
                {user.cv && (
                  <div className="bg-card rounded-xl border border-border p-6">
                    <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                      <FileText className="h-5 w-5 text-primary" />
                      Resume/CV
                    </h2>
                    <a 
                      href={user.cv} 
                      download={user.cvFileName || `${user.firstName}_${user.lastName}_CV`}
                      className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-medium"
                    >
                      <Download className="h-4 w-4" />
                      Download CV
                    </a>
                  </div>
                )}

                {/* Profile Status */}
                <div className="bg-card rounded-xl border border-border p-6">
                  <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                    <UserIcon className="h-5 w-5 text-primary" />
                    Profile Status
                  </h2>
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      {user.profileSetupComplete ? (
                        <>
                          <CheckCircle className="h-5 w-5 text-green-500" />
                          <span className="text-green-600 font-medium">Profile Complete</span>
                        </>
                      ) : (
                        <>
                          <Clock className="h-5 w-5 text-yellow-500" />
                          <span className="text-yellow-600 font-medium">Setup Incomplete</span>
                        </>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Questions completed: {user.completedQuestions || 0}/8
                    </p>
                  </div>
                </div>

                {/* Quick Links */}
                <div className="bg-card rounded-xl border border-border p-6">
                  <h2 className="text-lg font-semibold text-foreground mb-4">Quick Links</h2>
                  <div className="space-y-2">
                    <Link 
                      href="/jobs" 
                      className="block w-full px-4 py-2 text-left text-foreground hover:bg-muted rounded-lg transition-colors"
                    >
                      Browse Jobs
                    </Link>
                    <Link 
                      href="/messages" 
                      className="block w-full px-4 py-2 text-left text-foreground hover:bg-muted rounded-lg transition-colors"
                    >
                      Messages
                    </Link>
                    <Link 
                      href="/account-settings" 
                      className="block w-full px-4 py-2 text-left text-foreground hover:bg-muted rounded-lg transition-colors"
                    >
                      Account Settings
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </main>
        </>
      ) : (
        <>
          <PublicNavbar />

          {/* HERO SECTION - Video Background with 3D Globe */}
          <VideoHeroSection onWatchDemo={openVideoModal} />

          {/* TRUSTED BY - Logo Scroll with Animation */}
          <section className="py-12 border-y border-border bg-muted/5 overflow-hidden">
            <div className="max-w-7xl mx-auto px-6 mb-8">
              <p className="text-center text-sm text-muted-foreground uppercase tracking-wider">{t('home.trustedByLeaders')}</p>
            </div>
            <div className="flex items-center gap-16 scroll-left whitespace-nowrap">
              {[...clientLogos, ...clientLogos].map((logo, index) => (
                <span key={index} className="text-2xl font-bold text-muted-foreground/40 hover:text-muted-foreground transition-colors cursor-default">
                  {logo}
                </span>
              ))}
            </div>
          </section>

          {/* ANIMATED STATS SECTION */}
          <AnimatedStatsSection />

          {/* SOCIAL PROOF - Enhanced with Globe Background */}
          <section className="py-24 relative overflow-hidden">
            {/* Background Globe */}
            <div className="absolute top-1/2 right-0 -translate-y-1/2 translate-x-1/4 w-[800px] h-[800px] opacity-20 pointer-events-none">
              <Globe3D className="w-full h-full" />
            </div>
            
            <div className="relative z-10 max-w-7xl mx-auto px-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                {/* Left - Video/Image Preview */}
                <div className="scroll-animate relative order-2 lg:order-1">
                  <div className="relative rounded-2xl overflow-hidden border border-border shadow-2xl">
                    <video
                      autoPlay
                      muted
                      loop
                      playsInline
                      className="w-full h-auto"
                    >
                      <source src="/images/20260205-1149-45.mp4" type="video/mp4" />
                    </video>
                    <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent" />
                    
                    {/* Floating Stats Card */}
                    <div className="absolute bottom-6 left-6 right-6 glass rounded-xl p-5 border border-border">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground mb-1">Time to First Match</p>
                          <p className="text-3xl font-bold gradient-text">48 hours</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-muted-foreground mb-1">vs. Industry avg</p>
                          <p className="text-3xl font-bold text-accent">6x faster</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Right - Content */}
                <div className="scroll-animate order-1 lg:order-2">
                  <p className="text-primary text-sm font-semibold tracking-wider uppercase mb-4">{t('home.realResults')}</p>
                  <h2 className="text-4xl md:text-5xl font-bold mb-6 text-foreground">
                    {t('home.metricsThatMatter').split(' ')[0]} <span className="gradient-text">{t('home.metricsThatMatter').split(' ').slice(1).join(' ')}</span>
                  </h2>
                  <p className="text-lg text-muted-foreground mb-10 leading-relaxed">
                    {t('home.metricsDescription')}
                  </p>
                  
                  <div className="space-y-6">
                    {[
                      { label: t('home.reductionInHiringCosts'), value: '45%', icon: TrendingUp },
                      { label: t('home.fasterTimeToProductivity'), value: '3.2x', icon: Zap },
                      { label: t('home.averageContractRenewalRate'), value: '94%', icon: CheckCircle },
                    ].map((stat, index) => (
                      <div key={index} className="flex items-center gap-4 p-4 rounded-xl bg-muted/30 border border-border hover:border-primary/30 transition-all group">
                        <div className="p-3 rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-all">
                          <stat.icon size={20} />
                        </div>
                        <div className="flex-1">
                          <p className="text-muted-foreground">{stat.label}</p>
                        </div>
                        <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* FEATURES GRID - Bento Style */}
          <section className="py-24 relative border-y border-border bg-muted/5">
            <div className="max-w-7xl mx-auto px-6">
              <div className="text-center mb-16 scroll-animate">
                <p className="text-primary text-sm font-semibold tracking-wider uppercase mb-4">{t('home.platformCapabilities')}</p>
                <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4 text-foreground">
                  {t('home.builtForEnterprise').split(' ')[0]} <span className="gradient-text">{t('home.builtForEnterprise').split(' ').slice(1).join(' ')}</span>
                </h2>
                <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                  {t('home.platformDescription')}
                </p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {features.map((feature, index) => (
                  <div 
                    key={index}
                    className="scroll-animate group relative rounded-2xl border border-border bg-card p-8 hover:border-primary/30 transition-all overflow-hidden"
                    onMouseEnter={() => setHoveredFeature(index)}
                    onMouseLeave={() => setHoveredFeature(null)}
                  >
                    {/* Hover gradient */}
                    <div className={`absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent transition-opacity duration-500 ${hoveredFeature === index ? 'opacity-100' : 'opacity-0'}`} />
                    
                    <div className="relative z-10">
                      <div className="flex items-start justify-between mb-6">
                        <div className="p-3 rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-all">
                          <feature.icon size={24} />
                        </div>
                        <div className="text-right">
                          <p className="text-3xl font-bold gradient-text">{feature.stat}</p>
                          <p className="text-xs text-muted-foreground">{feature.statLabel}</p>
                        </div>
                      </div>
                      
                      <h3 className="text-xl font-bold text-foreground mb-3 group-hover:text-primary transition-colors">
                        {feature.title}
                      </h3>
                      <p className="text-muted-foreground leading-relaxed">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* CTA SECTION */}
          <section className="py-32 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-accent/10" />
            <div className="absolute inset-0" style={{
              backgroundImage: `radial-gradient(rgba(45, 212, 191, 0.05) 1px, transparent 1px)`,
              backgroundSize: '32px 32px',
            }} />
            
            <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">
              <div className="scroll-animate">
                <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 text-foreground">
                  {t('home.readyToTransformIT').split(' ')[0]} {t('home.readyToTransformIT').split(' ')[1]} {t('home.readyToTransformIT').split(' ')[2]} <span className="gradient-text">{t('home.readyToTransformIT').split(' ').slice(3).join(' ')}</span>
                </h2>
                <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
                  {t('home.joinCompanies')}
                </p>
                
                <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
                  <Link href="/register?role=recruiter">
                    <button className="group px-10 py-5 bg-foreground text-background font-bold rounded-xl hover:bg-foreground/90 transition-all flex items-center gap-2 justify-center text-lg">
                      {t('home.startFreeTrial')}
                      <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                    </button>
                  </Link>
                  <button 
                    onClick={() => window.location.href = 'mailto:sales@desknet.com?subject=Sales Inquiry'}
                    className="group px-10 py-5 border-2 border-border text-foreground font-bold rounded-xl hover:bg-muted transition-all flex items-center gap-2 justify-center text-lg"
                  >
                    {t('home.talkToSales')}
                    <ArrowUpRight size={20} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </button>
                </div>
                
                
              </div>
            </div>
          </section>

          </>
      )}
    </div>
  )
}
