'use client'

import { useState } from 'react'
import Link from 'next/link'
import { MapPin, DollarSign, Award, Download, ChevronRight, Star } from 'lucide-react'

interface Engineer {
  id: string
  firstName: string
  lastName: string
  email: string
  title?: string
  skills?: string[]
  hourlyRate?: string
  bio?: string
  country?: string
  profilePicture?: string
  photoFile?: string
  photo_file?: string
  verified?: boolean
}

interface EnhancedEngineerCardProps {
  engineer: Engineer
  onDownloadCV?: (engineer: Engineer) => void
}

// Utility functions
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

export default function EnhancedEngineerCard({
  engineer,
  onDownloadCV
}: EnhancedEngineerCardProps) {
  const [expanded, setExpanded] = useState({
    bio: false,
    skills: false
  })
  const [imageError, setImageError] = useState(false)

  const skills = normalizeSkills(engineer.skills)
  const hasLongBio = (engineer.bio || '').length > 120
  const hasMoreSkills = skills.length > 4

  const toggleBio = () => {
    setExpanded(prev => ({ ...prev, bio: !prev.bio }))
  }

  const toggleSkills = () => {
    setExpanded(prev => ({ ...prev, skills: !prev.skills }))
  }

  const handleImageError = () => {
    console.log('[v0] Image load error for engineer:', engineer.id)
    setImageError(true)
  }

  return (
    <div className="group bg-card border border-border rounded-2xl overflow-hidden card-hover card-shine card-gradient-border transition-all">
      {/* Card Header */}
      <div className="relative p-6 pb-4 card-content-slide">
        {/* Gradient Accent */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary to-accent opacity-80 group-hover:opacity-100 transition-opacity" />

        <div className="flex items-start gap-4">
          {/* Avatar with improved error handling */}
          <div className="relative icon-float">
            {getProfileImage(engineer) && !imageError ? (
              <img
                src={getProfileImage(engineer) || '/placeholder.svg'}
                alt={getEngineerName(engineer)}
                crossOrigin="anonymous"
                onError={handleImageError}
                className="w-16 h-16 rounded-xl object-cover ring-2 ring-border shadow-sm group-hover:shadow-lg group-hover:ring-primary/50 transition-all duration-300"
              />
            ) : (
              <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center ring-2 ring-border shadow-sm group-hover:shadow-lg group-hover:ring-primary/50 transition-all duration-300">
                <span className="text-xl font-bold text-primary">
                  {engineer.firstName?.charAt(0) || 'E'}
                  {engineer.lastName?.charAt(0) || 'E'}
                </span>
              </div>
            )}
            {engineer.verified && (
              <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-accent rounded-full flex items-center justify-center ring-2 ring-card shadow-md">
                <Award size={12} className="text-accent-foreground" />
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold text-foreground truncate">
              {getEngineerName(engineer)}
            </h3>
            <p className="text-primary font-medium text-sm truncate">
              {engineer.title || 'Software Engineer'}
            </p>
            {engineer.country && (
              <div className="flex items-center gap-1 mt-1 text-muted-foreground text-sm">
                <MapPin size={12} />
                <span>{engineer.country}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bio with expandable functionality */}
      <div className="px-6 pb-4">
        <p className={`text-muted-foreground text-sm leading-relaxed transition-all ${
          expanded.bio ? '' : 'line-clamp-2'
        }`}>
          {engineer.bio || 'Experienced engineer ready to take on new challenges.'}
        </p>
        {hasLongBio && (
          <button
            onClick={toggleBio}
            className="text-primary hover:text-primary/80 text-xs font-semibold mt-2 inline-flex items-center gap-1 transition-colors"
            aria-expanded={expanded.bio}
          >
            {expanded.bio ? 'Show less' : 'See more'}
            <ChevronRight
              size={12}
              className={`transition-transform ${expanded.bio ? 'rotate-90' : ''}`}
            />
          </button>
        )}
      </div>

      {/* Skills with expandable functionality */}
      <div className="px-6 pb-4">
        <div className="flex flex-wrap gap-2">
          {skills.slice(
            0,
            expanded.skills ? skills.length : 4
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
            onClick={toggleSkills}
            className="text-primary hover:text-primary/80 text-xs font-semibold mt-2 inline-flex items-center gap-1 transition-colors"
            aria-expanded={expanded.skills}
          >
            {expanded.skills
              ? 'Show less'
              : `+${skills.length - 4} more skills`
            }
            <ChevronRight
              size={12}
              className={`transition-transform ${expanded.skills ? 'rotate-90' : ''}`}
            />
          </button>
        )}
      </div>

      {/* Stats */}
      <div className="px-6 py-4 border-t border-border bg-secondary/30">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            {engineer.hourlyRate && (
              <div className="flex items-center gap-1">
                <DollarSign size={14} className="text-accent" />
                <span className="font-semibold text-foreground">{engineer.hourlyRate}</span>
                <span className="text-muted-foreground text-sm">/hr</span>
              </div>
            )}
          </div>
          {engineer.verified && (
            <span className="text-xs text-accent font-medium flex items-center gap-1">
              <Star size={12} className="fill-accent" />
              Verified
            </span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="p-4 border-t border-border flex gap-3">
        {onDownloadCV && (
          <button
            onClick={() => onDownloadCV(engineer)}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-secondary text-foreground rounded-xl font-medium hover:bg-secondary/80 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-0.5"
            aria-label={`Download CV for ${getEngineerName(engineer)}`}
          >
            <Download size={16} className="group-hover:animate-bounce-gentle" />
            <span>Download CV</span>
          </button>
        )}
        <Link
          href={`/profile/${engineer.id}`}
          className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground rounded-xl font-medium hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/25 transition-all duration-300 transform hover:-translate-y-0.5 btn-ripple"
        >
          <span>View Profile</span>
          <ChevronRight size={16} className="transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </div>
  )
}
