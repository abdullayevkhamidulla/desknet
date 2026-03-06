'use client'

import React from 'react'
import { useEffect, useState } from 'react'
import EngineerLayout from '@/components/engineer-layout'
import { DollarSign, Calendar, Search, X } from 'lucide-react'
import { MdAttachMoney } from 'react-icons/md'
import { useEngineerPortalTranslation } from '@/hooks/useEngineerPortalTranslation'

interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  role: string
  country: string
  profilePicture?: string
}

interface Job {
  id: string
  recruiterId: string
  recruiterName: string
  title: string
  description: string
  budget: number | null
  skills: string[]
  duration: string
  status: string
  createdAt: string
}

export default function JobsPage() {
  const { t } = useEngineerPortalTranslation()
  const [user, setUser] = useState<User | null>(null)
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [filteredJobs, setFilteredJobs] = useState<Job[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedSkillFilter, setSelectedSkillFilter] = useState('')
  const [selectedJob, setSelectedJob] = useState<Job | null>(null)
  const [applyingJobId, setApplyingJobId] = useState<string | null>(null)
  const [coverLetter, setCoverLetter] = useState('')
  const [allSkills, setAllSkills] = useState<string[]>([])

  const getAllSkills = () => {
    return allSkills;
  }

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    filterJobs()
  }, [jobs, searchTerm, selectedSkillFilter])

  const loadData = () => {
    try {
      const currentUserData = localStorage.getItem('currentUser')
      if (currentUserData) {
        const userData = JSON.parse(currentUserData)
        if (userData.role !== 'engineer') {
          window.location.href = '/post-job'
          return
        }
        setUser(userData)
      } else {
        window.location.href = '/login'
        return
      }

      const jobsData = JSON.parse(localStorage.getItem('jobs') || '[]')
      setJobs(jobsData)
      
      // Extract all skills
      const skills = new Set<string>()
      jobsData.forEach((job: Job) => {
        job.skills.forEach((skill) => skills.add(skill))
      })
      setAllSkills(Array.from(skills).sort())
    } catch (error) {
      console.error('[v0] Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  const filterJobs = () => {
    let filtered = jobs.filter((job) => job.status === 'active')

    if (searchTerm) {
      filtered = filtered.filter(
        (job) =>
          job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          job.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
          job.recruiterName.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    if (selectedSkillFilter) {
      filtered = filtered.filter((job) =>
        job.skills.includes(selectedSkillFilter)
      )
    }

    setFilteredJobs(filtered)
  }

  const handleApply = (jobId: string) => {
    if (!user) {
      window.location.href = '/login'
      return
    }

    const applications = JSON.parse(localStorage.getItem(`applications_${jobId}`) || '[]')
    
    // Check if user already applied
    const alreadyApplied = applications.some(
      (app: any) => app.applicantId === user.id
    )
    if (alreadyApplied) {
      alert('You have already applied for this job')
      return
    }

    const newApplication = {
      id: `app-${Date.now()}`,
      jobId,
      applicantId: user.id,
      applicantName: `${user.firstName} ${user.lastName}`,
      applicantEmail: user.email,
      appliedAt: new Date().toISOString(),
      status: 'pending',
      coverLetter: coverLetter.trim(),
    }

    applications.push(newApplication)
    localStorage.setItem(`applications_${jobId}`, JSON.stringify(applications))
    
    alert('Application submitted successfully!')
    setApplyingJobId(null)
    setCoverLetter('')
  }



  if (loading) {
    return <div className="flex items-center justify-center h-screen bg-background text-foreground">Loading...</div>
  }

  if (!user) {
    return <div className="flex items-center justify-center h-screen bg-background text-foreground">Redirecting...</div>
  }

  return (
    <EngineerLayout>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <p className="text-primary text-sm font-medium tracking-wider uppercase mb-2">{t('jobs.filterBySkill').split(' ')[0].replace('Filter by', '').toUpperCase() || 'Opportunities'}</p>
          <h1 className="text-4xl font-bold text-foreground mb-2">{t('jobs.title').split(' ')[0]} <span className="gradient-text">{t('jobs.title').split(' ')[1]}</span></h1>
          <p className="text-muted-foreground">{filteredJobs.length} {t('jobs.noJobsFound').split(' ')[0].toLowerCase()} available</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1">
            <div className="glass rounded-xl border border-border p-6 sticky top-20">
              <h3 className="font-semibold text-foreground mb-4">{t('jobs.filterBySkill').split(' ')[0]}</h3>
              <div className="relative mb-6">
                <Search size={18} className="absolute left-3 top-3 text-muted-foreground" />
                <input
                  type="text"
                  placeholder={t('jobs.searchPlaceholder')}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-muted border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary text-foreground placeholder:text-muted-foreground transition-all"
                />
              </div>

              <h3 className="font-semibold text-foreground mb-3">{t('jobs.skills')}</h3>
              <div className="space-y-2">
                <label className="flex items-center gap-2 cursor-pointer hover:bg-muted p-2 rounded-lg transition-colors">
                  <input
                    type="radio"
                    checked={selectedSkillFilter === ''}
                    onChange={() => setSelectedSkillFilter('')}
                    className="w-4 h-4 text-primary accent-primary"
                  />
                  <span className="text-sm text-muted-foreground">{t('jobs.allSkills')}</span>
                </label>
                {allSkills.map((skill) => (
                  <label key={skill} className="flex items-center gap-2 cursor-pointer hover:bg-muted p-2 rounded-lg transition-colors">
                    <input
                      type="radio"
                      checked={selectedSkillFilter === skill}
                      onChange={() => setSelectedSkillFilter(skill)}
                      className="w-4 h-4 text-primary accent-primary"
                    />
                    <span className="text-sm text-muted-foreground">{skill}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Jobs List */}
          <div className="lg:col-span-3">
            {filteredJobs.length === 0 ? (
              <div className="glass rounded-xl border border-border p-12 text-center">
                <p className="text-muted-foreground mb-4">{t('jobs.noJobsFound')}</p>
                <button
                  onClick={() => {
                    setSearchTerm('')
                    setSelectedSkillFilter('')
                  }}
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                >
                  {t('profile.cancel', 'Clear Filters')}
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredJobs.map((job) => (
                  <div
                    key={job.id}
                    className="glass rounded-xl border border-border p-6 hover:border-primary/50 transition-all card-hover"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h2 className="text-xl font-bold text-foreground">{job.title}</h2>
                        <p className="text-sm text-muted-foreground mt-1">{job.recruiterName}</p>
                      </div>
                      <button
                        onClick={() => {
                          setSelectedJob(job)
                          setApplyingJobId(null)
                        }}
                        className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors whitespace-nowrap"
                      >
                        {t('profile.viewButton')}
                      </button>
                    </div>

                    <p className="text-muted-foreground mb-4 line-clamp-2">{job.description}</p>

                    <div className="flex flex-wrap gap-4 mb-4">
                      {job.budget && (
                        <div className="flex items-center gap-2 text-primary">
                          <DollarSign size={16} />
                          <span className="text-sm font-semibold">${job.budget.toLocaleString()}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Calendar size={16} />
                        <span className="text-sm font-semibold">{job.duration}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {job.skills.map((skill) => (
                        <span
                          key={skill}
                          className="px-3 py-1 bg-primary/10 text-primary rounded-full text-xs font-medium"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Job Details Modal */}
        {selectedJob && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="glass rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-border">
              <div className="p-6 border-b border-border sticky top-0 bg-card/95 backdrop-blur-sm">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="text-2xl font-bold text-foreground">{selectedJob.title}</h2>
                    <p className="text-muted-foreground mt-1">{selectedJob.recruiterName}</p>
                  </div>
                    <button
                      onClick={() => setSelectedJob(null)}
                      className="text-muted-foreground hover:text-foreground text-2xl font-bold transition-colors"
                      title={t('jobs.close')}
                    >
                      <X size={24} />
                    </button>
                </div>
              </div>

              <div className="p-6">
                <div className="grid grid-cols-2 gap-4 mb-6">
                  {selectedJob.budget && (
                    <div className="glass rounded-xl p-4 border border-border">
                      <p className="text-sm text-muted-foreground">{t('jobs.budget')}</p>
                      <p className="font-bold text-primary text-lg">${selectedJob.budget.toLocaleString()}</p>
                    </div>
                  )}
                  <div className="glass rounded-xl p-4 border border-border">
                    <p className="text-sm text-muted-foreground">{t('jobs.duration')}</p>
                    <p className="font-bold text-foreground text-lg">{selectedJob.duration}</p>
                  </div>
                </div>

                <div className="mb-6">
                  <h3 className="font-bold text-foreground mb-2">{t('jobs.jobDescription')}</h3>
                  <p className="text-muted-foreground whitespace-pre-wrap">{selectedJob.description}</p>
                </div>

                <div className="mb-6">
                  <h3 className="font-bold text-foreground mb-2">{t('jobs.skills')}</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedJob.skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-medium"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {applyingJobId === selectedJob.id ? (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-2">
                        Cover Letter (Optional)
                      </label>
                      <textarea
                        value={coverLetter}
                        onChange={(e) => setCoverLetter(e.target.value)}
                        placeholder="Tell the recruiter why you're a great fit for this role..."
                        className="w-full px-4 py-3 bg-muted border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary text-foreground placeholder:text-muted-foreground resize-none transition-all"
                        rows={4}
                      />
                    </div>
                    <div className="flex gap-3">
                      <button
                        onClick={() => handleApply(selectedJob.id)}
                        className="flex-1 px-6 py-3 bg-accent text-accent-foreground font-bold rounded-xl hover:bg-accent/90 transition-colors"
                      >
                        Submit Application
                      </button>
                      <button
                        onClick={() => {
                          setApplyingJobId(null)
                          setCoverLetter('')
                        }}
                        className="flex-1 px-6 py-3 border border-border text-foreground font-bold rounded-xl hover:bg-muted transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      if (!user) {
                        window.location.href = '/login'
                        return
                      }
                      setApplyingJobId(selectedJob.id)
                    }}
                    className="w-full px-6 py-3 bg-primary text-primary-foreground font-bold rounded-xl hover:bg-primary/90 transition-all glow-teal"
                  >
                    Apply Now
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </EngineerLayout>
  )
}
