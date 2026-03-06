'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Eye, EyeOff, Building2, Users, Globe, Briefcase } from 'lucide-react'
import { useLanguage } from '@/lib/language-context'
import LanguageMenu from '@/components/language-menu'

const COMPANY_SIZES = [
  '1-10',
  '11-50',
  '51-200',
  '201-500',
  '501-1000',
  '1000+',
]

const INDUSTRIES = [
  'Technology',
  'Finance & Banking',
  'Healthcare',
  'Manufacturing',
  'Retail & E-commerce',
  'Telecommunications',
  'Energy & Utilities',
  'Government',
  'Education',
  'Consulting',
  'Media & Entertainment',
  'Real Estate',
  'Transportation & Logistics',
  'Other',
]

const COUNTRIES = [
  'Afghanistan', 'Albania', 'Algeria', 'Andorra', 'Angola', 'Argentina', 'Armenia', 'Australia', 'Austria',
  'Azerbaijan', 'Bahamas', 'Bahrain', 'Bangladesh', 'Barbados', 'Belarus', 'Belgium', 'Belize', 'Benin',
  'Bhutan', 'Bolivia', 'Bosnia and Herzegovina', 'Botswana', 'Brazil', 'Brunei', 'Bulgaria', 'Burkina Faso',
  'Burundi', 'Cambodia', 'Cameroon', 'Canada', 'Cape Verde', 'Central African Republic', 'Chad', 'Chile',
  'China', 'Colombia', 'Comoros', 'Congo', 'Costa Rica', 'Croatia', 'Cuba', 'Cyprus', 'Czech Republic',
  'Denmark', 'Djibouti', 'Dominica', 'Dominican Republic', 'East Timor', 'Ecuador', 'Egypt', 'El Salvador',
  'Equatorial Guinea', 'Eritrea', 'Estonia', 'Ethiopia', 'Fiji', 'Finland', 'France', 'Gabon', 'Gambia',
  'Georgia', 'Germany', 'Ghana', 'Greece', 'Grenada', 'Guatemala', 'Guinea', 'Guinea-Bissau', 'Guyana',
  'Haiti', 'Honduras', 'Hong Kong', 'Hungary', 'Iceland', 'India', 'Indonesia', 'Iran', 'Iraq', 'Ireland',
  'Israel', 'Italy', 'Ivory Coast', 'Jamaica', 'Japan', 'Jordan', 'Kazakhstan', 'Kenya', 'Kiribati',
  'Kuwait', 'Kyrgyzstan', 'Laos', 'Latvia', 'Lebanon', 'Lesotho', 'Liberia', 'Libya', 'Liechtenstein',
  'Lithuania', 'Luxembourg', 'Madagascar', 'Malawi', 'Malaysia', 'Maldives', 'Mali', 'Malta',
  'Mauritania', 'Mauritius', 'Mexico', 'Moldova', 'Monaco', 'Mongolia',
  'Montenegro', 'Morocco', 'Mozambique', 'Myanmar', 'Namibia', 'Nepal', 'Netherlands', 'New Zealand',
  'Nicaragua', 'Niger', 'Nigeria', 'North Macedonia', 'Norway', 'Oman', 'Pakistan',
  'Panama', 'Papua New Guinea', 'Paraguay', 'Peru', 'Philippines', 'Poland', 'Portugal',
  'Qatar', 'Romania', 'Russia', 'Rwanda', 'Saudi Arabia', 'Senegal', 'Serbia', 'Seychelles',
  'Sierra Leone', 'Singapore', 'Slovakia', 'Slovenia', 'Somalia', 'South Africa',
  'South Korea', 'South Sudan', 'Spain', 'Sri Lanka', 'Sudan', 'Suriname', 'Sweden', 'Switzerland', 'Syria',
  'Taiwan', 'Tajikistan', 'Tanzania', 'Thailand', 'Togo', 'Tonga', 'Trinidad and Tobago', 'Tunisia',
  'Turkey', 'Turkmenistan', 'Uganda', 'Ukraine', 'United Arab Emirates', 'United Kingdom',
  'United States', 'Uruguay', 'Uzbekistan', 'Venezuela', 'Vietnam', 'Yemen',
  'Zambia', 'Zimbabwe'
]

export default function RegisterClient() {
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [countrySearch, setCountrySearch] = useState('')
  const [showCountryDropdown, setShowCountryDropdown] = useState(false)
  const router = useRouter()
  const { t } = useLanguage()

  const [formData, setFormData] = useState({
    companyName: '',
    contactFirstName: '',
    contactLastName: '',
    companyEmail: '',
    password: '',
    confirmPassword: '',
    companySize: '',
    country: '',
    industry: '',
    website: '',
  })

  const filteredCountries = COUNTRIES.filter((c) =>
    c.toLowerCase().includes(countrySearch.toLowerCase())
  )

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleCountrySelect = (country: string) => {
    setFormData((prev) => ({ ...prev, country }))
    setShowCountryDropdown(false)
    setCountrySearch('')
  }

  const handleNextStep = () => {
    setError('')
    if (step === 1) {
      if (!formData.companyName || !formData.contactFirstName || !formData.contactLastName) {
        setError('Please fill in all required fields')
        return
      }
      setStep(2)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (!formData.companyEmail || !formData.password || !formData.companySize) {
        throw new Error('Please fill in all required fields')
      }

      if (formData.password !== formData.confirmPassword) {
        throw new Error('Passwords do not match')
      }

      if (formData.password.length < 6) {
        throw new Error('Password must be at least 6 characters')
      }

      const response = await fetch('/api/auth/register-client', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Registration failed')
      }

      // Store client session
      localStorage.setItem(
        'currentUser',
        JSON.stringify({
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
        })
      )

      router.push('/client/dashboard')
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex flex-col items-center min-h-screen bg-background relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 z-0">
        <img
          src="/images/login-bg.jpg"
          alt=""
          className="w-full h-full object-cover"
          style={{ filter: 'brightness(0.3) blur(2px)' }}
        />
        <div className="absolute inset-0 bg-gradient-to-br from-background/80 via-background/60 to-background/80" />
      </div>
      <div className="absolute top-1/4 -left-32 w-96 h-96 bg-primary/20 rounded-full blur-[128px] z-0" />
      <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-accent/20 rounded-full blur-[128px] z-0" />

      {/* Navigation */}
      <nav className="relative z-10 w-full border-b border-border px-6 py-4 bg-background/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="group">
            <div className="relative">
              <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full group-hover:bg-primary/30 transition-all" />
              <img
                src="/desk-net-logo.png"
                alt="DESK & NET"
                className="relative h-8 w-auto cursor-pointer rounded-sm"
              />
            </div>
          </Link>
          <div className="flex items-center gap-6">
            <LanguageMenu />
            <Link
              href="/login"
              className="text-sm text-muted-foreground hover:text-primary transition-colors"
            >
              {t('auth.alreadyHaveAccount')}
            </Link>
          </div>
        </div>
      </nav>

      {/* Form Container */}
      <div className="relative z-10 w-full flex items-center justify-center flex-1 px-4 py-12">
        <div className="w-full max-w-lg">
          <div className="glass rounded-2xl border border-border p-8">
            <Link href="/login">
              <button
                type="button"
                className="text-muted-foreground hover:text-foreground flex items-center gap-1 text-sm font-medium transition-colors mb-4"
              >
                {'<-'} {t('auth.back')}
              </button>
            </Link>

            {/* Progress indicator */}
            <div className="flex items-center gap-3 mb-6">
              <div className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-bold ${step >= 1 ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
                1
              </div>
              <div className={`flex-1 h-1 rounded-full ${step >= 2 ? 'bg-primary' : 'bg-muted'}`} />
              <div className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-bold ${step >= 2 ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
                2
              </div>
            </div>

            <p className="text-primary text-sm font-medium tracking-wider uppercase mb-2">
              {t('auth.clientRegistration')}
            </p>
            <h1 className="text-3xl font-bold text-foreground mb-2">
              {step === 1 ? t('auth.companyDetails') : t('auth.accountSetup')}
            </h1>
            <p className="text-muted-foreground mb-8">
              {step === 1
                ? t('auth.tellUsAboutCompany')
                : t('auth.setupLoginCredentials')}
            </p>

            {error && (
              <div className="mb-4 p-3 rounded-lg text-sm bg-destructive/10 text-destructive border border-destructive/20">
                {error}
              </div>
            )}

            {/* Step 1: Company Details */}
            {step === 1 && (
              <div className="space-y-4">
                {/* Company Name */}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    <Building2 size={14} className="inline mr-1" />
                    {t('auth.companyName')} *
                  </label>
                  <input
                    type="text"
                    name="companyName"
                    value={formData.companyName}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 bg-muted border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary text-foreground placeholder:text-muted-foreground transition-all"
                    placeholder="Acme Corporation"
                  />
                </div>

                {/* Contact Name */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      {t('auth.firstName')} *
                    </label>
                    <input
                      type="text"
                      name="contactFirstName"
                      value={formData.contactFirstName}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 bg-muted border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary text-foreground placeholder:text-muted-foreground transition-all"
                      placeholder="John"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      {t('auth.lastName')} *
                    </label>
                    <input
                      type="text"
                      name="contactLastName"
                      value={formData.contactLastName}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 bg-muted border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary text-foreground placeholder:text-muted-foreground transition-all"
                      placeholder="Doe"
                    />
                  </div>
                </div>

                {/* Industry */}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    <Briefcase size={14} className="inline mr-1" />
                    {t('auth.industry')}
                  </label>
                  <select
                    name="industry"
                    value={formData.industry}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-muted border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary text-foreground transition-all [&>option]:bg-card [&>option]:text-foreground"
                  >
                    <option value="">{t('auth.selectIndustry')}</option>
                    {INDUSTRIES.map((ind) => (
                      <option key={ind} value={ind}>
                        {ind}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Country */}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    <Globe size={14} className="inline mr-1" />
                    {t('auth.country')}
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={formData.country || countrySearch}
                      onChange={(e) => {
                        setCountrySearch(e.target.value)
                        setFormData((prev) => ({ ...prev, country: '' }))
                        setShowCountryDropdown(true)
                      }}
                      onFocus={() => setShowCountryDropdown(true)}
                      placeholder={t('auth.searchCountries')}
                      className="w-full px-4 py-3 bg-muted border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary text-foreground placeholder:text-muted-foreground transition-all"
                    />
                    {showCountryDropdown && (
                      <div className="absolute top-full left-0 right-0 mt-1 border border-border rounded-xl bg-card max-h-48 overflow-y-auto z-10 shadow-xl">
                        {filteredCountries.length > 0 ? (
                          filteredCountries.map((country) => (
                            <button
                              key={country}
                              type="button"
                              onClick={() => handleCountrySelect(country)}
                              className="w-full text-left px-4 py-2 hover:bg-primary/10 transition-colors text-sm text-foreground"
                            >
                              {country}
                            </button>
                          ))
                        ) : (
                          <div className="px-4 py-2 text-sm text-muted-foreground">
                            {t('auth.noCountriesFound')}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Website */}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    {t('auth.website')}
                  </label>
                  <input
                    type="url"
                    name="website"
                    value={formData.website}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-muted border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary text-foreground placeholder:text-muted-foreground transition-all"
                    placeholder="https://www.example.com"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleNextStep}
                  className="w-full mt-6 px-6 py-3.5 bg-primary text-primary-foreground rounded-xl font-semibold hover:bg-primary/90 transition-all shadow-lg glow-teal hover:glow-teal-strong"
                >
                  {t('auth.continue')}
                </button>
              </div>
            )}

            {/* Step 2: Account Setup */}
            {step === 2 && (
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Company Email */}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    {t('auth.companyEmail')} *
                  </label>
                  <input
                    type="email"
                    name="companyEmail"
                    value={formData.companyEmail}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 bg-muted border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary text-foreground placeholder:text-muted-foreground transition-all"
                    placeholder="contact@company.com"
                  />
                </div>

                {/* Company Size */}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    <Users size={14} className="inline mr-1" />
                    {t('auth.numberOfEmployees')} *
                  </label>
                  <select
                    name="companySize"
                    value={formData.companySize}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 bg-muted border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary text-foreground transition-all [&>option]:bg-card [&>option]:text-foreground"
                  >
                    <option value="">{t('auth.selectCompanySize')}</option>
                    {COMPANY_SIZES.map((size) => (
                      <option key={size} value={size}>
                        {size} {t('auth.employees')}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Password */}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    {t('auth.password')} *
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-3 bg-muted border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary text-foreground placeholder:text-muted-foreground pr-12 transition-all"
                      placeholder={t('auth.minCharacters')}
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

                {/* Confirm Password */}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    {t('auth.confirmPassword')} *
                  </label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 bg-muted border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary text-foreground placeholder:text-muted-foreground transition-all"
                    placeholder={t('auth.reEnterPassword')}
                  />
                </div>

                <div className="flex gap-3 mt-6">
                  <button
                    type="button"
                    onClick={() => { setStep(1); setError('') }}
                    className="flex-1 px-6 py-3.5 bg-muted text-muted-foreground rounded-xl font-semibold hover:bg-secondary hover:text-foreground transition-all"
                  >
                    {t('auth.back')}
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 px-6 py-3.5 bg-primary text-primary-foreground rounded-xl font-semibold hover:bg-primary/90 transition-all shadow-lg glow-teal hover:glow-teal-strong disabled:opacity-50"
                  >
                    {loading ? t('auth.creatingAccount') : t('auth.createAccount')}
                  </button>
                </div>
              </form>
            )}

            <p className="text-center text-muted-foreground mt-6 text-sm">
              Looking to join as an engineer?{' '}
              <Link
                href="/register"
                className="text-primary font-semibold hover:underline"
              >
                Engineer Sign Up
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}
