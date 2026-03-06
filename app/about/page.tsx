'use client'

import Link from 'next/link'
import Image from 'next/image'
import PublicNavbar from '@/components/public-navbar'
import Globe3D from '@/components/globe-3d'
import { Users, Target, Award, Zap, Shield, TrendingUp, Play, Globe } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useTranslation } from '@/hooks/useTranslation'

export default function About() {
  const [showGlobe, setShowGlobe] = useState(false)
  const { t } = useTranslation()
  
  useEffect(() => {
    const timer = setTimeout(() => setShowGlobe(true), 500)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="min-h-screen bg-background text-foreground">
      <PublicNavbar />

      {/* Hero Section - Enhanced with Video Background */}
      <section className="relative min-h-[80vh] overflow-hidden flex items-center">
        {/* Video Background */}
        <div className="absolute inset-0 z-0">
          <video
            autoPlay
            muted
            loop
            playsInline
            className="absolute inset-0 w-full h-full object-cover"
            style={{ filter: 'brightness(0.3)' }}
          >
            <source src="/images/20260205-1149-45.mp4" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-gradient-to-r from-background/80 via-background/50 to-transparent" />
        </div>
        
        <div className="relative z-10 max-w-7xl mx-auto px-6 py-24 md:py-32 w-full">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="max-w-xl">
              <div className="inline-block px-4 py-2 bg-primary/10 border border-primary/20 rounded-full text-primary text-sm font-medium mb-6">
                {t('pages.about.title')}
              </div>
              <h1 className="text-5xl md:text-6xl font-bold mb-6 text-balance leading-tight">
                {t('pages.about.tagline')}
              </h1>
              <p className="text-xl text-muted-foreground leading-relaxed text-pretty">
                {t('pages.about.description')}
              </p>
            </div>
            
            {/* 3D Globe on right side */}
            <div className="relative hidden md:block">
              {showGlobe && (
                <div className="w-full h-[500px]">
                  <Globe3D className="w-full h-full" />
                </div>
              )}
              
              {/* Floating Stats */}
              <div className="absolute top-10 left-0 glass rounded-xl px-4 py-3 border border-border animate-float">
                <p className="text-sm text-muted-foreground">{t('pages.about.engineers')}</p>
                <p className="text-2xl font-bold gradient-text">3,500+</p>
              </div>
              
              <div className="absolute bottom-20 right-0 glass rounded-xl px-4 py-3 border border-border animate-float" style={{ animationDelay: '1s' }}>
                <p className="text-sm text-muted-foreground">{t('pages.about.countries')}</p>
                <p className="text-2xl font-bold gradient-text">92+</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="border-b border-border bg-muted/30">
        <div className="max-w-7xl mx-auto px-6 py-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-4xl font-bold gradient-text mb-2">3.5K+</div>
              <div className="text-muted-foreground">{t('pages.about.engineers')}</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold gradient-text mb-2">35+</div>
              <div className="text-muted-foreground">{t('pages.about.forCompanies')}</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold gradient-text mb-2">95%</div>
              <div className="text-muted-foreground">{t('home.metricsThatMatter').split(' ')[2]}</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold gradient-text mb-2">48h</div>
              <div className="text-muted-foreground">{t('home.avgMatchTime')}</div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="max-w-7xl mx-auto px-6 py-24">
        <div className="grid md:grid-cols-2 gap-16 items-center">
          <div>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full text-primary text-sm font-medium mb-6">
              <Target className="w-4 h-4" />
              {t('pages.about.missionTitle')}
            </div>
            <h2 className="text-4xl font-bold text-foreground mb-6 text-balance">
              {t('pages.about.missionDesc')}
            </h2>
            <p className="text-lg text-muted-foreground leading-relaxed mb-6">
              {t('pages.about.description')}
            </p>
            <p className="text-lg text-muted-foreground leading-relaxed">
              {t('pages.whyDesknet.rigorousVetting')}
            </p>
          </div>
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-accent/20 rounded-2xl blur-3xl" />
            <div className="relative aspect-square rounded-2xl glass border border-border p-12 flex items-center justify-center">
              <div className="text-center">
                <div className="w-24 h-24 bg-primary rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg glow-teal">
                  <Users className="w-12 h-12 text-primary-foreground" />
                </div>
                <p className="text-lg font-semibold text-foreground">
                  Connecting the best minds in tech
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="bg-muted/30 py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-muted rounded-full text-muted-foreground text-sm font-medium mb-6">
              <Award className="w-4 h-4" />
              {t('pages.about.valuesTitle')}
            </div>
            <h2 className="text-4xl font-bold text-foreground mb-4">
              {t('pages.whyDesknet.whatDrivesUs')}
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              {t('pages.whyDesknet.ourCorePrinciples')}
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="glass rounded-2xl p-8 border border-border hover:border-primary/50 transition-all card-hover">
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-6">
                <Shield className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">{t('pages.whyDesknet.transparency')}</h3>
              <p className="text-muted-foreground leading-relaxed">
                {t('pages.whyDesknet.transparencyDesc')}
              </p>
            </div>

            <div className="glass rounded-2xl p-8 border border-border hover:border-primary/50 transition-all card-hover">
              <div className="w-12 h-12 bg-accent/10 rounded-xl flex items-center justify-center mb-6">
                <Award className="w-6 h-6 text-accent" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">{t('pages.whyDesknet.qualityFirst')}</h3>
              <p className="text-muted-foreground leading-relaxed">
                {t('pages.whyDesknet.qualityFirstDesc')}
              </p>
            </div>

            <div className="glass rounded-2xl p-8 border border-border hover:border-primary/50 transition-all card-hover">
              <div className="w-12 h-12 bg-chart-3/10 rounded-xl flex items-center justify-center mb-6">
                <TrendingUp className="w-6 h-6 text-chart-3" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">{t('pages.whyDesknet.fairCompensationValue')}</h3>
              <p className="text-muted-foreground leading-relaxed">
                {t('pages.whyDesknet.fairCompensationValueDesc')}
              </p>
            </div>

            <div className="glass rounded-2xl p-8 border border-border hover:border-primary/50 transition-all card-hover">
              <div className="w-12 h-12 bg-chart-4/10 rounded-xl flex items-center justify-center mb-6">
                <Zap className="w-6 h-6 text-chart-4" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">{t('pages.whyDesknet.speedEfficiency')}</h3>
              <p className="text-muted-foreground leading-relaxed">
                {t('pages.whyDesknet.speedEfficiencyDesc')}
              </p>
            </div>

            <div className="glass rounded-2xl p-8 border border-border hover:border-primary/50 transition-all card-hover">
              <div className="w-12 h-12 bg-chart-5/10 rounded-xl flex items-center justify-center mb-6">
                <Users className="w-6 h-6 text-chart-5" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">{t('pages.whyDesknet.communityDriven')}</h3>
              <p className="text-muted-foreground leading-relaxed">
                {t('pages.whyDesknet.communityDrivenDesc')}
              </p>
            </div>

            <div className="glass rounded-2xl p-8 border border-border hover:border-primary/50 transition-all card-hover">
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-6">
                <Target className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">{t('pages.whyDesknet.continuousInnovation')}</h3>
              <p className="text-muted-foreground leading-relaxed">
                {t('pages.whyDesknet.continuousInnovationDesc')}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="max-w-7xl mx-auto px-6 py-24">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-foreground mb-4">
            {t('pages.about.howItWorks')}
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            {t('pages.about.streamlinedProcess')}
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-16">
          {/* For Engineers */}
          <div className="glass rounded-2xl p-8 border border-border">
            <h3 className="text-2xl font-bold text-foreground mb-8 flex items-center gap-3">
              <span className="flex items-center justify-center w-10 h-10 bg-primary text-primary-foreground rounded-lg text-lg font-bold">
                1
              </span>
              {t('pages.about.forEngineers')}
            </h3>
            <div className="space-y-6">
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-primary/10 text-primary rounded-full flex items-center justify-center font-semibold text-sm">
                  1
                </div>
                <div>
                  <h4 className="font-semibold text-foreground mb-1">{t('pages.about.createProfile')}</h4>
                  <p className="text-muted-foreground">{t('pages.about.createProfileDesc')}</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-primary/10 text-primary rounded-full flex items-center justify-center font-semibold text-sm">
                  2
                </div>
                <div>
                  <h4 className="font-semibold text-foreground mb-1">{t('pages.about.getVerified')}</h4>
                  <p className="text-muted-foreground">{t('pages.about.getVerifiedDesc')}</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-primary/10 text-primary rounded-full flex items-center justify-center font-semibold text-sm">
                  3
                </div>
                <div>
                  <h4 className="font-semibold text-foreground mb-1">{t('pages.about.connectWithCompanies')}</h4>
                  <p className="text-muted-foreground">{t('pages.about.connectWithCompaniesDesc')}</p>
                </div>
              </div>
            </div>
          </div>

          {/* For Companies */}
          <div className="glass rounded-2xl p-8 border border-border">
            <h3 className="text-2xl font-bold text-foreground mb-8 flex items-center gap-3">
              <span className="flex items-center justify-center w-10 h-10 bg-accent text-accent-foreground rounded-lg text-lg font-bold">
                2
              </span>
              {t('pages.about.forCompanies')}
            </h3>
            <div className="space-y-6">
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-accent/10 text-accent rounded-full flex items-center justify-center font-semibold text-sm">
                  1
                </div>
                <div>
                  <h4 className="font-semibold text-foreground mb-1">{t('pages.about.postRequirements')}</h4>
                  <p className="text-muted-foreground">{t('pages.about.postRequirementsDesc')}</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-accent/10 text-accent rounded-full flex items-center justify-center font-semibold text-sm">
                  2
                </div>
                <div>
                  <h4 className="font-semibold text-foreground mb-1">{t('pages.about.reviewMatches')}</h4>
                  <p className="text-muted-foreground">{t('pages.about.reviewMatchesDesc')}</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-accent/10 text-accent rounded-full flex items-center justify-center font-semibold text-sm">
                  3
                </div>
                <div>
                  <h4 className="font-semibold text-foreground mb-1">{t('pages.about.startBuilding')}</h4>
                  <p className="text-muted-foreground">{t('pages.about.startBuildingDesc')}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-accent/5 to-primary/10" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-primary/20 rounded-full blur-[128px]" />
        
        <div className="relative max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-4xl font-bold text-foreground mb-6">
            {t('pages.about.joinNetwork')}
          </h2>
          <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
            {t('pages.about.joinNetworkDesc')}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register">
              <button className="px-8 py-4 bg-primary text-primary-foreground font-semibold rounded-xl hover:bg-primary/90 transition-all shadow-lg glow-teal hover:glow-teal-strong">
                {t('pages.about.getStartedBtn')}
              </button>
            </Link>
            <Link href="/why-desknet">
              <button className="px-8 py-4 border border-border text-foreground font-semibold rounded-xl hover:bg-muted hover:border-primary/50 transition-all">
                {t('pages.about.learnMore')}
              </button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
