'use client'

import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Code2, Briefcase, Settings, ArrowRight, Sparkles, Shield, Globe, Users, CheckCircle } from 'lucide-react'

export default function OnboardingPage() {
  const searchParams = useSearchParams()
  const role = searchParams?.get('role')

  const roles = [
    {
      id: 'engineer',
      title: 'I\'m an Engineer',
      description: 'Find amazing projects and connect with innovative companies looking for top talent.',
      icon: Code2,
      gradient: 'from-primary to-accent',
      bgGlow: 'bg-primary/20',
      features: ['Access 1000+ job opportunities', 'Set your own rates', 'Work with global clients']
    },
    {
      id: 'recruiter',
      title: 'I\'m Hiring',
      description: 'Post projects, find skilled engineers, and build your dream team with vetted professionals.',
      icon: Briefcase,
      gradient: 'from-accent to-primary',
      bgGlow: 'bg-accent/20',
      features: ['Access 3.5K+ verified engineers', 'AI-powered matching', 'Flexible hiring options']
    },
    {
      id: 'admin',
      title: 'I\'m an Admin',
      description: 'Manage the platform, oversee operations, and ensure quality across all transactions.',
      icon: Settings,
      gradient: 'from-purple-500 to-pink-500',
      bgGlow: 'bg-purple-500/20',
      features: ['Full platform access', 'User management', 'Analytics dashboard']
    }
  ]

  const stats = [
    { value: '3.5K+', label: 'Verified Engineers', icon: Users },
    { value: '35+', label: 'Companies', icon: Globe },
    { value: '98%', label: 'Success Rate', icon: CheckCircle },
  ]

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-accent/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-radial from-primary/5 to-transparent rounded-full" />
      </div>

      {/* Navigation */}
      <nav className="border-b border-border bg-card/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="flex items-center gap-3">
              <img 
                src="/desknet-logo.png" 
                alt="DeskNet Logo" 
                className="h-7 w-auto rounded-sm"
              />
            </Link>
            <Link href="/login">
              <Button variant="ghost" className="text-muted-foreground hover:text-foreground">
                Already have an account? <span className="text-primary ml-1">Sign in</span>
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 relative z-10">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
            <Sparkles className="h-4 w-4" />
            Join 3,500+ professionals
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6 text-balance">
            Welcome to{' '}
            <span className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
              DeskNet
            </span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto text-balance">
            Choose your role to get started connecting with opportunities and talent worldwide
          </p>
        </div>

        {/* Role Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-16">
          {roles.map((roleOption, index) => {
            const IconComponent = roleOption.icon
            return (
              <Link key={roleOption.id} href={`/register?role=${roleOption.id}`}>
                <Card 
                  className="h-full overflow-hidden hover:shadow-2xl hover:shadow-primary/10 transition-all duration-500 group cursor-pointer border-2 border-border hover:border-primary/50 bg-card relative"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  {/* Gradient Header */}
                  <div className={`h-2 bg-gradient-to-r ${roleOption.gradient}`} />
                  
                  {/* Glow Effect */}
                  <div className={`absolute top-0 right-0 w-32 h-32 ${roleOption.bgGlow} blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />

                  {/* Content */}
                  <div className="p-8 relative">
                    <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${roleOption.gradient} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg`}>
                      <IconComponent className="h-7 w-7 text-white" />
                    </div>

                    <h3 className="text-2xl font-bold text-foreground mb-3">{roleOption.title}</h3>
                    
                    <p className="text-muted-foreground mb-6 leading-relaxed">
                      {roleOption.description}
                    </p>

                    {/* Features List */}
                    <ul className="space-y-3 mb-8">
                      {roleOption.features.map((feature, i) => (
                        <li key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
                          <CheckCircle className="h-4 w-4 text-accent flex-shrink-0" />
                          {feature}
                        </li>
                      ))}
                    </ul>

                    {/* CTA Button */}
                    <div className="flex items-center justify-between pt-4 border-t border-border">
                      <span className="text-sm font-semibold text-muted-foreground group-hover:text-foreground transition-colors">Get Started</span>
                      <div className="w-10 h-10 rounded-xl bg-secondary group-hover:bg-primary group-hover:text-primary-foreground transition-all flex items-center justify-center">
                        <ArrowRight className="h-5 w-5 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                    </div>
                  </div>
                </Card>
              </Link>
            )
          })}
        </div>

        {/* Stats Section */}
        <div className="bg-card border border-border rounded-2xl p-8 md:p-12">
          <div className="grid md:grid-cols-3 gap-8">
            {stats.map((stat, index) => (
              <div 
                key={stat.label} 
                className="text-center"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary/10 mb-4">
                  <stat.icon className="h-6 w-6 text-primary" />
                </div>
                <div className="text-4xl font-bold text-foreground mb-2">{stat.value}</div>
                <p className="text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Trust Badges */}
        <div className="mt-12 flex flex-wrap items-center justify-center gap-6 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-accent" />
            <span>SOC 2 Certified</span>
          </div>
          <div className="w-px h-4 bg-border" />
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-accent" />
            <span>GDPR Compliant</span>
          </div>
          <div className="w-px h-4 bg-border" />
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-accent" />
            <span>256-bit Encryption</span>
          </div>
        </div>
      </div>
    </div>
  )
}
