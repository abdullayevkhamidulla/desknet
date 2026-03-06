'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

import {
  Briefcase,
  Building2,
  Users,
  MapPin,
  Mail,
  CheckCircle,
  XCircle,
  Clock,
  ChevronDown,
  ChevronUp,
  Factory,
} from 'lucide-react'

interface ClientJob {
  id: string
  client_id: string
  title: string
  description: string
  skills: string
  budget: string
  duration: string
  status: string
  image_file: string | null
  created_at: string
  company_name: string
  company_email: string
  contact_first_name: string
  contact_last_name: string
  company_size: string
  industry: string
  company_country: string
}

export default function AdminClientJobs() {
  const [jobs, setJobs] = useState<ClientJob[]>([])
  const [loading, setLoading] = useState(true)
  const [expandedJob, setExpandedJob] = useState<string | null>(null)
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all')
  const [updating, setUpdating] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    const userData = localStorage.getItem('currentUser')
    if (!userData) {
      router.push('/login')
      return
    }
    const user = JSON.parse(userData)
    if (user.role !== 'admin') {
      router.push('/login')
      return
    }
    fetchJobs()
  }, [router])

  const fetchJobs = async () => {
    try {
      const res = await fetch('/api/admin/client-jobs')
      const data = await res.json()
      if (data.success) {
        setJobs(data.jobs || [])
      }
    } catch (err) {
      console.error('[v0] Error fetching client jobs:', err)
    } finally {
      setLoading(false)
    }
  }

  const updateJobStatus = async (jobId: string, status: string) => {
    setUpdating(jobId)
    try {
      const res = await fetch('/api/admin/client-jobs', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId, status }),
      })
      const data = await res.json()
      if (data.success) {
        setJobs((prev) =>
          prev.map((j) => (j.id === jobId ? { ...j, status } : j))
        )
      }
    } catch (err) {
      console.error('[v0] Error updating job status:', err)
    } finally {
      setUpdating(null)
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-600/10 text-green-600 rounded-full text-xs font-medium">
            <CheckCircle size={12} />
            Approved
          </span>
        )
      case 'rejected':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 bg-red-600/10 text-red-600 rounded-full text-xs font-medium">
            <XCircle size={12} />
            Rejected
          </span>
        )
      default:
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 bg-yellow-500/10 text-yellow-600 rounded-full text-xs font-medium">
            <Clock size={12} />
            Pending
          </span>
        )
    }
  }

  const filteredJobs = filter === 'all' ? jobs : jobs.filter((j) => j.status === filter)

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-500">Loading client job postings...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <div>
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-1">Client Job Postings</h1>
          <p className="text-gray-500">Review and manage job postings submitted by clients</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
            <p className="text-gray-500 text-sm font-medium mb-1">Total Postings</p>
            <p className="text-3xl font-bold text-gray-900">{jobs.length}</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
            <p className="text-gray-500 text-sm font-medium mb-1">Pending Review</p>
            <p className="text-3xl font-bold text-yellow-600">
              {jobs.filter((j) => j.status === 'pending').length}
            </p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
            <p className="text-gray-500 text-sm font-medium mb-1">Approved</p>
            <p className="text-3xl font-bold text-green-600">
              {jobs.filter((j) => j.status === 'approved').length}
            </p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
            <p className="text-gray-500 text-sm font-medium mb-1">Rejected</p>
            <p className="text-3xl font-bold text-red-600">
              {jobs.filter((j) => j.status === 'rejected').length}
            </p>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-2 mb-6">
          {(['all', 'pending', 'approved', 'rejected'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filter === f
                  ? 'bg-red-600 text-white shadow-md'
                  : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-100'
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
              {f !== 'all' && (
                <span className="ml-1.5 text-xs">
                  ({jobs.filter((j) => f === 'all' || j.status === f).length})
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Jobs List */}
        {filteredJobs.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center shadow-sm">
            <Briefcase size={48} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500 mb-1">No job postings found</p>
            <p className="text-sm text-gray-400">
              {filter === 'all'
                ? 'No clients have posted jobs yet'
                : `No ${filter} job postings`}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredJobs.map((job) => (
              <div
                key={job.id}
                className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden hover:border-gray-300 transition-colors"
              >
                <div className="p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <h3 className="text-lg font-bold text-gray-900">
                          {job.title}
                        </h3>
                        {getStatusBadge(job.status)}
                      </div>

                      {/* Company Info */}
                      <div className="flex flex-wrap items-center gap-4 mb-3 text-sm text-gray-500">
                        <span className="inline-flex items-center gap-1">
                          <Building2 size={14} />
                          {job.company_name}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Mail size={14} />
                          {job.company_email}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Users size={14} />
                          {job.company_size} employees
                        </span>
                        {job.company_country && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin size={14} />
                            {job.company_country}
                          </span>
                        )}
                        {job.industry && (
                          <span className="inline-flex items-center gap-1">
                            <Factory size={14} />
                            {job.industry}
                          </span>
                        )}
                      </div>

                      {/* Job Meta */}
                      <p className="text-sm text-gray-400 mb-2">
                        Posted by {job.contact_first_name} {job.contact_last_name} on{' '}
                        {new Date(job.created_at).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </p>

                      {job.skills && (
                        <div className="flex flex-wrap gap-1.5 mb-3">
                          {job.skills.split(',').map((skill, i) => (
                            <span
                              key={i}
                              className="px-2.5 py-0.5 bg-red-50 text-red-700 rounded-full text-xs font-medium"
                            >
                              {skill.trim()}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        {job.budget && <span>Budget: {job.budget}</span>}
                        {job.duration && <span>Duration: {job.duration}</span>}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Action Buttons */}
                      {job.status === 'pending' && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => updateJobStatus(job.id, 'approved')}
                            disabled={updating === job.id}
                            className="px-3 py-1.5 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition-colors disabled:opacity-50"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => updateJobStatus(job.id, 'rejected')}
                            disabled={updating === job.id}
                            className="px-3 py-1.5 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition-colors disabled:opacity-50"
                          >
                            Reject
                          </button>
                        </div>
                      )}
                      {job.status === 'approved' && (
                        <button
                          onClick={() => updateJobStatus(job.id, 'rejected')}
                          disabled={updating === job.id}
                          className="px-3 py-1.5 bg-red-100 text-red-700 rounded-lg text-sm font-medium hover:bg-red-200 transition-colors disabled:opacity-50"
                        >
                          Revoke
                        </button>
                      )}
                      {job.status === 'rejected' && (
                        <button
                          onClick={() => updateJobStatus(job.id, 'approved')}
                          disabled={updating === job.id}
                          className="px-3 py-1.5 bg-green-100 text-green-700 rounded-lg text-sm font-medium hover:bg-green-200 transition-colors disabled:opacity-50"
                        >
                          Approve
                        </button>
                      )}

                      <button
                        onClick={() =>
                          setExpandedJob(expandedJob === job.id ? null : job.id)
                        }
                        className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                      >
                        {expandedJob === job.id ? (
                          <ChevronUp size={20} />
                        ) : (
                          <ChevronDown size={20} />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Expanded Description */}
                  {expandedJob === job.id && (
                    <div className="mt-4 pt-4 border-t border-gray-100">
                      <h4 className="text-sm font-semibold text-gray-700 mb-2">
                        Job Description
                      </h4>
                      <p className="text-gray-600 whitespace-pre-wrap text-sm leading-relaxed">
                        {job.description}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
