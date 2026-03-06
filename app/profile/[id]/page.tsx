'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { Mail, MapPin, Briefcase, Award, FileText, Star, MessageCircle, Download, Globe, Clock, ChevronRight, DollarSign } from 'lucide-react'
import EngineerLayout from '@/components/engineer-layout'
import Link from 'next/link'
import { useEngineerPortalTranslation } from '@/hooks/useEngineerPortalTranslation'

interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  role: string
  country: string
  profilePicture?: string
  photoFile?: string
  title?: string
  experience?: string
  skills?: string
  certifications?: string
  hourlyRate?: string
  halfDayRate?: string
  fullDayRate?: string
  ticketingSystems?: string
  itSupport?: string
  languages?: string
  languageProficiency?: string
  bio?: string
  cvFile?: string
  verified?: boolean
  verifiedAt?: string
}

export default function ProfilePage() {
  const params = useParams()
  const userId = params.id as string
  
  const [user, setUser] = useState<User | null>(null)
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'overview' | 'experience' | 'projects'>('overview')

  useEffect(() => {
    loadProfile()
  }, [userId])

  const loadProfile = async () => {
    try {
      const currentUserData = localStorage.getItem('currentUser')
      let currentUserParsed = null
      if (currentUserData) {
        currentUserParsed = JSON.parse(currentUserData)
        setCurrentUser(currentUserParsed)
      }

      // If viewing own profile, use localStorage data directly first
      if (currentUserParsed && String(currentUserParsed.id) === String(userId)) {
        const normalizedUser = normalizeUserData(currentUserParsed)
        setUser(normalizedUser)
        setLoading(false)
        return
      }

      // Check localStorage users array for the profile
      const usersData = localStorage.getItem('users')
      if (usersData) {
        const allUsers = JSON.parse(usersData)
        const foundInLocalStorage = allUsers.find((u: any) => String(u.id) === String(userId))
        if (foundInLocalStorage) {
          const normalizedUser = normalizeUserData(foundInLocalStorage)
          setUser(normalizedUser)
          setLoading(false)
          return
        }
      }

      // Fetch from API as fallback
      try {
        const response = await fetch(`/api/engineers?id=${userId}`)
        if (response.ok) {
          const engineers = await response.json()
          const foundUser = engineers.find((u: any) => String(u.id) === String(userId))
          
          if (foundUser) {
            const normalizedUser = normalizeUserData(foundUser)
            setUser(normalizedUser)
            setLoading(false)
            return
          }
        }
      } catch (apiError) {
        console.log('[v0] API fetch failed, continuing with fallback')
      }

      // If still no user found and the user is trying to view their own profile, use currentUser data
      if (currentUserParsed && String(currentUserParsed.id) === String(userId)) {
        const normalizedUser = normalizeUserData(currentUserParsed)
        setUser(normalizedUser)
        return
      }
      
      // Profile not found anywhere
      setUser(null)
    } catch (error) {
      console.error('[v0] Error loading profile:', error)
      setUser(null)
    } finally {
      setLoading(false)
    }
  }

  const normalizeUserData = (userData: any): User => {
    return {
      id: String(userData.id),
      email: userData.email,
      firstName: userData.first_name || userData.firstName,
      lastName: userData.last_name || userData.lastName,
      role: userData.role,
      country: userData.country,
      profilePicture: userData.photo_file || userData.profilePicture || userData.profile_picture,
      photoFile: userData.photo_file || userData.profilePicture || userData.profile_picture,
      title: userData.title || userData.specialization,
      experience: userData.experience,
      skills: userData.skills,
      certifications: userData.certifications,
      hourlyRate: userData.hourly_rate || userData.hourlyRate,
      halfDayRate: userData.half_day_rate || userData.halfDayRate,
      fullDayRate: userData.full_day_rate || userData.fullDayRate,
      ticketingSystems: userData.ticketing_systems || userData.ticketingSystems,
      itSupport: userData.it_support || userData.itSupport,
      languages: userData.languages,
      languageProficiency: userData.language_proficiency || userData.languageProficiency,
      bio: userData.bio,
      cvFile: userData.cv_file || userData.cv || userData.cvFile,
      verified: userData.verified,
      verifiedAt: userData.verified_at || userData.verifiedAt
    }
  }

  const handleMessage = () => {
    if (!currentUser) {
      window.location.href = '/login'
      return
    }
    // Navigate to messages with recipient info in query params
    const recipientName = `${user?.firstName} ${user?.lastName}`
    window.location.href = `/messages?recipientId=${user?.id}&recipientName=${encodeURIComponent(recipientName)}`
  }

  const handleDownloadCV = () => {
    if (!user) {
      console.log('[v0] No user data available')
      return
    }
    
    console.log('[v0] Attempting CV download. cvFile exists:', !!user.cvFile)
    
    // Check if CV file exists in the database
    if (user.cvFile) {
      try {
        const link = document.createElement('a')
        link.href = user.cvFile
        link.download = `${user.firstName}_${user.lastName}_CV`
        
        // Handle both blob URLs and data URLs
        if (user.cvFile.startsWith('blob:') || user.cvFile.startsWith('data:')) {
          document.body.appendChild(link)
          console.log('[v0] Downloading CV using blob/data URL')
          link.click()
          document.body.removeChild(link)
        } else {
          // For regular URLs, add crossOrigin attribute
          link.crossOrigin = 'anonymous'
          document.body.appendChild(link)
          console.log('[v0] Downloading CV from URL:', user.cvFile.substring(0, 50) + '...')
          link.click()
          document.body.removeChild(link)
        }
        console.log('[v0] CV download triggered successfully')
      } catch (error) {
        console.error('[v0] Error downloading CV:', error)
        alert('Failed to download CV. Please try again.')
      }
    } else {
      console.log('[v0] No CV file found, generating text resume')
      const profileData = localStorage.getItem(`engineer_profile_${user.id}`)
      let data = profileData ? JSON.parse(profileData) : user
      
      const resumeText = `
═══════════════════════════════════════════════════════════════
                        CURRICULUM VITAE
═══════════════════════════════════════════════════════════════

${user.firstName?.toUpperCase()} ${user.lastName?.toUpperCase()}
${user.title || 'Software Engineer'}

Contact: ${user.email}
${user.country ? `Location: ${user.country}` : ''}
${user.hourlyRate ? `Hourly Rate: $${user.hourlyRate}/hour` : ''}

───────────────────────────────────────────────────────────────
                    PROFESSIONAL SUMMARY
───────────────────────────────────────────────────────────────

${data.bio || user.bio || 'No summary available.'}

───────────────────────────────────────────────────────────────
                      WORK EXPERIENCE
───────────────────────────────────────────────────────────────

${data.workExperience || user.workExperience || 'No work experience listed.'}

───────────────────────────────────────────────────────────────
                        EDUCATION
───────────────────────────────────────────────────────────────

${data.education || user.education || 'No education listed.'}

───────────────────────────────────────────────────────────────
                          SKILLS
───────────────────────────────────────────────────────────────

${(data.skills || user.skills || []).join(' • ') || 'No skills listed.'}

───────────────────────────────────────────────────────────────
                        LANGUAGES
───────────────────────────────────────────────────────────────

${(data.languages || user.languages || []).map((lang: any) => `${lang.language} - ${lang.proficiency}`).join('\n') || 'No languages listed.'}

═══════════════════════════════════════════════════════════════
                  Generated from DeskNet Profile
═══════════════════════════════════════════════════════════════
      `.trim()

      const link = document.createElement('a')
      link.href = 'data:text/plain;charset=utf-8,' + encodeURIComponent(resumeText)
      link.download = `${user.firstName}_${user.lastName}_CV.txt`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  }

  if (loading) {
    return (
      <EngineerLayout>
        <div className="flex items-center justify-center h-[60vh]">
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 border-4 border-teal-600 border-t-transparent rounded-full animate-spin" />
            <p className="text-gray-500">Loading profile...</p>
          </div>
        </div>
      </EngineerLayout>
    )
  }

  if (!user) {
    // Determine appropriate redirect based on user role
    const isAdmin = currentUser?.role === 'admin' || currentUser?.role === 'recruiter'
    const redirectUrl = isAdmin ? '/find-engineers' : '/dashboard'
    const redirectLabel = isAdmin ? 'Browse Engineers' : 'Back to Dashboard'
    
    return (
      <EngineerLayout>
        <div className="flex items-center justify-center h-[60vh]">
          <div className="text-center">
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gray-100 flex items-center justify-center">
              <FileText className="w-10 h-10 text-gray-400" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Profile not found</h2>
            <p className="text-gray-500 mb-6">This profile may have been removed or does not exist.</p>
            <Link
              href={redirectUrl}
              className="inline-flex items-center gap-2 px-6 py-3 bg-teal-600 text-white rounded-xl font-medium hover:bg-teal-700 transition-colors"
            >
              {redirectLabel}
              <ChevronRight size={16} />
            </Link>
          </div>
        </div>
      </EngineerLayout>
    )
  }

  const isRecruiterOrAdmin = currentUser && (currentUser.role === 'recruiter' || currentUser.role === 'admin')
  const canDownloadCV = isRecruiterOrAdmin && currentUser?.id !== user.id

  return (
    <EngineerLayout>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        {/* Profile Header Card */}
        <div className="relative bg-white border border-gray-200 rounded-2xl overflow-hidden mb-8 shadow-lg">
          {/* Gradient Banner with Profile Image */}
          <div className="relative h-48 sm:h-56 bg-gradient-to-br from-primary/40 via-accent/20 to-secondary overflow-hidden">
            {user.photoFile || user.profilePicture ? (
              <img
                src={user.photoFile || user.profilePicture || "/placeholder.svg"}
                alt={`${user.firstName} ${user.lastName} banner`}
                className="w-full h-full object-cover opacity-40"
              />
            ) : null}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary to-accent" />
          </div>
          
          {/* Profile Content */}
          <div className="relative px-6 sm:px-8 pb-8">
            {/* Avatar */}
            <div className="relative -mt-20 sm:-mt-28 mb-6">
              <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 sm:gap-8">
                <div className="flex items-end gap-4 sm:gap-6">
                  {user.photoFile || user.profilePicture ? (
                    <img
                      src={user.photoFile || user.profilePicture || "/placeholder.svg"}
                      alt={`${user.firstName} ${user.lastName}`}
                      className="w-32 h-32 sm:w-44 sm:h-44 rounded-3xl object-cover ring-6 ring-card shadow-2xl hover:shadow-3xl transition-shadow"
                    />
                  ) : (
                    <div className="w-32 h-32 sm:w-44 sm:h-44 rounded-3xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-5xl sm:text-7xl font-bold text-primary-foreground ring-6 ring-card shadow-2xl">
                      {user.firstName?.charAt(0)}{user.lastName?.charAt(0)}
                    </div>
                  )}
                  
                  <div className="pb-2 flex-1">
                    <div className="flex items-center gap-3 flex-wrap">
                      <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">
                        {user.firstName} {user.lastName}
                      </h1>
                      {user.verified && (
                        <span className="inline-flex items-center gap-1 px-4 py-2 bg-accent/20 text-accent rounded-full text-sm font-semibold">
                          <Award size={16} className="fill-accent" />
                          Verified
                        </span>
                      )}
                    </div>
                    {user.title && (
                      <p className="text-xl text-primary font-semibold mt-2">{user.title}</p>
                    )}
                    <div className="flex items-center gap-4 mt-3 text-muted-foreground text-sm flex-wrap">
                      {user.country && (
                        <span className="flex items-center gap-1 bg-secondary/50 px-3 py-1 rounded-lg">
                          <MapPin size={14} className="text-primary" />
                          {user.country}
                        </span>
                      )}
                      {user.hourlyRate && (
                        <span className="flex items-center gap-1 bg-secondary/50 px-3 py-1 rounded-lg">
                          <DollarSign size={14} className="text-accent" />
                          {user.hourlyRate}/hr
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                {currentUser && currentUser.id !== user.id && (
                  <div className="flex flex-col sm:flex-row gap-3 sm:self-end">
                    {canDownloadCV && (
                      <button
                        onClick={handleDownloadCV}
                        className="flex items-center justify-center gap-2 px-6 py-3 bg-secondary text-gray-900 rounded-xl font-semibold hover:bg-secondary/80 transition-all hover:shadow-md"
                      >
                        <Download size={20} />
                        <span>Download CV</span>
                      </button>
                    )}
                    <button
                      onClick={handleMessage}
                      className="flex items-center justify-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-xl font-semibold hover:bg-primary/90 transition-all hover:shadow-md"
                    >
                      <MessageCircle size={20} />
                      <span>Message</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Bio */}
            {user.bio && (
              <div className="mt-8 pt-6 border-t border-border">
                <p className="text-muted-foreground leading-relaxed max-w-3xl text-lg">{user.bio}</p>
              </div>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'experience', label: 'Experience' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-5 py-2.5 rounded-xl font-medium text-sm whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-white border border-gray-200 text-muted-foreground hover:text-gray-900 hover:bg-secondary'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {activeTab === 'overview' && (
              <>
                {/* Skills */}
                {user.skills && (
                  <div className="bg-white border border-gray-200 rounded-2xl p-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <Star size={18} className="text-primary" />
                      Technical Skills
                    </h2>
                    <div className="flex flex-wrap gap-2">
                      {(typeof user.skills === 'string' ? user.skills.split(',').map(s => s.trim()) : user.skills).map((skill: string) => (
                        <span
                          key={skill}
                          className="skill-badge px-4 py-2 bg-secondary text-secondary-foreground rounded-xl font-medium text-sm"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Experience */}
                {user.experience && (
                  <div className="bg-white border border-gray-200 rounded-2xl p-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <Briefcase size={18} className="text-primary" />
                      Years of Experience
                    </h2>
                    <p className="text-muted-foreground">{user.experience}</p>
                  </div>
                )}

                {/* Certifications */}
                {user.certifications && (
                  <div className="bg-white border border-gray-200 rounded-2xl p-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <Award size={18} className="text-primary" />
                      IT Certifications
                    </h2>
                    <p className="text-muted-foreground whitespace-pre-wrap leading-relaxed">{user.certifications}</p>
                  </div>
                )}

                {/* Ticketing Systems */}
                {user.ticketingSystems && (
                  <div className="bg-white border border-gray-200 rounded-2xl p-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <Briefcase size={18} className="text-primary" />
                      Ticketing Systems
                    </h2>
                    <p className="text-muted-foreground">{user.ticketingSystems}</p>
                  </div>
                )}

                {/* IT Support Specialization */}
                {user.itSupport && (
                  <div className="bg-white border border-gray-200 rounded-2xl p-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <Briefcase size={18} className="text-primary" />
                      IT Support Specialization
                    </h2>
                    <p className="text-muted-foreground">{user.itSupport}</p>
                  </div>
                )}
              </>
            )}

            {activeTab === 'experience' && (
              <>
                {/* Rates */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  {user.hourlyRate && (
                    <div className="bg-white border border-gray-200 rounded-2xl p-6">
                      <h3 className="text-sm font-medium text-muted-foreground mb-2">Hourly Rate</h3>
                      <p className="text-2xl font-bold text-primary">${user.hourlyRate}<span className="text-sm text-muted-foreground font-normal">/hr</span></p>
                    </div>
                  )}
                  {user.halfDayRate && (
                    <div className="bg-white border border-gray-200 rounded-2xl p-6">
                      <h3 className="text-sm font-medium text-muted-foreground mb-2">Half-Day Rate</h3>
                      <p className="text-2xl font-bold text-primary">${user.halfDayRate}</p>
                    </div>
                  )}
                  {user.fullDayRate && (
                    <div className="bg-white border border-gray-200 rounded-2xl p-6">
                      <h3 className="text-sm font-medium text-muted-foreground mb-2">Full-Day Rate</h3>
                      <p className="text-2xl font-bold text-primary">${user.fullDayRate}</p>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Languages */}
            {user.languages && (
              <div className="bg-white border border-gray-200 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Globe size={18} className="text-primary" />
                  Languages
                </h3>
                <div className="space-y-3">
                  {(() => {
                    try {
                      const languages = typeof user.languages === 'string' 
                        ? JSON.parse(user.languages) 
                        : user.languages
                      
                      if (Array.isArray(languages)) {
                        return languages.map((lang: any, idx: number) => (
                          <div key={idx} className="flex items-center justify-between">
                            <span className="text-gray-900 font-medium">
                              {typeof lang === 'string' ? lang : lang.language || 'Unknown'}
                            </span>
                            <span className="text-muted-foreground text-sm bg-secondary px-3 py-1 rounded-lg">
                              {lang.proficiency || 'Not specified'}
                            </span>
                          </div>
                        ))
                      }
                      return null
                    } catch {
                      return <span className="text-muted-foreground">Unable to load languages</span>
                    }
                  })()}
                </div>
              </div>
            )}

            {/* Contact Card */}
            {currentUser && currentUser.id !== user.id && (
              <div className="bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/20 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Interested in working together?</h3>
                <p className="text-muted-foreground text-sm mb-4">Get in touch with {user.firstName} to discuss your project.</p>
                <button
                  onClick={handleMessage}
                  className="w-full flex items-center justify-center gap-2 px-5 py-3 bg-primary text-primary-foreground rounded-xl font-medium hover:bg-primary/90 transition-all"
                >
                  <MessageCircle size={18} />
                  Send a Message
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </EngineerLayout>
  )
}
