'use client'

import React from "react"
import { useEffect, useRef, useState } from 'react'
import { TrendingUp, Users, Globe, Zap, Shield, Award } from 'lucide-react'
import { useLanguage } from '@/lib/language-context'


interface StatItem {
  value: number
  suffix: string
  label: string
  icon: React.ElementType
  description: string
}

// Moved stats creation to component to use translations

function useCountUp(end: number, duration: number = 2000) {
  const [count, setCount] = useState(0)
  const [hasStarted, setHasStarted] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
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
  }, [hasStarted])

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

function StatCard({ stat, index }: { stat: StatItem; index: number }) {
  const { count, ref } = useCountUp(stat.value)
  const Icon = stat.icon
  
  return (
    <div 
      ref={ref}
      className="group relative p-8 rounded-2xl bg-card border border-border hover:border-primary/50 card-3d card-shine transition-all duration-500 overflow-hidden"
      style={{ animationDelay: `${index * 100}ms` }}
    >
      {/* Background Gradient on Hover */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      
      {/* Glow Effect */}
      <div className="absolute -top-20 -right-20 w-40 h-40 bg-primary/20 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-all duration-700 group-hover:scale-150" />
      <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-accent/10 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-all duration-700 delay-100" />
      
      <div className="relative z-10">
        {/* Icon */}
        <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary/20 group-hover:scale-110 group-hover:shadow-lg group-hover:shadow-primary/20 transition-all duration-300">
          <Icon className="w-7 h-7 text-primary group-hover:scale-110 transition-transform duration-300" />
        </div>
        
        {/* Value */}
        <div className="flex items-baseline gap-1 mb-2">
          <span className="text-5xl font-bold gradient-text tabular-nums group-hover:scale-105 transition-transform duration-300 origin-left">
            {count.toLocaleString()}
          </span>
          <span className="text-3xl font-bold text-primary group-hover:text-accent transition-colors duration-300">{stat.suffix}</span>
        </div>
        
        {/* Label */}
        <h3 className="text-xl font-semibold text-foreground mb-2 group-hover:text-primary transition-colors duration-300">{stat.label}</h3>
        <p className="text-muted-foreground group-hover:text-foreground/80 transition-colors duration-300">{stat.description}</p>
      </div>
      
      {/* Bottom border glow on hover */}
      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-primary to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
    </div>
  )
}

export default function AnimatedStatsSection() {
  const { t } = useLanguage()
  
  const stats: StatItem[] = [
    { value: 3500, suffix: '+', label: t('home.verifiedEngineers'), icon: Users, description: t('home.preVettedEngineers') },
    { value: 35, suffix: '+', label: t('home.partnerCompanies'), icon: Globe, description: t('home.trustedPartnerCompanies') },
    { value: 48, suffix: 'hrs', label: t('home.avgMatchTime'), icon: Zap, description: t('home.aiPoweredInstantMatching') },
    { value: 98, suffix: '%', label: t('home.customerSatisfaction'), icon: Award, description: t('home.clientHappinessScore') },
  ]

  return (
    <section className="py-24 relative overflow-hidden">
      
      {/* Background Elements */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />
      </div>
      
      <div className="relative z-10 max-w-7xl mx-auto px-6">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
            <TrendingUp className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-primary">{t('home.byTheNumbers')}</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
            {t('home.powering')} <span className="gradient-text">{t('home.enterpriseScale')}</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            {t('home.joinWorldsFastest')}
          </p>
        </div>
        
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <StatCard key={stat.label} stat={stat} index={index} />
          ))}
        </div>
        
        {/* Trust Badges */}
        
      </div>
    </section>
  )
}
