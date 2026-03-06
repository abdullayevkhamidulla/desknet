'use client'

import Link from 'next/link'
import { useEffect, useState, useRef } from 'react'
import {
  Briefcase,
  Monitor,
  Server,
  Shield,
  Globe,
  Clock,
  Users,
  Zap,
  Check,
  ArrowRight,
  ChevronRight,
  Star,
  Layers,
  Code,
  Wrench,
  Building2,
  MapPin,
  DollarSign,
  FileText,
  AlertTriangle,
  Info,
} from 'lucide-react'
import PublicNavbar from '@/components/public-navbar'
import Footer from '@/components/footer'
import { useTranslation } from '@/hooks/useTranslation'

function AnimatedCounter({ end, duration = 2000, suffix = '' }: { end: number; duration?: number; suffix?: string }) {
  const [count, setCount] = useState(0)
  const [isVisible, setIsVisible] = useState(false)
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisible(true)
      },
      { threshold: 0.1 }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!isVisible) return
    let startTime: number
    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp
      const progress = Math.min((timestamp - startTime) / duration, 1)
      setCount(Math.floor(progress * end))
      if (progress < 1) requestAnimationFrame(animate)
    }
    requestAnimationFrame(animate)
  }, [isVisible, end, duration])

  return <span ref={ref}>{count}{suffix}</span>
}

export default function ServicesPage() {
  const [activeRegion, setActiveRegion] = useState(0)
  const { t } = useTranslation()

  const servicesCatalog = [
    {
      icon: Monitor,
      title: 'Desktop & Endpoint Support',
      description: 'On-site and remote desktop engineering, break-fix support, IMAC services, and endpoint lifecycle management.',
      features: ['Hardware break-fix', 'IMAC/D services', 'OS & software deployment', 'VIP/white-glove support'],
    },
    {
      icon: Server,
      title: 'Data Centre & Infrastructure',
      description: 'Rack & stack, cabling, hardware installation, decommissioning, and infrastructure audits across colocation and enterprise facilities.',
      features: ['Rack & stack', 'Structured cabling', 'Hardware refresh', 'Decommissioning'],
    },
    {
      icon: Globe,
      title: 'Network Engineering',
      description: 'LAN/WAN deployments, firewall configuration, wireless surveys, and network troubleshooting by certified professionals.',
      features: ['LAN/WAN rollouts', 'Firewall & security', 'Wi-Fi site surveys', 'Network monitoring'],
    },
    {
      icon: Shield,
      title: 'Cybersecurity Services',
      description: 'Penetration testing, vulnerability assessments, SOC support, and compliance-driven security implementations.',
      features: ['Pen testing', 'Vulnerability scans', 'SOC engineering', 'Compliance audits'],
    },
    {
      icon: Code,
      title: 'Cloud & DevOps',
      description: 'Cloud migration, infrastructure-as-code, CI/CD pipeline engineering, and multi-cloud environment management.',
      features: ['Cloud migrations', 'IaC & automation', 'CI/CD pipelines', 'Multi-cloud ops'],
    },
    {
      icon: Wrench,
      title: 'Project-Based Delivery',
      description: 'End-to-end project execution for rollouts, migrations, and technology refresh programmes with dedicated project coordination.',
      features: ['Tech refresh', 'Site rollouts', 'Migration projects', 'Project management'],
    },
  ]

  const engagementModels = [
    {
      title: 'Dispatch / Break-Fix',
      subtitle: 'Pay-per-incident',
      description: 'On-demand engineers dispatched for individual tickets or incidents. Ideal for ad-hoc support needs with no long-term commitment.',
      icon: Zap,
      highlights: ['No minimum commitment', 'SLA-driven response', 'Per-ticket pricing', 'Nationwide coverage'],
      color: 'primary',
    },
    {
      title: 'Contract / Staff Augmentation',
      subtitle: 'Flexible resourcing',
      description: 'Dedicated engineers placed on short or long-term contracts, fully managed by DeskNet. Scale your team up or down as needed.',
      icon: Users,
      highlights: ['3-month minimum', 'Dedicated resources', 'Managed by DeskNet', 'Replacement guarantee'],
      color: 'accent',
      featured: true,
    },
    {
      title: 'Managed Service (MSP)',
      subtitle: 'Outcome-based',
      description: 'Fully managed IT service delivery with SLAs, reporting, and continuous improvement. Fixed monthly cost with predictable outcomes.',
      icon: Layers,
      highlights: ['Fixed monthly cost', 'Full SLA coverage', 'Monthly reporting', 'Continuous improvement'],
      color: 'primary',
    },
    {
      title: 'Full-Time Employment (FTE)',
      subtitle: 'Permanent placement',
      description: 'Source and place permanent technical hires through our vetted talent pool. One-time placement fee with a guarantee period.',
      icon: Building2,
      highlights: ['Pre-vetted candidates', 'Guarantee period', 'One-time fee', 'Onboarding support'],
      color: 'accent',
    },
  ]

  const countryCoverage = [
    { region: 'Europe', countries: ['United Kingdom', 'Germany', 'France', 'Netherlands', 'Belgium', 'Ireland', 'Spain', 'Italy', 'Poland', 'Sweden', 'Denmark', 'Norway', 'Finland', 'Switzerland', 'Austria', 'Portugal', 'Czech Republic', 'Romania', 'Hungary', 'Greece'], count: 30 },
    { region: 'Middle East & Africa', countries: ['UAE', 'Saudi Arabia', 'South Africa', 'Nigeria', 'Kenya', 'Egypt', 'Qatar', 'Bahrain', 'Morocco', 'Ghana'], count: 18 },
    { region: 'Asia-Pacific', countries: ['India', 'Singapore', 'Australia', 'Japan', 'Hong Kong', 'Philippines', 'Malaysia', 'Thailand', 'Indonesia', 'New Zealand'], count: 22 },
    { region: 'Americas', countries: ['United States', 'Canada', 'Brazil', 'Mexico', 'Colombia', 'Argentina', 'Chile', 'Peru', 'Costa Rica', 'Panama'], count: 22 },
  ]

  const rateGuidelines = [
    { level: 'L1 / Junior', role: 'Desktop Support, Field Tech', dayRate: '150 - 280', experience: '0 - 2 years' },
    { level: 'L2 / Mid-Level', role: 'Systems Admin, Network Eng.', dayRate: '280 - 450', experience: '2 - 5 years' },
    { level: 'L3 / Senior', role: 'Sr. Engineer, Architect', dayRate: '450 - 700', experience: '5 - 10 years' },
    { level: 'L4 / Expert', role: 'Principal, Consultant', dayRate: '700 - 1,200', experience: '10+ years' },
  ]

  return (
    <div className="min-h-screen bg-background text-foreground">
      <PublicNavbar />

      {/* Hero Section */}
      <section className="relative min-h-[70vh] flex items-center overflow-hidden">
        <div className="absolute inset-0">
          <video
            autoPlay
            muted
            loop
            playsInline
            className="w-full h-full object-cover"
            style={{ filter: 'brightness(0.25)' }}
          >
            <source src="/images/20260205-1149-45.mp4" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/40 to-background" />
          <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-accent/5" />
        </div>

        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-10 w-72 h-72 bg-primary/15 rounded-full blur-[100px] animate-morph" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent/15 rounded-full blur-[120px] animate-morph delay-300" />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-6 py-24 md:py-32 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 border border-primary/30 rounded-full mb-8 animate-fade-in">
            <Briefcase className="w-4 h-4 text-primary" />
            <span className="text-sm text-primary font-medium">{t('pages.services.title')}</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-bold mb-6 animate-reveal">
            <span className="text-foreground">Transparent </span>
            <span className="gradient-text">IT Services,</span>
            <br />
            <span className="text-foreground">Fair Pricing</span>
          </h1>

          <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto mb-12 animate-reveal delay-200 text-pretty">
            {t('pages.services.subtitle')}
          </p>

          <div className="flex flex-wrap justify-center gap-8 md:gap-16 mb-12">
            <div className="text-center animate-reveal delay-300">
              <div className="text-4xl md:text-5xl font-bold text-primary mb-2">
                <AnimatedCounter end={6} suffix="+" />
              </div>
              <p className="text-muted-foreground">{t('pages.services.serviceLines')}</p>
            </div>
            <div className="text-center animate-reveal delay-400">
              <div className="text-4xl md:text-5xl font-bold text-accent mb-2">
                <AnimatedCounter end={92} suffix="+" />
              </div>
              <p className="text-muted-foreground">{t('pages.services.countries')}</p>
            </div>
            <div className="text-center animate-reveal delay-500">
              <div className="text-4xl md:text-5xl font-bold text-primary mb-2">
                <AnimatedCounter end={4} />
              </div>
              <p className="text-muted-foreground">{t('pages.services.engagementModels')}</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-reveal delay-600">
            <Link href="/register-client">
              <button className="px-8 py-4 bg-primary text-primary-foreground font-semibold rounded-xl hover:bg-primary/90 transition-all shadow-lg glow-teal hover:glow-teal-strong">
                Request a Quote
              </button>
            </Link>
            <a href="#services-catalog">
              <button className="px-8 py-4 border border-border text-foreground font-semibold rounded-xl hover:bg-muted hover:border-primary/50 transition-all">
                Explore Services
              </button>
            </a>
          </div>
        </div>
      </section>

      {/* Scrolling Marquee */}
      <section className="py-6 bg-primary/5 border-y border-border overflow-hidden">
        <div className="flex whitespace-nowrap scroll-left">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="flex items-center gap-12 mx-6">
              {['Desktop Support', 'Data Centre', 'Networking', 'Cybersecurity', 'Cloud & DevOps', 'Project Delivery', 'Staff Augmentation', 'Managed Services'].map((item, j) => (
                <span key={j} className="flex items-center gap-3 text-lg font-medium text-muted-foreground">
                  <span className="w-2 h-2 bg-primary rounded-full" />
                  {item}
                </span>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* Services Catalog */}
      <section id="services-catalog" className="py-24 px-6 scroll-section">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-4 mb-4">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-border to-transparent" />
            <span className="text-primary font-mono text-sm">/ Services Catalog</span>
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-border to-transparent" />
          </div>

          <h2 className="text-4xl md:text-5xl font-bold text-center mb-4">
            <span className="text-foreground">What We </span>
            <span className="gradient-text">Deliver</span>
          </h2>
          <p className="text-xl text-muted-foreground text-center max-w-2xl mx-auto mb-16">
            A comprehensive range of IT field services, delivered by pre-vetted engineers in 92+ countries.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 stagger-reveal">
            {servicesCatalog.map((service, index) => (
              <div
                key={index}
                className="group relative p-8 bg-card border border-border rounded-2xl hover:border-primary/50 transition-all hover-lift"
              >
                <div className="absolute top-4 right-4 text-6xl font-bold text-muted/10 group-hover:text-primary/10 transition-colors">
                  0{index + 1}
                </div>

                <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform icon-float">
                  <service.icon className="w-7 h-7 text-primary" />
                </div>

                <h3 className="text-xl font-bold text-foreground mb-3 group-hover:text-primary transition-colors">
                  {service.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed mb-6">
                  {service.description}
                </p>

                <div className="space-y-2">
                  {service.features.map((feature, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm">
                      <Check className="w-4 h-4 text-primary flex-shrink-0" />
                      <span className="text-muted-foreground">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Engagement Models */}
      <section className="py-24 px-6 bg-card/50 scroll-section">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-4 mb-4">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-border to-transparent" />
            <span className="text-primary font-mono text-sm">/ Engagement Models</span>
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-border to-transparent" />
          </div>

          <h2 className="text-4xl md:text-5xl font-bold text-center mb-4">
            <span className="text-foreground">Flexible </span>
            <span className="gradient-text">Engagement</span>
          </h2>
          <p className="text-xl text-muted-foreground text-center max-w-2xl mx-auto mb-16">
            Choose the model that fits your business. From single dispatches to fully managed outcomes.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {engagementModels.map((model, index) => (
              <div
                key={index}
                className={`group relative p-8 rounded-2xl border transition-all hover-lift ${
                  model.featured
                    ? 'bg-card border-primary/40 shadow-lg glow-teal'
                    : 'bg-card border-border hover:border-primary/30'
                }`}
              >
                {model.featured && (
                  <div className="absolute -top-3 left-8">
                    <span className="px-4 py-1 bg-primary text-primary-foreground text-xs font-bold rounded-full uppercase tracking-wider">
                      Most Popular
                    </span>
                  </div>
                )}

                <div className="flex items-start gap-5">
                  <div className={`w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0 ${
                    model.color === 'accent' ? 'bg-accent/10' : 'bg-primary/10'
                  }`}>
                    <model.icon className={`w-7 h-7 ${model.color === 'accent' ? 'text-accent' : 'text-primary'}`} />
                  </div>

                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-foreground mb-1 group-hover:text-primary transition-colors">
                      {model.title}
                    </h3>
                    <p className="text-sm text-primary font-medium mb-3">{model.subtitle}</p>
                    <p className="text-muted-foreground leading-relaxed mb-6">
                      {model.description}
                    </p>

                    <div className="grid grid-cols-2 gap-3">
                      {model.highlights.map((highlight, i) => (
                        <div key={i} className="flex items-center gap-2 text-sm">
                          <Check className="w-4 h-4 text-primary flex-shrink-0" />
                          <span className="text-muted-foreground">{highlight}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Country Coverage */}
      <section className="py-24 px-6 scroll-section">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-4 mb-4">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-border to-transparent" />
            <span className="text-primary font-mono text-sm">/ Country Coverage</span>
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-border to-transparent" />
          </div>

          <h2 className="text-4xl md:text-5xl font-bold text-center mb-4">
            <span className="text-foreground">Global </span>
            <span className="gradient-text">Reach</span>
          </h2>
          <p className="text-xl text-muted-foreground text-center max-w-2xl mx-auto mb-16">
            Engineers on the ground in 92+ countries, ready to deploy within your required SLA window.
          </p>

          {/* Region Tabs */}
          <div className="flex flex-wrap justify-center gap-2 mb-12">
            {countryCoverage.map((region, index) => (
              <button
                key={index}
                onClick={() => setActiveRegion(index)}
                className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  activeRegion === index
                    ? 'bg-primary text-primary-foreground shadow-lg glow-teal'
                    : 'bg-card border border-border text-muted-foreground hover:text-foreground hover:border-primary/30'
                }`}
              >
                {region.region}
              </button>
            ))}
          </div>

          {/* Active Region Content */}
          <div className="glass rounded-2xl border border-border p-8 md:p-12">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
              <div>
                <h3 className="text-2xl font-bold text-foreground flex items-center gap-3">
                  <MapPin className="w-6 h-6 text-primary" />
                  {countryCoverage[activeRegion].region}
                </h3>
                <p className="text-muted-foreground mt-1">
                  Active coverage across {countryCoverage[activeRegion].count}+ countries
                </p>
              </div>
              <div className="px-5 py-2.5 bg-primary/10 border border-primary/20 rounded-xl">
                <span className="text-3xl font-bold gradient-text">{countryCoverage[activeRegion].count}+</span>
                <span className="text-muted-foreground text-sm ml-2">countries</span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {countryCoverage[activeRegion].countries.map((country, i) => (
                <div
                  key={i}
                  className="flex items-center gap-2 px-4 py-3 bg-card/50 border border-border rounded-xl text-sm text-foreground hover:border-primary/30 hover:bg-primary/5 transition-all"
                >
                  <Globe className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                  {country}
                </div>
              ))}
            </div>

            <p className="text-xs text-muted-foreground mt-6 flex items-center gap-2">
              <Info className="w-3.5 h-3.5 flex-shrink-0" />
              Additional countries available on request. Coverage is continuously expanding.
            </p>
          </div>
        </div>
      </section>

      {/* Rate Guidelines */}
      <section className="py-24 px-6 bg-card/50 scroll-section">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center gap-4 mb-4">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-border to-transparent" />
            <span className="text-primary font-mono text-sm">/ Standard Rate Guidelines</span>
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-border to-transparent" />
          </div>

          <h2 className="text-4xl md:text-5xl font-bold text-center mb-4">
            <span className="text-foreground">Rate </span>
            <span className="gradient-text">Guidelines</span>
          </h2>
          <p className="text-xl text-muted-foreground text-center max-w-2xl mx-auto mb-16">
            Indicative day rates by seniority level. Final pricing depends on geography, scope, and engagement model.
          </p>

          {/* Rate Table */}
          <div className="bg-card border border-border rounded-2xl overflow-hidden mb-8">
            {/* Header */}
            <div className="grid grid-cols-4 bg-muted/50 border-b border-border">
              <div className="p-5 font-semibold text-muted-foreground text-sm uppercase tracking-wider">Level</div>
              <div className="p-5 font-semibold text-muted-foreground text-sm uppercase tracking-wider">Typical Roles</div>
              <div className="p-5 font-semibold text-muted-foreground text-sm uppercase tracking-wider text-center">Experience</div>
              <div className="p-5 font-semibold text-primary text-sm uppercase tracking-wider text-center bg-primary/5 border-l border-border">
                Day Rate (EUR)
              </div>
            </div>

            {/* Rows */}
            {rateGuidelines.map((rate, index) => (
              <div
                key={index}
                className="grid grid-cols-4 border-b border-border last:border-0 hover:bg-muted/30 transition-colors"
              >
                <div className="p-5">
                  <span className="text-foreground font-semibold">{rate.level}</span>
                </div>
                <div className="p-5 text-muted-foreground">{rate.role}</div>
                <div className="p-5 text-muted-foreground text-center">{rate.experience}</div>
                <div className="p-5 text-center border-l border-border bg-primary/5">
                  <span className="text-primary font-bold text-lg">{rate.dayRate}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Rate Notes */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 bg-card border border-border rounded-xl">
              <div className="flex items-center gap-3 mb-2">
                <DollarSign className="w-5 h-5 text-primary" />
                <h4 className="font-semibold text-foreground text-sm">Volume Discounts</h4>
              </div>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Reduced rates available for high-volume or long-term engagements. Speak to your account manager.
              </p>
            </div>
            <div className="p-5 bg-card border border-border rounded-xl">
              <div className="flex items-center gap-3 mb-2">
                <Clock className="w-5 h-5 text-accent" />
                <h4 className="font-semibold text-foreground text-sm">Out-of-Hours</h4>
              </div>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Weekend and after-hours rates may attract a premium of 25-50% depending on region and urgency.
              </p>
            </div>
            <div className="p-5 bg-card border border-border rounded-xl">
              <div className="flex items-center gap-3 mb-2">
                <MapPin className="w-5 h-5 text-chart-3" />
                <h4 className="font-semibold text-foreground text-sm">Regional Variation</h4>
              </div>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Rates vary by country and metro area. Contact us for market-specific pricing.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Commercial Notes & Disclaimers */}
      <section className="py-24 px-6 scroll-section">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center gap-4 mb-4">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-border to-transparent" />
            <span className="text-primary font-mono text-sm">/ Commercial Notes</span>
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-border to-transparent" />
          </div>

          <h2 className="text-4xl md:text-5xl font-bold text-center mb-4">
            <span className="text-foreground">Terms & </span>
            <span className="gradient-text">Transparency</span>
          </h2>
          <p className="text-xl text-muted-foreground text-center max-w-2xl mx-auto mb-16">
            Clear commercial terms with no hidden fees. Everything upfront.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="glass rounded-2xl p-8 border border-border hover:border-primary/30 transition-all">
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-6">
                <FileText className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-4">Invoicing & Payment</h3>
              <ul className="space-y-3">
                {[
                  'Monthly invoicing with Net-30 payment terms as standard',
                  'Custom billing cycles available for enterprise clients',
                  'Multi-currency support (EUR, GBP, USD, AED)',
                  'PO-backed invoicing available',
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-muted-foreground">
                    <Check className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="glass rounded-2xl p-8 border border-border hover:border-primary/30 transition-all">
              <div className="w-12 h-12 bg-accent/10 rounded-xl flex items-center justify-center mb-6">
                <Shield className="w-6 h-6 text-accent" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-4">Service Guarantees</h3>
              <ul className="space-y-3">
                {[
                  'Replacement guarantee on all contract placements',
                  'SLA-backed response times on dispatch services',
                  'Dedicated account manager for all clients',
                  'No cancellation penalties on dispatch engagements',
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-muted-foreground">
                    <Check className="w-4 h-4 text-accent flex-shrink-0 mt-0.5" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="glass rounded-2xl p-8 border border-border hover:border-primary/30 transition-all">
              <div className="w-12 h-12 bg-chart-3/10 rounded-xl flex items-center justify-center mb-6">
                <Star className="w-6 h-6 text-chart-3" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-4">Quality Assurance</h3>
              <ul className="space-y-3">
                {[
                  'All engineers vetted, verified, and background-checked',
                  'Post-engagement feedback loop for continuous improvement',
                  'Real-time ticket tracking and status visibility',
                  'Escalation paths and incident management included',
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-muted-foreground">
                    <Check className="w-4 h-4 text-chart-3 flex-shrink-0 mt-0.5" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="glass rounded-2xl p-8 border border-border hover:border-primary/30 transition-all">
              <div className="w-12 h-12 bg-chart-4/10 rounded-xl flex items-center justify-center mb-6">
                <AlertTriangle className="w-6 h-6 text-chart-4" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-4">Disclaimers</h3>
              <ul className="space-y-3">
                {[
                  'Rates shown are indicative and subject to scope & geography',
                  'All prices exclude applicable local taxes (VAT/GST)',
                  'Travel and accommodation billed separately where applicable',
                  'Custom SOWs available for complex or multi-site engagements',
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-muted-foreground">
                    <Info className="w-4 h-4 text-chart-4 flex-shrink-0 mt-0.5" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-accent/5 to-primary/10" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-primary/20 rounded-full blur-[128px]" />

        <div className="relative max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-4xl font-bold text-foreground mb-6 text-balance">
            Ready to discuss your <span className="gradient-text">requirements</span>?
          </h2>
          <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto text-pretty">
            Get a tailored proposal with pricing specific to your needs, geography, and engagement model.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register-client">
              <button className="px-8 py-4 bg-primary text-primary-foreground font-semibold rounded-xl hover:bg-primary/90 transition-all shadow-lg glow-teal hover:glow-teal-strong flex items-center gap-2">
                Get a Custom Quote
                <ArrowRight className="w-5 h-5" />
              </button>
            </Link>
            <Link href="/about">
              <button className="px-8 py-4 border border-border text-foreground font-semibold rounded-xl hover:bg-muted hover:border-primary/50 transition-all">
                Contact Sales
              </button>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
