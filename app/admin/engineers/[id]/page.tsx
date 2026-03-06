'use client'

import Link from 'next/link'
import { ArrowLeft, Mail, MapPin, Phone, Briefcase, Code, Calendar, DollarSign, Download, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'

export default function EngineerDetailPage() {
  const router = useRouter()
  const params = useParams()
  const engineerId = params?.id as string
  
  const [engineer, setEngineer] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)
  const [profilePictureUrl, setProfilePictureUrl] = useState<string | null>(null)

  useEffect(() => {
    const currentUserData = localStorage.getItem('currentUser')
    if (!currentUserData) {
      router.push('/login')
      return
    }

    const userData = JSON.parse(currentUserData)
    
    // Only admins can view engineer details
    if (userData.role !== 'admin') {
      router.push('/dashboard')
      return
    }

    setIsAdmin(true)
    loadEngineerData()
  }, [engineerId, router])

  const loadEngineerData = async () => {
    try {
      // First try to fetch from API (database)
      const response = await fetch('/api/engineers')
      if (response.ok) {
        const data = await response.json()
        const engineers = data.engineers || []
        const foundEngineer = engineers.find((u: any) => String(u.id) === String(engineerId))
        if (foundEngineer) {
          // Normalize the data structure
          const normalizedEngineer = {
            ...foundEngineer,
            // Handle different field name conventions
            cv: foundEngineer.cv_file || foundEngineer.cv || null,
            profilePicture: foundEngineer.photo_file || foundEngineer.profilePicture || null,
            firstName: foundEngineer.first_name || foundEngineer.firstName,
            lastName: foundEngineer.last_name || foundEngineer.lastName,
            hourlyRate: foundEngineer.hourly_rate || foundEngineer.hourlyRate,
            halfDayRate: foundEngineer.half_day_rate || foundEngineer.halfDayRate,
            fullDayRate: foundEngineer.full_day_rate || foundEngineer.fullDayRate,
            profileSetupComplete: foundEngineer.profile_setup_complete || foundEngineer.profileSetupComplete,
          }
          setEngineer(normalizedEngineer)
          if (normalizedEngineer.profilePicture) {
            setProfilePictureUrl(normalizedEngineer.profilePicture)
          }
          setLoading(false)
          return
        }
      }
    } catch (error) {
      console.error('[v0] Error fetching from API:', error)
    }

    // Fallback to localStorage
    const usersData = localStorage.getItem('users')
    if (usersData) {
      const allUsers = JSON.parse(usersData)
      const foundEngineer = allUsers.find((u: any) => String(u.id) === String(engineerId))
      if (foundEngineer) {
        setEngineer(foundEngineer)
        // Check multiple possible field names for profile picture
        const profilePic = foundEngineer.profilePicture || foundEngineer.photo_file || null
        if (profilePic) {
          setProfilePictureUrl(profilePic)
        }
      }
    }
    setLoading(false)
  }

  // Get CV data from multiple possible field names
  const getCV = () => {
    return engineer?.cv || engineer?.cv_file || null
  }

  const handleDownloadCV = () => {
    const cvData = getCV()
    if (!cvData) {
      alert('No CV available to download')
      return
    }

    try {
      const fileName = engineer.cvFileName || engineer.cv_file_name || `${engineer.firstName || engineer.first_name}-${engineer.lastName || engineer.last_name}-CV.pdf`
      
      // If it's a data URL (base64)
      if (cvData.startsWith('data:')) {
        const link = document.createElement('a')
        link.href = cvData
        link.download = fileName
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
      } else if (cvData.startsWith('http')) {
        // If it's a URL, open in new tab
        window.open(cvData, '_blank')
      } else {
        // If it's base64 without data URL prefix
        try {
          const byteCharacters = atob(cvData.split(',')[1] || cvData)
          const byteNumbers = new Array(byteCharacters.length)
          for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i)
          }
          const byteArray = new Uint8Array(byteNumbers)
          const blob = new Blob([byteArray], { type: 'application/pdf' })

          const url = window.URL.createObjectURL(blob)
          const link = document.createElement('a')
          link.href = url
          link.download = fileName
          document.body.appendChild(link)
          link.click()
          window.URL.revokeObjectURL(url)
          document.body.removeChild(link)
        } catch {
          // If base64 decoding fails, try as direct download
          const link = document.createElement('a')
          link.href = cvData
          link.download = fileName
          document.body.appendChild(link)
          link.click()
          document.body.removeChild(link)
        }
      }
    } catch (error) {
      console.error('[v0] Error downloading CV:', error)
      alert('Failed to download CV. The file may be corrupted.')
    }
  }

  const handleDeleteUser = async () => {
    if (!confirm(`Are you sure you want to delete ${engineer.firstName} ${engineer.lastName}? This action cannot be undone.`)) {
      return
    }

    try {
      // Delete from database via API
      await fetch(`/api/engineers/${engineer.id}`, {
        method: 'DELETE'
      })
    } catch (error) {
      console.error('[v0] Error deleting from database:', error)
    }

    // Also delete from localStorage users array
    const usersData = localStorage.getItem('users')
    if (usersData) {
      const allUsers = JSON.parse(usersData)
      const filteredUsers = allUsers.filter((u: any) => String(u.id) !== String(engineer.id))
      localStorage.setItem('users', JSON.stringify(filteredUsers))
    }

    // Delete if they're the current user in a session
    const currentUser = localStorage.getItem('currentUser')
    if (currentUser) {
      const currentUserData = JSON.parse(currentUser)
      if (String(currentUserData.id) === String(engineer.id)) {
        localStorage.removeItem('currentUser')
      }
    }

    alert('User deleted successfully')
    router.push('/admin/engineers')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-6xl mx-auto px-6 py-8">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-6xl mx-auto px-6 py-8">
          <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-6 text-destructive">
            You don't have permission to view this page.
          </div>
        </div>
      </div>
    )
  }

  if (!engineer) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-6xl mx-auto px-6 py-8">
          <Link href="/admin/engineers" className="flex items-center gap-2 text-primary hover:text-primary/80 mb-8">
            <ArrowLeft size={20} />
            Back to Engineers
          </Link>
          <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-6 text-destructive">Engineer not found</div>
        </div>
      </div>
    )
  }

  const hasCV = !!(engineer.cv || engineer.cv_file)
  const profileComplete = engineer.profileSetupComplete || engineer.profile_setup_complete

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border">
        <div className="max-w-6xl mx-auto px-6 py-6">
          <Link href="/admin/engineers" className="flex items-center gap-2 text-primary hover:text-primary/80 mb-4">
            <ArrowLeft size={20} />
            Back to Engineers
          </Link>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Sidebar - Profile Card */}
          <div className="lg:col-span-1">
            <div className="bg-card rounded-lg border border-border p-8 text-center sticky top-6">
              {/* Profile Picture */}
              {profilePictureUrl ? (
                <img 
                  src={profilePictureUrl || "/placeholder.svg"} 
                  alt={`${engineer.firstName} ${engineer.lastName}`}
                  className="w-24 h-24 rounded-full object-cover border-4 border-border mx-auto mb-4"
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-muted mx-auto mb-4 flex items-center justify-center">
                  <span className="text-muted-foreground">No Photo</span>
                </div>
              )}

              {/* Name */}
              <h2 className="text-2xl font-bold text-foreground mb-1">
                {engineer.firstName} {engineer.lastName}
              </h2>
              <p className="text-muted-foreground text-sm mb-6">{engineer.email}</p>
              <p className="text-muted-foreground font-medium mb-6">{engineer.country}</p>

              {/* Status Cards */}
              <div className="space-y-3 mb-6">
                <div className="bg-muted rounded-lg p-4">
                  <p className="text-xs text-muted-foreground mb-1 uppercase font-semibold">Profile Status</p>
                  <p className={`font-bold ${profileComplete ? 'text-green-400' : 'text-orange-400'}`}>
                    {profileComplete ? 'Complete' : 'Incomplete'}
                  </p>
                </div>
                <div className="bg-muted rounded-lg p-4">
                  <p className="text-xs text-muted-foreground mb-1 uppercase font-semibold">CV Status</p>
                  <p className={`font-bold ${hasCV ? 'text-green-400' : 'text-red-400'}`}>
                    {hasCV ? 'Uploaded' : 'Not Uploaded'}
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-3">
                <Link href={`/profile/${engineer.id}`}>
                  <button className="w-full bg-primary text-primary-foreground py-3 rounded-lg font-medium hover:bg-primary/90 transition-colors">
                    See Full Profile
                  </button>
                </Link>
                <button
                  onClick={handleDownloadCV}
                  disabled={!hasCV}
                  className={`w-full flex items-center justify-center gap-2 py-3 rounded-lg font-medium transition-colors ${
                    hasCV 
                      ? 'bg-muted text-foreground hover:bg-muted/80' 
                      : 'bg-muted text-muted-foreground cursor-not-allowed'
                  }`}
                >
                  <Download size={18} />
                  Download CV
                </button>
                <button
                  onClick={handleDeleteUser}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-lg font-medium text-destructive hover:bg-destructive/10 transition-colors"
                >
                  <Trash2 size={18} />
                  Delete User
                </button>
              </div>
            </div>
          </div>

          {/* Right Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Information */}
            <div className="bg-card rounded-lg border border-border p-6">
              <h3 className="text-xl font-bold text-foreground mb-6">Basic Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Email</p>
                  <p className="font-semibold text-foreground">{engineer.email}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Phone</p>
                  <p className="font-semibold text-foreground">{engineer.phone || '-'}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Country</p>
                  <p className="font-semibold text-foreground">{engineer.country || '-'}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Date of Birth</p>
                  <p className="font-semibold text-foreground">{engineer.dateOfBirth || engineer.date_of_birth || '-'}</p>
                </div>
              </div>
            </div>

            {/* Professional Details */}
            <div className="bg-card rounded-lg border border-border p-6">
              <h3 className="text-xl font-bold text-foreground mb-6">Professional Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Specialization</p>
                  <p className="font-semibold text-foreground">{engineer.specialization || '-'}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Years of Experience</p>
                  <p className="font-semibold text-foreground">{engineer.experience || '-'} years</p>
                </div>
              </div>
            </div>

            {/* Rates */}
            <div className="bg-card rounded-lg border border-border p-6">
              <h3 className="text-xl font-bold text-foreground mb-6">Rates</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-primary/10 p-4 rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">Hourly Rate</p>
                  <p className="text-2xl font-bold text-primary">${engineer.hourlyRate || '-'}</p>
                </div>
                <div className="bg-accent/10 p-4 rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">Half Day Rate</p>
                  <p className="text-2xl font-bold text-accent">${engineer.halfDayRate || '-'}</p>
                </div>
                <div className="bg-green-500/10 p-4 rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">Full Day Rate</p>
                  <p className="text-2xl font-bold text-green-400">${engineer.fullDayRate || '-'}</p>
                </div>
              </div>
            </div>

            {/* Skills */}
            {engineer.skills && engineer.skills.length > 0 && (
              <div className="bg-card rounded-lg border border-border p-6">
                <h3 className="text-xl font-bold text-foreground mb-4">Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {(Array.isArray(engineer.skills) ? engineer.skills : engineer.skills.split(',')).map((skill: string, idx: number) => (
                    <span key={idx} className="px-4 py-2 bg-primary/10 text-primary rounded-full font-medium text-sm">
                      {typeof skill === 'string' ? skill.trim() : skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Languages */}
            {engineer.languages && engineer.languages.length > 0 && (
              <div className="bg-card rounded-lg border border-border p-6">
                <h3 className="text-xl font-bold text-foreground mb-4">Languages</h3>
                <div className="space-y-3">
                  {engineer.languages.map((lang: any, idx: number) => (
                    <div key={idx} className="flex items-center justify-between bg-muted p-3 rounded">
                      <p className="font-medium text-foreground">{lang.language}</p>
                      <span className="px-3 py-1 bg-accent/10 text-accent rounded-full text-sm font-medium">{lang.level}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* CV Details */}
            {hasCV && (
              <div className="bg-card rounded-lg border border-border p-6">
                <h3 className="text-xl font-bold text-foreground mb-4">CV Document</h3>
                <div className="bg-muted p-4 rounded-lg mb-4">
                  <p className="text-sm text-muted-foreground mb-1">Filename</p>
                  <p className="font-semibold text-foreground break-all">{engineer.cvFileName || 'CV.pdf'}</p>
                </div>
                <button
                  onClick={handleDownloadCV}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-accent text-accent-foreground rounded-lg hover:bg-accent/90 transition-colors font-medium"
                >
                  <Download size={20} />
                  Download CV
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
