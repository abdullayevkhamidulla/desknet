'use client'

import { useEffect, useState } from 'react'
import EngineerLayout from '@/components/engineer-layout'
import { MapPin, DollarSign, Award, Download, UserIcon, Search, Filter, X, ChevronRight, Star, Briefcase, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { useEngineerPortalTranslation } from '@/hooks/useEngineerPortalTranslation'

interface Engineer {
  id: string
  firstName?: string
  lastName?: string
  email: string
  title?: string
  skills?: string[]
  hourlyRate?: string
  bio?: string
  workExperience?: string
  education?: string
  languages?: any[]
  profileCompleted?: boolean
  completedAt?: string
  importMethod?: string
  linkedInUsername?: string
  country?: string
  profilePicture?: string
  photoFile?: string
  photo_file?: string
  verified?: boolean
  resumeFile?: string
}

interface UserProfile {
  id: string
  email: string
  firstName: string
  lastName: string
  role: string
  country: string
  profilePicture?: string
}

// Utility functions for data normalization
const getEngineerName = (engineer: Engineer): string => {
  const first = engineer.firstName || ''
  const last = engineer.lastName || ''
  return `${first} ${last}`.trim() || 'Engineer'
}

const getProfileImage = (engineer: Engineer): string | null => {
  return engineer.profilePicture || engineer.photoFile || engineer.photo_file || null
}

const normalizeSkills = (skills: any): string[] => {
  if (!skills) return []
  if (typeof skills === 'string') {
    return skills.split(',').map(s => s.trim()).filter(Boolean)
  }
  if (Array.isArray(skills)) {
    return skills.map(s => String(s).trim()).filter(Boolean)
  }
  return []
}

export default function FindEngineersPage() {
  const { t, language } = useEngineerPortalTranslation()
  const [user, setUser] = useState<UserProfile | null>(null)
  const [engineers, setEngineers] = useState<Engineer[]>([])
  const [filteredEngineers, setFilteredEngineers] = useState<Engineer[]>([])
  const [loading, setLoading] = useState(true)
  
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedSkills, setSelectedSkills] = useState<string[]>([])
  const [minRate, setMinRate] = useState('')
  const [maxRate, setMaxRate] = useState('')
  const [selectedCountry, setSelectedCountry] = useState('')
  const [allSkills, setAllSkills] = useState<string[]>([])
  const [allCountries, setAllCountries] = useState<string[]>([])
  const [showFilters, setShowFilters] = useState(false)

  // Expansion states for "see more" functionality
  const [expandedBios, setExpandedBios] = useState<Record<string, boolean>>({})
  const [expandedSkills, setExpandedSkills] = useState<Record<string, boolean>>({})
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({})

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    filterEngineers()
  }, [engineers, searchQuery, selectedSkills, minRate, maxRate, selectedCountry])

  const loadData = async () => {
    try {
      const currentUserData = localStorage.getItem('currentUser')
      if (currentUserData) {
        const userData = JSON.parse(currentUserData)
        setUser(userData)
        
        // Block engineers from accessing this page
        if (userData.role === 'engineer') {
          window.location.href = '/dashboard'
          return
        }
      } else {
        // Not logged in, redirect to login
        window.location.href = '/login'
        return
      }

      // Fetch engineers from API
      let apiEngineers: Engineer[] = []
      try {
        const response = await fetch('/api/engineers')
        if (response.ok) {
          const data = await response.json()
          apiEngineers = data.engineers || []
          console.log('[v0] Loaded engineers from API:', apiEngineers.length)
        }
      } catch (err) {
        console.error('[v0] Error fetching from API:', err)
      }

      // Also get localStorage engineers to merge
      const usersData = localStorage.getItem('users')
      let localEngineers: Engineer[] = []
      if (usersData) {
        const allUsers = JSON.parse(usersData)
        localEngineers = allUsers.filter((u: any) => u.role === 'engineer')
        console.log('[v0] Loaded engineers from localStorage:', localEngineers.length)
      }
      
      // Merge engineers - use email as unique identifier
      const engineersList = [...apiEngineers]
      const apiEmails = new Set(apiEngineers.map((e: Engineer) => e.email?.toLowerCase()))
      
      for (const localEng of localEngineers) {
        if (!apiEmails.has(localEng.email?.toLowerCase())) {
          engineersList.push(localEng)
        }
      }
      
      console.log('[v0] Total engineers after merge:', engineersList.length)

      setEngineers(engineersList)

      const skillsSet = new Set<string>()
      const countriesSet = new Set<string>()

      engineersList.forEach((engineer: Engineer) => {
        if (engineer.skills) {
          const skills = normalizeSkills(engineer.skills)
          skills.forEach((skill) => skillsSet.add(skill))
        }
        if (engineer.country) {
          countriesSet.add(engineer.country)
        }
      })

      setAllSkills(Array.from(skillsSet).sort())
      setAllCountries(Array.from(countriesSet).sort())
    } catch (error) {
      console.error('Error loading engineers:', error)
    } finally {
      setLoading(false)
    }
  }

  const filterEngineers = () => {
    let filtered = engineers

    if (searchQuery) {
      filtered = filtered.filter((engineer) =>
        `${engineer.firstName} ${engineer.lastName}`
          .toLowerCase()
          .includes(searchQuery.toLowerCase()) ||
        engineer.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        engineer.bio?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    if (selectedSkills.length > 0) {
      filtered = filtered.filter((engineer) =>
        selectedSkills.some((skill) =>
          engineer.skills?.includes(skill)
        )
      )
    }

    if (minRate || maxRate) {
      filtered = filtered.filter((engineer) => {
        const rate = parseFloat(engineer.hourlyRate || '0')
        const min = minRate ? parseFloat(minRate) : 0
        const max = maxRate ? parseFloat(maxRate) : Infinity
        return rate >= min && rate <= max
      })
    }

    if (selectedCountry) {
      filtered = filtered.filter((engineer) => engineer.country === selectedCountry)
    }

    setFilteredEngineers(filtered)
  }

  const toggleSkill = (skill: string) => {
    setSelectedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    )
  }

  const clearFilters = () => {
    setSearchQuery('')
    setSelectedSkills([])
    setMinRate('')
    setMaxRate('')
    setSelectedCountry('')
  }

  const toggleBioExpand = (engineerId: string) => {
    setExpandedBios(prev => ({
      ...prev,
      [engineerId]: !prev[engineerId]
    }))
  }

  const toggleSkillsExpand = (engineerId: string) => {
    setExpandedSkills(prev => ({
      ...prev,
      [engineerId]: !prev[engineerId]
    }))
  }

  const handleImageError = (engineerId: string) => {
    console.log('[v0] Image load error for engineer:', engineerId)
    setImageErrors(prev => ({
      ...prev,
      [engineerId]: true
    }))
  }

  const handleDownloadCV = (engineer: Engineer) => {
    // Check if there's an uploaded resume file
    const resumeData = localStorage.getItem(`resume_${engineer.id}`)
    
    if (resumeData) {
      // Download the actual uploaded file
      const link = document.createElement('a')
      link.href = resumeData
      link.download = `${engineer.firstName}_${engineer.lastName}_CV.pdf`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } else {
      // Generate CV from profile data
      const profileData = localStorage.getItem(`engineer_profile_${engineer.id}`)
      let data = profileData ? JSON.parse(profileData) : engineer
      
      const resumeText = `
═══════════════════════════════════════════════════════════════
                        CURRICULUM VITAE
═══════════════════════════════════════════════════════════════

${engineer.firstName?.toUpperCase()} ${engineer.lastName?.toUpperCase()}
${engineer.title || 'Software Engineer'}

Contact: ${engineer.email}
${engineer.country ? `Location: ${engineer.country}` : ''}
${engineer.hourlyRate ? `Hourly Rate: $${engineer.hourlyRate}/hour` : ''}

───────────────────────────────────────────────────────────────
                    PROFESSIONAL SUMMARY
───────────────────────────────────────────────────────────────

${data.bio || engineer.bio || 'No summary available.'}

───────────────────────────────────────────────────────────────
                      WORK EXPERIENCE
───────────────────────────────────────────────────────────────

${data.workExperience || engineer.workExperience || 'No work experience listed.'}

───────────────────────────────────────────────────────────────
                        EDUCATION
───────────────────────────────────────────────────────────────

${data.education || engineer.education || 'No education listed.'}

───────────────────────────────────────────────────────────────
                          SKILLS
───────────────────────────────────────────────────────────────

${(data.skills || engineer.skills || []).join(' • ') || 'No skills listed.'}

───────────────────────────────────────────────────────────────
                        LANGUAGES
───────────────────────────────────────────────────────────────

${(data.languages || engineer.languages || []).map((lang: any) => `${lang.language} - ${lang.proficiency}`).join('\n') || 'No languages listed.'}

═══════════════════════════════════════════════════════════════
                  Generated from DeskNet Profile
═══════════════════════════════════════════════════════════════
      `.trim()

      const link = document.createElement('a')
      link.href = 'data:text/plain;charset=utf-8,' + encodeURIComponent(resumeText)
      link.download = `${engineer.firstName}_${engineer.lastName}_CV.txt`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  }

  const handleDeleteEngineer = async (engineerId: string, engineerName: string) => {
    if (!confirm(`Are you sure you want to delete ${engineerName}? This action cannot be undone.`)) {
      return
    }

    try {
      // Delete from database via API
      const response = await fetch(`/api/engineers/${engineerId}`, {
        method: 'DELETE'
      })

      // Also delete from localStorage regardless of API response
      const usersData = localStorage.getItem('users')
      if (usersData) {
        const allUsers = JSON.parse(usersData)
        const filteredUsers = allUsers.filter((u: any) => String(u.id) !== String(engineerId))
        localStorage.setItem('users', JSON.stringify(filteredUsers))
      }

      // Remove from local state
      setEngineers(prev => prev.filter(e => String(e.id) !== String(engineerId)))
      setFilteredEngineers(prev => prev.filter(e => String(e.id) !== String(engineerId)))
      
      if (response.ok) {
        alert(`${engineerName} has been deleted successfully.`)
      } else {
        // Still show success since we cleaned up localStorage
        alert(`${engineerName} has been deleted.`)
      }
    } catch (error) {
      console.error('Error deleting engineer:', error)
      // Still try to delete from localStorage on API error
      const usersData = localStorage.getItem('users')
      if (usersData) {
        const allUsers = JSON.parse(usersData)
        const filteredUsers = allUsers.filter((u: any) => String(u.id) !== String(engineerId))
        localStorage.setItem('users', JSON.stringify(filteredUsers))
      }
      setEngineers(prev => prev.filter(e => String(e.id) !== String(engineerId)))
      setFilteredEngineers(prev => prev.filter(e => String(e.id) !== String(engineerId)))
      alert(`${engineerName} has been deleted.`)
    }
  }

  const activeFiltersCount = [
    selectedSkills.length > 0,
    minRate,
    maxRate,
    selectedCountry
  ].filter(Boolean).length

  if (loading) {
    return (
      <EngineerLayout>
        <div className="flex items-center justify-center h-[60vh] bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-slate-400">{t('findEngineers.loading') || 'Loading engineers...'}</p>
          </div>
        </div>
      </EngineerLayout>
    )
  }

  return (
    <EngineerLayout>
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          {/* Header */}
          <div className="mb-8 sm:mb-12">
            <div className="text-teal-400 text-sm font-semibold tracking-wide uppercase mb-2">{t('messages.opportunities') || 'OPPORTUNITIES'}</div>
            <h1 className="text-3xl sm:text-5xl font-bold text-white mb-3">
              {t('jobs.title')?.split(' ')[0] || 'Browse'} <span className="text-teal-400">{t('jobs.title')?.split(' ')[1] || 'Jobs'}</span>
            </h1>
            <p className="text-slate-300 text-base sm:text-lg max-w-2xl">
              {filteredEngineers.length > 0 ? `${filteredEngineers.length} ${t('messages.opportunitiesAvailable')}` : t('jobs.searchPlaceholder')}
            </p>
          </div>

          {/* Search and Filters */}
          <div className="mb-8 space-y-4">
            {/* Search Bar */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search by name, title, or skills..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-card border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary text-foreground placeholder:text-muted-foreground transition-all"
                />
              </div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-medium transition-all ${
                  showFilters || activeFiltersCount > 0
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-card border border-border text-foreground hover:bg-secondary'
                }`}
              >
                <Filter size={18} />
                <span>{t('common.filters') || 'Filters'}</span>
                {activeFiltersCount > 0 && (
                  <span className="w-5 h-5 rounded-full bg-accent text-accent-foreground text-xs flex items-center justify-center">
                    {activeFiltersCount}
                  </span>
                )}
              </button>
            </div>

            {/* Filter Panel */}
            {showFilters && (
              <div className="p-6 bg-card border border-border rounded-xl animate-slide-up">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-semibold text-foreground">{t('findEngineers.filterEngineers') || 'Filter Engineers'}</h3>
                {activeFiltersCount > 0 && (
                  <button
                    onClick={clearFilters}
                    className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1"
                  >
                    <X size={14} />
                    {t('messages.clearFilters') || 'Clear all'}
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Skills */}
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-2">{t('jobs.skills') || 'Skills'}</label>
                  <select
                    value=""
                    onChange={(e) => e.target.value && toggleSkill(e.target.value)}
                    className="w-full px-3 py-2 bg-secondary border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                  >
                    <option value="">{t('findEngineers.addSkillFilter') || 'Add skill filter...'}</option>
                    {allSkills.filter(s => !selectedSkills.includes(s)).map((skill) => (
                      <option key={skill} value={skill}>{skill}</option>
                    ))}
                  </select>
                  {selectedSkills.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {selectedSkills.map((skill) => (
                        <span
                          key={skill}
                          className="inline-flex items-center gap-1 px-2 py-1 bg-primary/20 text-primary text-xs rounded-full"
                        >
                          {skill}
                          <button onClick={() => toggleSkill(skill)} className="hover:text-foreground">
                            <X size={12} />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Country */}
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-2">{t('auth.country') || 'Country'}</label>
                  <select
                    value={selectedCountry}
                    onChange={(e) => setSelectedCountry(e.target.value)}
                    className="w-full px-3 py-2 bg-secondary border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                  >
                    <option value="">{t('findEngineers.allCountries') || 'All countries'}</option>
                    {allCountries.map((country) => (
                      <option key={country} value={country}>{country}</option>
                    ))}
                  </select>
                </div>

                {/* Min Rate */}
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-2">{t('findEngineers.minRate') || 'Min Rate ($/hr)'}</label>
                  <select
                    value={minRate}
                    onChange={(e) => setMinRate(e.target.value)}
                    className="w-full px-3 py-2 bg-secondary border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 appearance-none cursor-pointer"
                  >
                    <option value="">{t('findEngineers.any') || 'Any'}</option>
                    <option value="25">$25+</option>
                    <option value="50">$50+</option>
                    <option value="75">$75+</option>
                    <option value="100">$100+</option>
                    <option value="150">$150+</option>
                    <option value="200">$200+</option>
                  </select>
                </div>

                {/* Max Rate */}
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-2">{t('findEngineers.maxRate') || 'Max Rate ($/hr)'}</label>
                  <select
                    value={maxRate}
                    onChange={(e) => setMaxRate(e.target.value)}
                    className="w-full px-3 py-2 bg-secondary border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 appearance-none cursor-pointer"
                  >
                    <option value="">{t('findEngineers.any') || 'Any'}</option>
                    <option value="50">Up to $50</option>
                    <option value="75">Up to $75</option>
                    <option value="100">Up to $100</option>
                    <option value="150">Up to $150</option>
                    <option value="200">Up to $200</option>
                    <option value="300">Up to $300</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Results Count */}
        <div className="mb-6">
          <p className="text-muted-foreground">
            Showing <span className="text-foreground font-medium">{filteredEngineers.length}</span> engineers
          </p>
        </div>

        {/* Engineers Grid */}
        {filteredEngineers.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-secondary flex items-center justify-center">
              <UserIcon className="w-10 h-10 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-semibold text-foreground mb-2">No engineers found</h3>
            <p className="text-muted-foreground max-w-md mx-auto">
              {engineers.length === 0
                ? 'Engineers will appear here as they complete their profiles'
                : 'Try adjusting your search criteria or removing some filters'}
            </p>
            {activeFiltersCount > 0 && (
              <button
                onClick={clearFilters}
                className="mt-4 px-6 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors"
              >
                Clear all filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredEngineers.map((engineer, index) => {
              const skills = normalizeSkills(engineer.skills)
              const hasLongBio = (engineer.bio || '').length > 120
              const hasMoreSkills = skills.length > 4
              const bioExpanded = expandedBios[engineer.id]
              const skillsExpanded = expandedSkills[engineer.id]
              
              return (
                <div
                  key={engineer.id}
                  className="group bg-card border border-border rounded-2xl overflow-hidden card-hover transition-all hover:shadow-lg relative"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  {/* Delete Button - Top Right */}
                  {user?.role === 'admin' && (
                    <button
                      onClick={() => handleDeleteEngineer(engineer.id, getEngineerName(engineer))}
                      className="absolute top-3 right-3 z-10 p-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors shadow-md"
                      title="Delete engineer"
                    >
                      <Trash2 size={18} />
                    </button>
                  )}

                  {/* Card Header with Image Banner */}
                  <div className="relative h-40 bg-gradient-to-br from-primary/40 via-accent/20 to-secondary overflow-hidden">
                    {getProfileImage(engineer) && !imageErrors[engineer.id] ? (
                      <img
                        src={getProfileImage(engineer) || '/placeholder.svg'}
                        alt={getEngineerName(engineer)}
                        crossOrigin="anonymous"
                        onError={() => handleImageError(engineer.id)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-primary/30 to-accent/30" />
                    )}
                    <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary to-accent" />
                  </div>

                  {/* Card Content */}
                  <div className="relative px-6 pt-6 pb-4">
                    {/* Avatar Overlap */}
                    <div className="absolute -top-12 left-6">
                      <div className="relative">
                        {getProfileImage(engineer) && !imageErrors[engineer.id] ? (
                          <img
                            src={getProfileImage(engineer) || '/placeholder.svg'}
                            alt={getEngineerName(engineer)}
                            crossOrigin="anonymous"
                            onError={() => handleImageError(engineer.id)}
                            className="w-24 h-24 rounded-2xl object-cover ring-4 ring-card shadow-lg"
                          />
                        ) : (
                          <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center ring-4 ring-card shadow-lg">
                            <span className="text-2xl font-bold text-primary-foreground">
                              {engineer.firstName?.charAt(0) || 'E'}
                              {engineer.lastName?.charAt(0) || 'E'}
                            </span>
                          </div>
                        )}
                        {engineer.verified && (
                          <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-accent rounded-full flex items-center justify-center ring-2 ring-card shadow-md">
                            <Award size={14} className="text-accent-foreground" />
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Name and Title */}
                    <div className="mt-6">
                      <h3 className="text-lg font-semibold text-foreground line-clamp-2">
                        {getEngineerName(engineer)}
                      </h3>
                      <p className="text-primary font-medium text-sm mt-1">{engineer.title || 'Software Engineer'}</p>
                      <div className="flex items-center gap-3 mt-2 text-muted-foreground text-sm">
                        {engineer.country && (
                          <div className="flex items-center gap-1">
                            <MapPin size={14} />
                            <span>{engineer.country}</span>
                          </div>
                        )}
                        {(engineer.createdAt || engineer.created_at) && (
                          <div className="flex items-center gap-1">
                            <span className="text-xs">Joined {new Date(engineer.createdAt || engineer.created_at || '').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} at {new Date(engineer.createdAt || engineer.created_at || '').toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Bio with expandable functionality */}
                  <div className="px-6 pb-4">
                    <p className={`text-muted-foreground text-sm leading-relaxed transition-all ${
                      bioExpanded ? '' : 'line-clamp-2'
                    }`}>
                      {engineer.bio || 'Experienced engineer ready to take on new challenges.'}
                    </p>
                    {hasLongBio && (
                      <button
                        onClick={() => toggleBioExpand(engineer.id)}
                        className="text-primary hover:text-primary/80 text-xs font-semibold mt-2 inline-flex items-center gap-1 transition-colors"
                      >
                        {bioExpanded ? 'Show less' : 'See more'}
                        <ChevronRight size={12} className={`transition-transform ${bioExpanded ? 'rotate-90' : ''}`} />
                      </button>
                    )}
                  </div>

                  {/* Skills with expandable functionality */}
                  <div className="px-6 pb-4">
                    <div className="flex flex-wrap gap-2">
                      {skills.slice(
                        0,
                        skillsExpanded ? skills.length : 4
                      ).map((skill) => (
                        <span
                          key={skill}
                          className="skill-badge px-3 py-1 bg-secondary text-secondary-foreground text-xs rounded-full font-medium hover:bg-secondary/80 transition-colors"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                    {hasMoreSkills && (
                      <button
                        onClick={() => toggleSkillsExpand(engineer.id)}
                        className="text-primary hover:text-primary/80 text-xs font-semibold mt-2 inline-flex items-center gap-1 transition-colors"
                      >
                        {skillsExpanded
                          ? 'Show less'
                          : `+${skills.length - 4} more skills`
                        }
                        <ChevronRight size={12} className={`transition-transform ${skillsExpanded ? 'rotate-90' : ''}`} />
                      </button>
                    )}
                  </div>

                  {/* Stats */}
                  <div className="py-4 border-t border-border bg-secondary/30 border-b">
                    <div className="flex items-center justify-between px-6">
                      {engineer.hourlyRate && (
                        <div className="flex items-center gap-1">
                          <DollarSign size={14} className="text-accent" />
                          <span className="font-semibold text-foreground">{engineer.hourlyRate}</span>
                          <span className="text-muted-foreground text-sm">/hr</span>
                        </div>
                      )}
                      {engineer.verified && (
                        <span className="text-xs text-accent font-medium flex items-center gap-1">
                          <Star size={12} className="fill-accent" />
                          Verified
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="px-6 py-4 border-t border-border flex gap-3">
                    <button
                      onClick={() => handleDownloadCV(engineer)}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-secondary text-foreground rounded-xl font-medium hover:bg-secondary/80 transition-all whitespace-nowrap"
                    >
                      <Download size={16} />
                      <span>Download CV</span>
                    </button>
                    <Link
                      href={`/profile/${engineer.id}`}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground rounded-xl font-medium hover:bg-primary/90 transition-all whitespace-nowrap"
                    >
                      <span>View Profile</span>
                      <ChevronRight size={16} />
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>
        )}
        </div>
      </div>
    </EngineerLayout>
  )
}
