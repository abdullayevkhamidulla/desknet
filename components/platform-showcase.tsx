'use client'

import { useRef } from "react"

import { useState, useEffect } from 'react'
import { FiArrowRight, FiCheckCircle, FiUsers, FiZap, FiGlobe, FiMessageSquare } from 'react-icons/fi'
import Link from 'next/link'

const features = [
  {
    id: 'matching',
    title: 'AI-Powered Matching',
    description: 'Our proprietary algorithm analyzes 50+ data points to find your perfect candidate match in under 48 hours.',
    icon: FiZap,
    color: 'from-primary to-accent',
    points: ['Smart skill matching', 'Cultural fit analysis', 'Availability prediction', 'Budget optimization']
  },
  {
    id: 'network',
    title: 'Global Talent Network',
    description: 'Access verified IT professionals across 92 countries with real-time availability and detailed skill profiles.',
    icon: FiGlobe,
    color: 'from-accent to-primary',
    points: ['92+ countries covered', '24/7 timezone support', 'Multi-language teams', 'Remote-first culture']
  },
  {
    id: 'collaboration',
    title: 'Seamless Collaboration',
    description: 'Built-in tools for interviewing, onboarding, and managing your distributed engineering teams.',
    icon: FiMessageSquare,
    color: 'from-primary via-accent to-primary',
    points: ['Video interviews', 'Contract management', 'Time tracking', 'Performance reviews']
  },
]

export default function PlatformShowcase() {
  const [activeFeature, setActiveFeature] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  
  useEffect(() => {
    const interval = setInterval(() => {
      if (!isPlaying) {
        setActiveFeature((prev) => (prev + 1) % features.length)
      }
    }, 5000)
    return () => clearInterval(interval)
  }, [isPlaying])
  
  const handlePlayVideo = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause()
      } else {
        videoRef.current.play()
      }
      setIsPlaying(!isPlaying)
    }
  }
  
  const currentFeature = features[activeFeature]
  const Icon = currentFeature.icon
  
  return (
    <section className="py-24 relative overflow-hidden bg-muted/5">
      {/* Background Grid Pattern */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute inset-0" style={{
          backgroundImage: `linear-gradient(rgba(45, 212, 191, 0.03) 1px, transparent 1px),
                           linear-gradient(90deg, rgba(45, 212, 191, 0.03) 1px, transparent 1px)`,
          backgroundSize: '50px 50px'
        }} />
      </div>
      
      <div className="relative z-10 max-w-7xl mx-auto px-6">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
            <Users className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-primary">Platform Features</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
            Everything you need to <span className="gradient-text">scale your team</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            A comprehensive platform designed for modern engineering leaders
          </p>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left - 3D Network Visualization / Video Preview */}
          <div className="relative group">
            <div className="relative rounded-2xl overflow-hidden border border-border shadow-2xl shadow-primary/10 bg-card">
              {/* Feature-specific visuals */}
              <div className="aspect-video relative bg-gradient-to-br from-card via-muted/50 to-card flex items-center justify-center">
                {/* World Map for Global Network */}
                <div className="absolute inset-0 opacity-20">
                  <svg viewBox="0 0 1000 500" className="w-full h-full" fill="none">
                    <ellipse cx="500" cy="250" rx="400" ry="200" stroke="currentColor" className="text-primary/30" strokeWidth="1" strokeDasharray="4 4" />
                    <ellipse cx="500" cy="250" rx="300" ry="150" stroke="currentColor" className="text-primary/20" strokeWidth="1" strokeDasharray="4 4" />
                    <ellipse cx="500" cy="250" rx="200" ry="100" stroke="currentColor" className="text-primary/10" strokeWidth="1" strokeDasharray="4 4" />
                  </svg>
                </div>
                
                {/* Location dots representing global talent */}
                <div className="relative w-full h-full">
                  <div className="absolute top-[30%] left-[20%] w-3 h-3 bg-primary rounded-full animate-pulse" />
                  <div className="absolute top-[40%] left-[45%] w-4 h-4 bg-accent rounded-full animate-pulse" style={{ animationDelay: '0.5s' }} />
                  <div className="absolute top-[35%] left-[70%] w-3 h-3 bg-primary rounded-full animate-pulse" style={{ animationDelay: '1s' }} />
                  <div className="absolute top-[55%] left-[30%] w-2 h-2 bg-primary/70 rounded-full animate-pulse" style={{ animationDelay: '1.5s' }} />
                  <div className="absolute top-[50%] left-[60%] w-3 h-3 bg-accent rounded-full animate-pulse" style={{ animationDelay: '0.3s' }} />
                  <div className="absolute top-[25%] left-[55%] w-2 h-2 bg-primary/70 rounded-full animate-pulse" style={{ animationDelay: '0.8s' }} />
                  <div className="absolute top-[60%] left-[75%] w-3 h-3 bg-primary rounded-full animate-pulse" style={{ animationDelay: '1.2s' }} />
                </div>
                
                {/* Center Icon */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-24 h-24 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center">
                    <Icon className="w-12 h-12 text-primary" />
                  </div>
                </div>
              </div>
              
              {/* Feature Pills */}
              <div className="absolute bottom-6 left-6 right-6 flex gap-2 flex-wrap">
                {features.map((feature, index) => (
                  <button
                    key={feature.id}
                    onClick={() => setActiveFeature(index)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                      index === activeFeature
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-background/80 backdrop-blur-sm text-foreground hover:bg-background'
                    }`}
                  >
                    {feature.title}
                  </button>
                ))}
              </div>
            </div>
            
            {/* Floating Badge */}
            <div className="absolute -top-4 -right-4 glass rounded-xl px-4 py-2 border border-primary/20">
              <p className="text-sm text-muted-foreground">Trusted by</p>
              <p className="text-lg font-bold gradient-text">35+ Companies</p>
            </div>
          </div>
          
          {/* Right - Feature Details */}
          <div className="space-y-8">
            {/* Feature Header */}
            <div className="flex items-start gap-4">
              <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${currentFeature.color} p-[1px]`}>
                <div className="w-full h-full rounded-2xl bg-card flex items-center justify-center">
                  <Icon className="w-8 h-8 text-primary" />
                </div>
              </div>
              <div>
                <h3 className="text-2xl font-bold text-foreground mb-2">{currentFeature.title}</h3>
                <p className="text-muted-foreground">{currentFeature.description}</p>
              </div>
            </div>
            
            {/* Feature Points */}
            <div className="grid grid-cols-2 gap-4">
              {currentFeature.points.map((point, index) => (
                <div 
                  key={point}
                  className="flex items-center gap-3 p-4 rounded-xl bg-card border border-border hover:border-primary/30 transition-colors"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <CheckCircle className="w-5 h-5 text-accent flex-shrink-0" />
                  <span className="text-foreground">{point}</span>
                </div>
              ))}
            </div>
            
            {/* Progress Indicators */}
            <div className="flex gap-2">
              {features.map((_, index) => (
                <div key={index} className="flex-1 h-1 rounded-full bg-muted overflow-hidden">
                  <div 
                    className={`h-full bg-primary transition-all duration-300 ${
                      index === activeFeature ? 'w-full' : index < activeFeature ? 'w-full' : 'w-0'
                    }`}
                  />
                </div>
              ))}
            </div>
            
            {/* CTA */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Link href="/register">
                <button className="group px-8 py-4 bg-primary text-primary-foreground font-semibold rounded-xl hover:bg-primary/90 transition-all flex items-center gap-2 justify-center">
                  Get Started Free
                  <FiArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </button>
              </Link>
              <Link href="/demo">
                <button className="px-8 py-4 border border-border text-foreground font-semibold rounded-xl hover:bg-muted transition-all">
                  Request Demo
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
