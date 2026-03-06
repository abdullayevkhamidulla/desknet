'use client'

import React from 'react'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation' // Import useRouter hook
import { Eye, EyeOff } from 'lucide-react'
import { registerUser, setCurrentUser, initializeAuthStorage } from '@/lib/auth-utils'
import LanguageMenu from '@/components/language-menu'
import { useLanguage } from '@/lib/language-context'

export default function Register() {
  const router = useRouter()
  const [mounted, setMounted] = useState(false)
  const { language, t } = useLanguage()
  
  // Ensure component is mounted before rendering to avoid hydration mismatch
  useEffect(() => {
    setMounted(true)
  }, [])
  
  const [step, setStep] = useState<'role' | 'form'>('role')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
  })

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const validatePassword = (password: string): string => {
    if (password.length < 1) {
      return 'Password is required'
    }
    return ''
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (!formData.firstName || !formData.lastName || !formData.email || !formData.password) {
        throw new Error('Please fill in all fields')
      }

      const passwordError = validatePassword(formData.password)
      if (passwordError) {
        throw new Error(passwordError)
      }

      // Register user in localStorage first (for immediate use)
      const newUser = registerUser({
        email: formData.email,
        password: formData.password,
        firstName: formData.firstName,
        lastName: formData.lastName,
      })

      // Also register in database for persistence across sessions
      try {
        const response = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: formData.email,
            password: formData.password,
            firstName: formData.firstName,
            lastName: formData.lastName,
            role: 'engineer',
          }),
        })
        
        const result = await response.json()
        if (result.dbStored) {
          console.log('[v0] User also saved to database')
        } else if (result.useLocalStorage) {
          console.log('[v0] Using localStorage-only mode (database unavailable)')
        }
      } catch (dbError) {
        // Database save failed, but localStorage succeeded - continue anyway
        console.log('[v0] Database save failed, using localStorage only:', dbError)
      }

      console.log('[v0] User registered successfully:', formData.email)
      setCurrentUser(newUser)

      // Redirect directly to profile setup for new engineers
      router.push('/profile-setup')
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex flex-col items-center min-h-screen bg-background relative overflow-hidden">
      {/* Background Image */}
      <div
        className="absolute inset-0 bg-cover bg-center z-0 opacity-20"
        style={{
          backgroundImage: 'url(/images/login-bg.jpg)',
        }}
      />
      
      {/* Background Effects */}
      <div className="absolute top-1/4 -left-32 w-96 h-96 bg-primary/20 rounded-full blur-[128px] z-0" />
      <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-accent/20 rounded-full blur-[128px] z-0" />
      
      {/* Navigation */}
      <nav className="relative z-10 w-full border-b border-border px-6 py-4 bg-background/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="group">
            <div className="relative">
              <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full group-hover:bg-primary/30 transition-all" />
              <img src="/desk-net-logo.png" alt="DESK & NET" className="relative h-8 w-auto cursor-pointer rounded-sm" />
            </div>
          </Link>
          <div className="flex items-center gap-4">
            {/* Language Switcher */}
            {mounted && <LanguageMenu />}
            
            <Link href="/login" className="text-sm text-muted-foreground hover:text-primary transition-colors">
              {mounted ? t('auth.alreadyHaveAccount') : 'Already have an account?'}
            </Link>
          </div>
        </div>
      </nav>

      {/* Registration Container */}
      {!mounted ? null : (
      <div className="relative z-10 w-full flex items-center justify-center flex-1 px-4 py-12">
        {/* Role Selection Step */}
        {step === 'role' && (
          <>
            <div className="w-full max-w-2xl">
              <p className="text-primary text-sm font-medium tracking-wider uppercase mb-2">{t('auth.joinDesknet')}</p>
              <h1 className="text-3xl font-bold text-foreground mb-2">{t('auth.createAnAccount')}</h1>
              <p className="text-muted-foreground mb-8">{t('auth.chooseAccountType')}</p>

              <div className="space-y-4">
                <button
                  onClick={() => setStep('form')}
                  className="w-full p-6 border border-border rounded-xl hover:border-primary hover:bg-primary/5 transition-all duration-300 text-left group"
                >
                  <h3 className="font-bold text-foreground mb-2 group-hover:text-primary transition-colors">{t('auth.engineerRole')}</h3>
                  <p className="text-muted-foreground text-sm">{t('auth.engineerDescription')}</p>
                </button>

                <Link href="/register-client" className="block">
                  <div className="w-full p-6 border border-border rounded-xl hover:border-primary hover:bg-primary/5 transition-all duration-300 text-left group">
                    <h3 className="font-bold text-foreground mb-2 group-hover:text-primary transition-colors">{t('auth.clientRole')}</h3>
                    <p className="text-muted-foreground text-sm">{t('auth.clientDescription')}</p>
                  </div>
                </Link>
              </div>

              <p className="text-center text-muted-foreground mt-6 text-sm">
                {t('auth.alreadyHaveAccount')}{' '}
                <Link href="/login" className="text-primary font-semibold hover:underline">
                  {t('auth.signIn')}
                </Link>
              </p>
            </div>
          </>
        )}

        {/* Engineer Registration Form */}
        {step === 'form' && (
          <div className="w-full max-w-md">
            <div className="glass rounded-2xl border border-border p-8">
              <div className="flex gap-4 mb-6">
                <button
                  type="button"
                  onClick={() => setStep('role')}
                  className="text-muted-foreground hover:text-foreground flex items-center gap-1 text-sm font-medium transition-colors"
                >
                  ← Back
                </button>
              </div>

              <p className="text-primary text-sm font-medium tracking-wider uppercase mb-2">{t('auth.engineerSignUpLabel')}</p>
              <h1 className="text-3xl font-bold text-foreground mb-2">
                {t('auth.createYourAccount')}
              </h1>
              <p className="text-muted-foreground mb-8">{t('auth.startYourJourney')}</p>

              {error && (
                <div className="mb-4 p-3 rounded-lg text-sm bg-destructive/10 text-destructive border border-destructive/20">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Name Row */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">{t('auth.firstName')}</label>
                    <input
                      type="text"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 bg-muted border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary text-foreground placeholder:text-muted-foreground transition-all"
                      placeholder="John"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">{t('auth.lastName')}</label>
                    <input
                      type="text"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 bg-muted border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary text-foreground placeholder:text-muted-foreground transition-all"
                      placeholder="Doe"
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">{t('auth.emailAddress')}</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 bg-muted border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary text-foreground placeholder:text-muted-foreground transition-all"
                    placeholder="john@example.com"
                  />
                </div>

                {/* Password with eye icon */}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">{t('auth.password')}</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 bg-muted border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary text-foreground placeholder:text-muted-foreground pr-12 transition-all"
                      placeholder={t('auth.enterPassword')}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {showPassword ? <Eye size={20} /> : <EyeOff size={20} />}
                    </button>
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-6 px-6 py-3.5 bg-primary text-primary-foreground rounded-xl font-semibold hover:bg-primary/90 transition-all shadow-lg glow-teal hover:glow-teal-strong disabled:opacity-50"
                >
                  {loading ? 'Creating account...' : t('auth.createMyAccount')}
                </button>
              </form>

              <p className="text-center text-muted-foreground mt-6 text-sm">
                {t('auth.alreadyHaveAccount')}{' '}
                <Link href="/login" className="text-primary font-semibold hover:underline">
                  {t('nav.login')}
                </Link>
              </p>
            </div>
          </div>
        )}
      </div>
      )}
    </main>
  )
}
