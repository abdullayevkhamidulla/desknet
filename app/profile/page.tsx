'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import EngineerLayout from '@/components/engineer-layout'
import { FileText, Download, Globe, Briefcase, Calendar } from 'lucide-react'
import { useEngineerPortalTranslation } from '@/hooks/useEngineerPortalTranslation'

interface User {
  id: string
  email: string
  firstName: string
  first_name?: string
  lastName: string
  last_name?: string
  role: string
  country: string
  photoFile?: string
  cvFile?: string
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
  profileSetupComplete?: boolean
}

interface EngineerProfile {
  bio: string
  skills: string[]
  experience_years: number
  hourly_rate: number | null
  portfolio_url: string
}

export default function ProfilePage() {
  const { t } = useEngineerPortalTranslation()
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [formData, setFormData] = useState({
    bio: '',
    skills: '',
    experience_years: 0,
    hourly_rate: '',
    portfolio_url: '',
  })

  useEffect(() => {
    loadUserProfile()
  }, [])

  const loadUserProfile = () => {
    try {
      const currentUserData = localStorage.getItem('currentUser')
      
      if (!currentUserData) {
        window.location.href = '/'
        return
      }

      const userData = JSON.parse(currentUserData)
      setUser(userData)

      // Load engineer profile from localStorage
      if (userData.role === 'engineer') {
        const profileData = localStorage.getItem(`engineer_profile_${userData.id}`)
        if (profileData) {
          const engineerProfile = JSON.parse(profileData)
          setFormData({
            bio: engineerProfile.bio || '',
            skills: (engineerProfile.skills || []).join(', '),
            experience_years: engineerProfile.experience_years || 0,
            hourly_rate: engineerProfile.hourly_rate ? String(engineerProfile.hourly_rate) : '',
            portfolio_url: engineerProfile.portfolio_url || '',
          })
        }
      }
    } catch (error) {
      console.error('[v0] Error loading profile:', error)
    } finally {
      setLoading(false)
    }
  }

  const calculateCompletion = () => {
    if (!user || user.role !== 'engineer') return 0
    let completed = 1 // Email is always there
    if (formData.bio) completed++
    if (formData.skills) completed++
    if (formData.experience_years) completed++
    if (formData.hourly_rate) completed++
    if (formData.portfolio_url) completed++
    return Math.round((completed / 6) * 100)
  }

  const handleSaveProfile = () => {
    if (!user) return

    try {
      const engineerProfile = {
        bio: formData.bio,
        skills: formData.skills.split(',').map(s => s.trim()).filter(s => s),
        experience_years: formData.experience_years,
        hourly_rate: formData.hourly_rate ? Number(formData.hourly_rate) : null,
        portfolio_url: formData.portfolio_url,
      }

      localStorage.setItem(`engineer_profile_${user.id}`, JSON.stringify(engineerProfile))

      const completion = calculateCompletion()
      const updatedUser = { ...user }
      localStorage.setItem('currentUser', JSON.stringify(updatedUser))

      console.log('[v0] Profile saved successfully')
      setEditing(false)
    } catch (error) {
      console.error('[v0] Error saving profile:', error)
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-screen">Loading...</div>
  }

  if (!user) {
    return null
  }

  const completion = calculateCompletion()
  const isProfileComplete = completion === 100

  return (
    <EngineerLayout>
      {/* Profile Container */}
      <div className="max-w-2xl mx-auto px-6 py-8">
        {isProfileComplete && (
          <div className="mb-6 p-4 bg-green-100 border border-green-400 text-green-700 rounded-lg">
            {t('profile.profileComplete')}
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-md p-8">
          {/* Profile Header with Photo */}
          <div className="flex flex-col md:flex-row gap-6 items-start mb-8">
            {/* Profile Photo */}
            <div className="flex-shrink-0">
              {(user.profilePicture || user.photoFile) ? (
                <img 
                  src={user.profilePicture || user.photoFile || "/placeholder.svg"} 
                  alt={`${user.firstName || user.first_name} ${user.lastName || user.last_name}`}
                  className="w-32 h-32 rounded-full object-cover border-4 border-teal-100 shadow-lg"
                />
              ) : (
                <div className="w-32 h-32 rounded-full bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center text-4xl font-bold text-white border-4 border-teal-100 shadow-lg">
                  {(user.firstName || user.first_name || '').charAt(0)}
                  {(user.lastName || user.last_name || '').charAt(0)}
                </div>
              )}
            </div>
            
            {/* Basic Info */}
            <div className="flex-1">
              <div className="flex justify-between items-start">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">{user.firstName || user.first_name} {user.lastName || user.last_name}</h1>
                  {user.title && <p className="text-lg text-teal-600 font-medium mt-1">{user.title}</p>}
                  <p className="text-gray-600 mt-1">{user.email}</p>
                  <div className="flex items-center gap-4 text-sm text-gray-500 mt-2">
                    <div className="flex items-center gap-1">
                      <Globe className="h-4 w-4" />
                      <span>{user.country}</span>
                    </div>
                    {(user.createdAt || user.created_at) && (
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        <span>Joined {new Date(user.createdAt || user.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} at {new Date(user.createdAt || user.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })}</span>
                      </div>
                    )}
                  </div>
                </div>
                {!editing && (
                    <button
                    onClick={() => setEditing(true)}
                    className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors font-medium"
                  >
                    {t('profile.editButton')}
                  </button>
                )}
              </div>
              
              {/* Quick Stats */}
              {user.experience && (
                <div className="flex items-center gap-2 mt-3 text-gray-600">
                  <Briefcase className="h-4 w-4" />
                  <span>{user.experience} experience</span>
                </div>
              )}
            </div>
          </div>
          
          {/* CV Download Section */}
          {(user.cv || user.cvFile) && (
            <div className="mb-6 p-4 bg-slate-50 rounded-lg border border-slate-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="bg-teal-100 p-2 rounded-lg">
                    <FileText className="h-6 w-6 text-teal-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">CV/Resume</p>
                    <p className="text-sm text-gray-500">{user.cvFileName || 'Uploaded document'}</p>
                  </div>
                </div>
                <a 
                  href={user.cv || user.cvFile} 
                  download={`${user.firstName || user.first_name}_${user.lastName || user.last_name}_CV`}
                  className="flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors font-medium"
                >
                  <Download className="h-4 w-4" />
                  Download
                </a>
              </div>
            </div>
          )}

          {/* Engineer Profile Section */}
          {user.role === 'engineer' && (
            <div className="space-y-6">
              {editing ? (
                <>
                  <div>
                    <label className="block font-medium mb-2">{t('profile.bio')}</label>
                    <textarea
                      value={formData.bio}
                      onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                      rows={4}
                      placeholder={t('profile.bioPlaceholder')}
                    />
                  </div>

                  <div>
                    <label className="block font-medium mb-2">{t('profile.skills')} ({t('profile.skillsPlaceholder')})</label>
                    <input
                      type="text"
                      value={formData.skills}
                      onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                      placeholder={t('profile.skillsPlaceholder')}
                    />
                  </div>

                  <div>
                    <label className="block font-medium mb-2">{t('profile.experience')}</label>
                    <select
                      value={formData.experience_years}
                      onChange={(e) => setFormData({ ...formData, experience_years: Number(e.target.value) })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600 appearance-none cursor-pointer bg-white"
                    >
                      <option value={0}>Select years</option>
                      <option value={1}>1 year</option>
                      <option value={2}>2 years</option>
                      <option value={3}>3 years</option>
                      <option value={4}>4 years</option>
                      <option value={5}>5 years</option>
                      <option value={6}>6-7 years</option>
                      <option value={8}>8-10 years</option>
                      <option value={11}>11-15 years</option>
                      <option value={16}>15+ years</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-medium mb-2">{t('profile.hourlyRate')}</label>
                    <div className="flex items-center gap-2">
                      <span className="text-gray-600">$</span>
                      <input
                        type="number"
                        value={formData.hourly_rate}
                        onChange={(e) => setFormData({ ...formData, hourly_rate: e.target.value })}
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                        placeholder="50"
                        min="0"
                      />
                      <span className="text-gray-600">/hr</span>
                    </div>
                  </div>

                  <div>
                    <label className="block font-medium mb-2">{t('profile.portfolio')}</label>
                    <input
                      type="url"
                      value={formData.portfolio_url}
                      onChange={(e) => setFormData({ ...formData, portfolio_url: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-600"
                      placeholder="https://yourportfolio.com"
                    />
                  </div>

                  <div className="flex gap-3 pt-4">
                    <button
                      onClick={handleSaveProfile}
                      className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
                    >
                      {t('profile.saveChanges')}
                    </button>
                    <button
                      onClick={() => setEditing(false)}
                      className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                    >
                      {t('profile.cancel')}
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">{t('profile.bio')}</h3>
                    <p className="text-gray-700">{formData.bio || t('profile.bioPlaceholder')}</p>
                  </div>

                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">{t('profile.skills')}</h3>
                    <div className="flex flex-wrap gap-2">
                      {formData.skills && formData.skills.trim() ? (
                        formData.skills.split(',').map((skill, i) => (
                          <span key={i} className="px-3 py-1 bg-red-50 text-red-700 rounded-full text-sm font-medium">
                            {skill.trim()}
                          </span>
                        ))
                      ) : (
                        <p className="text-gray-700">{t('profile.skillsPlaceholder')}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-2">{t('profile.experience')}</h3>
                      <p className="text-gray-700">{formData.experience_years} years</p>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 mb-2">{t('profile.hourlyRate')}</h3>
                      <p className="text-gray-700">{formData.hourly_rate ? `$${formData.hourly_rate}/hr` : 'Not specified'}</p>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">{t('profile.portfolio')}</h3>
                    {formData.portfolio_url ? (
                      <a href={formData.portfolio_url} target="_blank" rel="noopener noreferrer" className="text-red-600 hover:text-red-700 hover:underline">
                        {formData.portfolio_url}
                      </a>
                    ) : (
                      <p className="text-gray-700">{t('profile.portfolioPlaceholder', 'Add your portfolio link')}</p>
                    )}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </EngineerLayout>
  )
}
