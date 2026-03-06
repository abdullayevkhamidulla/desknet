'use client'

import React from "react"
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Eye, EyeOff } from 'lucide-react'
import { verifyLogin, setCurrentUser, initializeAuthStorage } from '@/lib/auth-utils'
import LanguageMenu from '@/components/language-menu'
import { useLanguage } from '@/lib/language-context'

export default function Login() {
  const [mounted, setMounted] = useState(false)
  const { language, t } = useLanguage()
  
  const [loginStep, setLoginStep] = useState<'role' | 'form'>('role')
  const [selectedRole, setSelectedRole] = useState<'engineer' | 'admin' | 'client' | null>(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [guestClickCount, setGuestClickCount] = useState(0)
  const [guestClickTimer, setGuestClickTimer] = useState<NodeJS.Timeout | null>(null)
  const router = useRouter()

  useEffect(() => {
    // Initialize localStorage on component mount
    initializeAuthStorage()
    setMounted(true)
  }, [])

  const handleRoleSelection = (role: 'engineer' | 'admin' | 'client') => {
    setSelectedRole(role)
    setLoginStep('form')
    setError('')
    setPassword('')
    setEmail('')
  }

  const handleBackToRole = () => {
    setLoginStep('role')
    setSelectedRole(null)
    setError('')
    setPassword('')
    setEmail('')
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    try {
      // Guest login - clicking sign in twice without credentials for client role
      if (!email && !password && selectedRole === 'client') {
        setGuestClickCount(prev => prev + 1)
        
        // Clear existing timer
        if (guestClickTimer) {
          clearTimeout(guestClickTimer)
        }
        
        if (guestClickCount === 0) {
          // First click - silently set timer to reset counter after 2 seconds
          const timer = setTimeout(() => {
            setGuestClickCount(0)
          }, 2000)
          setGuestClickTimer(timer)
          return
        } else if (guestClickCount === 1) {
          // Second click - grant guest access silently
          setLoading(true)
          localStorage.setItem('currentUser', JSON.stringify({
            id: 'guest-client',
            email: 'guest@client.local',
            firstName: 'Guest',
            lastName: 'User',
            role: 'client',
            isGuest: true,
          }))
          console.log('[v0] Guest login successful')
          setTimeout(() => {
            router.push('/client/dashboard')
          }, 500)
          return
        }
      }

      // Reset guest click counter if user starts entering credentials
      if (email || password) {
        setGuestClickCount(0)
        if (guestClickTimer) {
          clearTimeout(guestClickTimer)
        }
      }

      setLoading(true)

      // Admin login check
      if (selectedRole === 'admin') {
        if (!password) {
          throw new Error('Please enter admin password')
        }
        if (password !== 'desknet2026') {
          throw new Error('Invalid admin password')
        }
        // Set admin as logged in
        localStorage.setItem('currentUser', JSON.stringify({
          id: 'admin-1',
          email: 'admin@desknet.com',
          firstName: 'Admin',
          lastName: 'User',
          role: 'admin',
          country: '',
        }))
        console.log('[v0] Admin login successful')
        setSuccess('Admin login successful! Redirecting...')
        setTimeout(() => {
          router.push('/admin/dashboard')
        }, 1000)
        return
      }

      // Client login
      if (selectedRole === 'client') {
        if (!email || !password) {
          throw new Error('Please enter email and password')
        }

        const response = await fetch('/api/auth/login-client', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        })

        const result = await response.json()

        if (!response.ok) {
          throw new Error(result.error || 'Login failed')
        }

        localStorage.setItem('currentUser', JSON.stringify({
          id: result.client.id,
          email: result.client.email,
          firstName: result.client.contactFirstName,
          lastName: result.client.contactLastName,
          companyName: result.client.companyName,
          companySize: result.client.companySize,
          country: result.client.country,
          industry: result.client.industry,
          website: result.client.website,
          role: 'client',
        }))

        setSuccess('Login successful! Redirecting...')
        setTimeout(() => {
          router.push('/client/dashboard')
        }, 1000)
        return
      }

      // Engineer login - requires both email and password
      if (!email || !password) {
        throw new Error('Please enter email and password')
      }

      // Try database login first
      let loggedInUser = null
      try {
        const response = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        })
        
        const result = await response.json()
        
        if (result.success && result.user) {
          loggedInUser = result.user
          console.log('[v0] User found in database')
        }
      } catch (dbError) {
        console.log('[v0] Database login failed, trying localStorage:', dbError)
      }

      // Fall back to localStorage if database didn't have the user
      if (!loggedInUser) {
        const user = verifyLogin(email, password)
        loggedInUser = user
        console.log('[v0] User found in localStorage')
      }
      
      // Set current user as logged in
      setCurrentUser(loggedInUser)

      console.log('[v0] Login successful for:', email)
      setSuccess('Login successful! Redirecting...')
      setTimeout(() => {
        router.push(loggedInUser.profileSetupComplete ? '/profile' : '/profile-setup')
      }, 1000)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Login failed'
      console.log('[v0] Login error:', errorMessage)
      setError(errorMessage)
      setLoading(false)
    }
  }

  if (!mounted) {
    return null // Don't render until mounted to avoid hydration issues
  }

  return (
    <main className="flex flex-col items-center min-h-screen bg-background relative overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <img 
          src="/images/login-bg.jpg" 
          alt="" 
          className="w-full h-full object-cover"
          style={{ filter: 'brightness(0.3) blur(2px)' }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-background/80 via-background/60 to-background/80" />
      </div>
      
      {/* Background Effects */}
      <div className="absolute top-1/4 -left-32 w-96 h-96 bg-primary/20 rounded-full blur-[128px] z-0" />
      <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-accent/20 rounded-full blur-[128px] z-0" />
      
      {/* Navigation - Same style as public navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border bg-background/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center group">
            <img 
              src="/desknet-logo.png" 
              alt="DESK & NET" 
              className="w-auto object-contain cursor-pointer group-hover:opacity-80 transition-opacity duration-300 rounded-sm h-11" 
            />
          </Link>
          
          {/* Auth Buttons & Language */}
          <div className="flex items-center gap-4">
            {/* Language Switcher */}
            {mounted && <LanguageMenu />}
            
            <span className="text-sm text-muted-foreground">
              {t('auth.dontHaveAccount')}
            </span>
            <Link href="/register">
              <button className="px-5 py-2.5 bg-primary text-primary-foreground font-semibold rounded-lg hover:bg-primary/90 transition-all shadow-lg glow-teal hover:glow-teal-strong">
                {t('nav.signup')}
              </button>
            </Link>
          </div>
        </div>
      </nav>
      {/* Spacer for fixed navbar */}
      <div className="h-[73px]" />

      {/* Login Container */}
      <div className="relative z-10 w-full flex items-center justify-center mt-8 px-4">
        <div className="w-full max-w-md">
          <div className="glass rounded-3xl p-8 border border-border">
            <div>
              {/* Role Selection Step */}
              {loginStep === 'role' ? (
                <>
                  <p className="text-primary text-sm font-medium tracking-wider uppercase mb-2">{t('auth.welcomeBack')}</p>
                  <h1 className="text-3xl font-bold text-foreground mb-2">
                    {t('auth.signIn')}
                  </h1>
                  <p className="text-muted-foreground mb-8">
                    {t('auth.chooseTypeToLogin')}
                  </p>

                  <div className="space-y-4">
                    {/* Engineer Button */}
                    <button
                      onClick={() => handleRoleSelection('engineer')}
                      className="w-full p-6 border border-border rounded-xl hover:border-primary hover:bg-primary/5 transition-all duration-300 text-left group"
                    >
                      <h3 className="font-bold text-foreground mb-2 group-hover:text-primary transition-colors">{t('auth.engineerRole')}</h3>
                      <p className="text-muted-foreground text-sm">{t('auth.signInToFind')}</p>
                    </button>

                    {/* Client Button */}
                    <button
                      onClick={() => handleRoleSelection('client')}
                      className="w-full p-6 border border-border rounded-xl hover:border-primary hover:bg-primary/5 transition-all duration-300 text-left group"
                    >
                      <h3 className="font-bold text-foreground mb-2 group-hover:text-primary transition-colors">{t('auth.clientRole')}</h3>
                      <p className="text-muted-foreground text-sm">{t('auth.postJobsAndManage')}</p>
                    </button>

                    {/* Admin Button */}
                    <button
                      onClick={() => handleRoleSelection('admin')}
                      className="w-full p-6 border border-border rounded-xl hover:border-accent hover:bg-accent/5 transition-all duration-300 text-left group"
                    >
                      <h3 className="font-bold text-foreground mb-2 group-hover:text-accent transition-colors">Admin</h3>
                      <p className="text-muted-foreground text-sm">{t('auth.managePlatform')}</p>
                    </button>
                  </div>

                  <p className="text-center text-muted-foreground mt-6">
                    {t('auth.dontHaveAccount')}{' '}
                    <Link href="/register" className="text-primary font-semibold hover:underline">
                      {t('nav.signup')}
                    </Link>
                  </p>
                </>
              ) : (
                <>
                  <p className="text-primary text-sm font-medium tracking-wider uppercase mb-2">
                    {selectedRole === 'admin' ? 'ADMIN PORTAL' : selectedRole === 'client' ? 'CLIENT PORTAL' : 'ENGINEER PORTAL'}
                  </p>
                  
                  <p className="text-muted-foreground mb-8">
                    {t('auth.enterCredentials')}
                  </p>

                  {error && (
                    <div className="mb-4 p-3 bg-destructive/10 border border-destructive/20 text-destructive rounded-lg text-sm">
                      {error}
                    </div>
                  )}

                  {success && (
                    <div className="mb-4 p-3 bg-accent/10 border border-accent/20 text-accent rounded-lg text-sm">
                      {success}
                    </div>
                  )}

                  <form onSubmit={handleLogin} className="space-y-4">
                    {(selectedRole === 'engineer' || selectedRole === 'client') && (
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">
                          {selectedRole === 'client' ? t('auth.companyEmail') : t('auth.emailAddress')}
                        </label>
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full px-4 py-3 bg-muted border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary text-foreground placeholder:text-muted-foreground transition-all"
                          placeholder={selectedRole === 'client' ? 'contact@company.com' : 'your@email.com'}
                        />
                      </div>
                    )}

                    {/* Password */}
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">
                        {selectedRole === 'admin' ? t('auth.adminPassword') : t('auth.password')}
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="w-full px-4 py-3 bg-muted border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary text-foreground placeholder:text-muted-foreground pr-12 transition-all"
                          placeholder="••••••••"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                        >
                          {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                        </button>
                      </div>
                    </div>

                    {/* Submit Button */}
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full mt-6 px-6 py-3.5 bg-primary text-primary-foreground rounded-xl font-semibold hover:bg-primary/90 transition-all shadow-lg glow-teal hover:glow-teal-strong disabled:opacity-50"
                    >
                      {loading ? 'Signing in...' : t('auth.signInBtn')}
                    </button>
                  </form>

                  <button
                    onClick={handleBackToRole}
                    className="w-full mt-4 px-6 py-3 bg-muted text-muted-foreground rounded-xl font-semibold hover:bg-secondary hover:text-foreground transition-all"
                  >
                    {t('auth.backToRoleSelection')}
                  </button>

                  {(selectedRole === 'engineer' || selectedRole === 'client') && (
                    <p className="text-center text-muted-foreground mt-6">
                      {t('auth.dontHaveAccountRegister')}{' '}
                      <Link href={selectedRole === 'client' ? '/register-client' : '/register'} className="text-primary font-semibold hover:underline">
                        {t('auth.register')}
                      </Link>
                    </p>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
