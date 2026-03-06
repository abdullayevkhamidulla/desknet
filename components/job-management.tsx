'use client'

import { useState, useEffect } from 'react'
import { Trash2, Edit2, Eye, FileText } from 'lucide-react'

interface Job {
  id: string
  recruiterId: string
  recruiterName: string
  title: string
  description: string
  budget?: number
  skills: string[]
  duration: string
  status: 'active' | 'closed' | 'archived'
  createdAt: string
  applicationsCount?: number
  applicants?: Application[]
}

interface Application {
  id: string
  jobId: string
  applicantId: string
  applicantName: string
  applicantEmail?: string
  appliedAt: string
  status: 'pending' | 'reviewing' | 'accepted' | 'rejected'
  coverLetter?: string
}

interface JobManagementProps {
  recruiterId: string
}

export default function JobManagement({ recruiterId }: JobManagementProps) {
  const [jobs, setJobs] = useState<Job[]>([])
  const [selectedJob, setSelectedJob] = useState<Job | null>(null)
  const [applications, setApplications] = useState<Application[]>([])
  const [editingJob, setEditingJob] = useState<Job | null>(null)
  const [loading, setLoading] = useState(true)
  const [showApplications, setShowApplications] = useState(false)

  useEffect(() => {
    loadJobs()
  }, [recruiterId])

  const loadJobs = () => {
    try {
      const allJobs = JSON.parse(localStorage.getItem('jobs') || '[]')
      const recruiterJobs = allJobs.filter((job: Job) => job.recruiterId === recruiterId)
      
      const jobsWithApplications = recruiterJobs.map((job: Job) => {
        const jobApplications = JSON.parse(localStorage.getItem(`applications_${job.id}`) || '[]')
        return {
          ...job,
          applicationsCount: jobApplications.length,
          applicants: jobApplications,
        }
      })
      
      setJobs(jobsWithApplications)
      setLoading(false)
    } catch (error) {
      console.error('[v0] Error loading jobs:', error)
      setLoading(false)
    }
  }

  const handleDeleteJob = (jobId: string) => {
    if (confirm('Are you sure you want to delete this job posting?')) {
      const allJobs = JSON.parse(localStorage.getItem('jobs') || '[]')
      const updatedJobs = allJobs.filter((job: Job) => job.id !== jobId)
      localStorage.setItem('jobs', JSON.stringify(updatedJobs))
      localStorage.removeItem(`applications_${jobId}`)
      loadJobs()
      setSelectedJob(null)
    }
  }

  const handleUpdateJobStatus = (jobId: string, newStatus: 'active' | 'closed' | 'archived') => {
    const allJobs = JSON.parse(localStorage.getItem('jobs') || '[]')
    const updatedJobs = allJobs.map((job: Job) =>
      job.id === jobId ? { ...job, status: newStatus } : job
    )
    localStorage.setItem('jobs', JSON.stringify(updatedJobs))
    loadJobs()
  }

  const handleUpdateApplicationStatus = (jobId: string, applicationId: string, status: 'pending' | 'reviewing' | 'accepted' | 'rejected') => {
    const jobApplications = JSON.parse(localStorage.getItem(`applications_${jobId}`) || '[]')
    const updatedApplications = jobApplications.map((app: Application) =>
      app.id === applicationId ? { ...app, status } : app
    )
    localStorage.setItem(`applications_${jobId}`, JSON.stringify(updatedApplications))
    loadJobs()
    if (selectedJob) {
      setSelectedJob({ ...selectedJob, applicants: updatedApplications })
    }
  }

  if (loading) {
    return <div className="p-8 text-center text-slate-600">Loading...</div>
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
      {/* Jobs List */}
      <div className="lg:col-span-1 border-r border-slate-200 overflow-y-auto">
        <div className="p-6 border-b border-slate-200 sticky top-0 bg-white">
          <h2 className="text-xl font-bold text-slate-900">Your Job Listings</h2>
          <p className="text-sm text-slate-600 mt-1">{jobs.length} total jobs</p>
        </div>

        <div className="divide-y divide-slate-200">
          {jobs.length === 0 ? (
            <div className="p-6 text-center text-slate-600">
              <p>No job postings yet.</p>
              <a href="/post-job" className="text-sky-500 hover:text-sky-600 font-semibold mt-2 block">
                Post your first job
              </a>
            </div>
          ) : (
            jobs.map((job) => (
              <button
                key={job.id}
                onClick={() => {
                  setSelectedJob(job)
                  setShowApplications(false)
                }}
                className={`w-full text-left p-4 hover:bg-slate-50 transition-colors ${
                  selectedJob?.id === job.id ? 'bg-sky-50 border-l-4 border-l-sky-500' : ''
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-semibold text-slate-900 text-sm">{job.title}</h3>
                  <span
                    className={`px-2 py-1 rounded text-xs font-semibold ${
                      job.status === 'active'
                        ? 'bg-emerald-100 text-emerald-800'
                        : job.status === 'closed'
                        ? 'bg-slate-100 text-slate-800'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {job.status}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mb-2 line-clamp-2">{job.description}</p>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">
                    {job.applicationsCount || 0} applications
                  </span>
                  <span className="text-slate-500">
                    {new Date(job.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Job Details */}
      {selectedJob ? (
        <div className="lg:col-span-2 flex flex-col">
          {!showApplications ? (
            <>
              {/* Job Header */}
              <div className="p-6 border-b border-slate-200 bg-gradient-to-r from-sky-50 to-blue-50">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h1 className="text-2xl font-bold text-slate-900">{selectedJob.title}</h1>
                    <p className="text-slate-600 mt-1">{selectedJob.recruiterName}</p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-semibold ${
                      selectedJob.status === 'active'
                        ? 'bg-emerald-100 text-emerald-800'
                        : selectedJob.status === 'closed'
                        ? 'bg-slate-100 text-slate-800'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {selectedJob.status}
                  </span>
                </div>

                <div className="flex flex-wrap gap-4 mt-4">
                  {selectedJob.budget && (
                    <div>
                      <p className="text-sm text-slate-600">Budget</p>
                      <p className="font-semibold text-slate-900">${selectedJob.budget}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-sm text-slate-600">Duration</p>
                    <p className="font-semibold text-slate-900">{selectedJob.duration}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-600">Applications</p>
                    <p className="font-semibold text-slate-900">{selectedJob.applicationsCount || 0}</p>
                  </div>
                </div>
              </div>

              {/* Job Body */}
              <div className="flex-1 overflow-y-auto p-6">
                <div className="mb-6">
                  <h2 className="text-lg font-semibold text-slate-900 mb-3">Job Description</h2>
                  <p className="text-slate-700 whitespace-pre-wrap">{selectedJob.description}</p>
                </div>

                <div className="mb-6">
                  <h2 className="text-lg font-semibold text-slate-900 mb-3">Required Skills</h2>
                  <div className="flex flex-wrap gap-2">
                    {selectedJob.skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-3 py-1 bg-sky-100 text-sky-800 rounded-full text-sm font-medium"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mb-6">
                  <h2 className="text-lg font-semibold text-slate-900 mb-3">Posted</h2>
                  <p className="text-slate-600">
                    {new Date(selectedJob.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                </div>
              </div>

              {/* Job Actions */}
              <div className="p-6 border-t border-slate-200 bg-slate-50 flex gap-3">
                <button
                  onClick={() => setShowApplications(true)}
                  className="flex-1 px-4 py-2 bg-sky-500 text-white font-semibold rounded-lg hover:bg-sky-600 transition-colors flex items-center justify-center gap-2"
                >
                  <Eye size={18} />
                  View Applications ({selectedJob.applicationsCount || 0})
                </button>
                <button
                  onClick={() => {
                    if (selectedJob.status === 'active') {
                      handleUpdateJobStatus(selectedJob.id, 'closed')
                    } else {
                      handleUpdateJobStatus(selectedJob.id, 'active')
                    }
                  }}
                  className="flex-1 px-4 py-2 border border-slate-300 text-slate-900 font-semibold rounded-lg hover:bg-slate-100 transition-colors"
                >
                  {selectedJob.status === 'active' ? 'Close Job' : 'Reopen Job'}
                </button>
                <button
                  onClick={() => handleDeleteJob(selectedJob.id)}
                  className="px-4 py-2 border border-red-300 text-red-600 font-semibold rounded-lg hover:bg-red-50 transition-colors"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </>
          ) : (
            <>
              {/* Applications List */}
              <div className="p-6 border-b border-slate-200 bg-gradient-to-r from-sky-50 to-blue-50 flex items-center gap-4">
                <button
                  onClick={() => setShowApplications(false)}
                  className="text-sky-600 hover:text-sky-700 font-semibold"
                >
                  ← Back to Job
                </button>
                <h2 className="text-xl font-bold text-slate-900">
                  Applications for {selectedJob.title}
                </h2>
              </div>

              <div className="flex-1 overflow-y-auto">
                {!selectedJob.applicants || selectedJob.applicants.length === 0 ? (
                  <div className="p-8 text-center text-slate-600">
                    <FileText size={48} className="mx-auto mb-4 text-slate-400" />
                    <p>No applications yet</p>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-200">
                    {selectedJob.applicants.map((application) => (
                      <div key={application.id} className="p-6 hover:bg-slate-50 transition-colors">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h3 className="font-semibold text-slate-900">{application.applicantName}</h3>
                            {application.applicantEmail && (
                              <p className="text-sm text-slate-600">{application.applicantEmail}</p>
                            )}
                          </div>
                          <span
                            className={`px-3 py-1 rounded-full text-sm font-semibold ${
                              application.status === 'pending'
                                ? 'bg-yellow-100 text-yellow-800'
                                : application.status === 'reviewing'
                                ? 'bg-blue-100 text-blue-800'
                                : application.status === 'accepted'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-red-100 text-red-800'
                            }`}
                          >
                            {application.status}
                          </span>
                        </div>

                        {application.coverLetter && (
                          <p className="text-sm text-slate-700 mb-4 p-3 bg-slate-50 rounded">
                            {application.coverLetter}
                          </p>
                        )}

                        <div className="flex gap-2">
                          <button
                            onClick={() =>
                              handleUpdateApplicationStatus(
                                selectedJob.id,
                                application.id,
                                'reviewing'
                              )
                            }
                            className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors"
                          >
                            Review
                          </button>
                          <button
                            onClick={() =>
                              handleUpdateApplicationStatus(
                                selectedJob.id,
                                application.id,
                                'accepted'
                              )
                            }
                            className="px-3 py-1 text-sm bg-emerald-100 text-emerald-700 rounded hover:bg-emerald-200 transition-colors"
                          >
                            Accept
                          </button>
                          <button
                            onClick={() =>
                              handleUpdateApplicationStatus(
                                selectedJob.id,
                                application.id,
                                'rejected'
                              )
                            }
                            className="px-3 py-1 text-sm bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors"
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      ) : (
        <div className="lg:col-span-2 flex items-center justify-center bg-slate-50">
          <div className="text-center text-slate-600">
            <p className="text-lg font-semibold mb-2">Select a job to view details</p>
            <p className="text-sm">Choose a job from the list to manage applications</p>
          </div>
        </div>
      )}
    </div>
  )
}
