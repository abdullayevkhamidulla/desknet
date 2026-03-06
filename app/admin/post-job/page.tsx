'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'


import { Briefcase, Newspaper, Upload, X, CheckCircle } from 'lucide-react'

interface JobData {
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
  jobImage?: string
}

interface NewsData {
  id: string
  authorId: string
  authorName: string
  title: string
  excerpt: string
  content: string
  category: string
  createdAt: string
  newsImage?: string
}

export default function AdminPostJobPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  const [activeTab, setActiveTab] = useState<'job' | 'news'>('job')
  const [jobImagePreview, setJobImagePreview] = useState<string | null>(null)
  const [newsImagePreview, setNewsImagePreview] = useState<string | null>(null)

  const [jobFormData, setJobFormData] = useState({
    title: '',
    description: '',
    budget: '',
    skills: '',
    duration: '',
  })

  const [newsFormData, setNewsFormData] = useState({
    title: '',
    excerpt: '',
    content: '',
    category: 'Company',
  })

  useEffect(() => {
    const checkAuth = () => {
      const currentUser = localStorage.getItem('currentUser')
      if (!currentUser) {
        router.push('/login')
        return
      }

      const user = JSON.parse(currentUser)
      if (user.role !== 'admin') {
        router.push('/dashboard')
        return
      }

      setLoading(false)
    }

    checkAuth()
  }, [router])

  const handleJobInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setJobFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleNewsInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setNewsFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleJobImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        const imageData = event.target?.result as string
        setJobImagePreview(imageData)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleNewsImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        const imageData = event.target?.result as string
        setNewsImagePreview(imageData)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleJobSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)

    try {
      const jobs = JSON.parse(localStorage.getItem('jobs') || '[]')
      const newJob: JobData = {
        id: Date.now().toString(),
        recruiterId: 'admin-1',
        recruiterName: 'Admin',
        title: jobFormData.title,
        description: jobFormData.description,
        budget: jobFormData.budget ? Number(jobFormData.budget) : null,
        skills: jobFormData.skills.split(',').map((s) => s.trim()),
        duration: jobFormData.duration,
        status: 'active',
        createdAt: new Date().toISOString(),
        jobImage: jobImagePreview || undefined,
      }

      jobs.push(newJob)
      localStorage.setItem('jobs', JSON.stringify(jobs))

      setJobFormData({
        title: '',
        description: '',
        budget: '',
        skills: '',
        duration: '',
      })
      setJobImagePreview(null)

      setSuccessMessage('Job posted successfully!')
      setTimeout(() => setSuccessMessage(''), 4000)
    } catch (error) {
      console.error('[v0] Error posting job:', error)
      alert('Failed to post job. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleNewsSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)

    try {
      const news = JSON.parse(localStorage.getItem('news') || '[]')
      const newNews: NewsData = {
        id: Date.now().toString(),
        authorId: 'admin-1',
        authorName: 'Admin',
        title: newsFormData.title,
        excerpt: newsFormData.excerpt,
        content: newsFormData.content,
        category: newsFormData.category,
        createdAt: new Date().toISOString(),
        newsImage: newsImagePreview || undefined,
      }

      news.push(newNews)
      localStorage.setItem('news', JSON.stringify(news))

      setNewsFormData({
        title: '',
        excerpt: '',
        content: '',
        category: 'Company',
      })
      setNewsImagePreview(null)

      setSuccessMessage('News posted successfully!')
      setTimeout(() => setSuccessMessage(''), 4000)
    } catch (error) {
      console.error('[v0] Error posting news:', error)
      alert('Failed to post news. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center light-admin-page">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background light-admin-page">
      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-2">Post Content</h1>
          <p className="text-muted-foreground">Create and manage job postings and news articles</p>
        </div>

        {/* Success Message */}
        {successMessage && (
          <div className="mb-8 p-4 bg-accent/10 border border-accent/20 text-accent rounded-xl flex items-center gap-3 animate-fade-in">
            <CheckCircle size={20} />
            {successMessage}
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-4 mb-8">
          <button
            onClick={() => setActiveTab('job')}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors ${
              activeTab === 'job'
                ? 'bg-primary text-primary-foreground'
                : 'bg-card text-muted-foreground border border-border hover:bg-muted'
            }`}
          >
            <Briefcase size={20} />
            Post a Job
          </button>
          <button
            onClick={() => setActiveTab('news')}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors ${
              activeTab === 'news'
                ? 'bg-accent text-accent-foreground'
                : 'bg-card text-muted-foreground border border-border hover:bg-muted'
            }`}
          >
            <Newspaper size={20} />
            Post News
          </button>
        </div>

        {/* Job Form */}
        {activeTab === 'job' && (
          <div className="bg-card rounded-2xl border border-border p-8 shadow-sm">
            <h2 className="text-2xl font-bold text-foreground mb-6">Create Job Listing</h2>

            <form onSubmit={handleJobSubmit} className="space-y-6">
              {/* Job Image Upload */}
              <div>
                <label className="block text-sm font-semibold text-foreground mb-3">Job Image</label>
                <div className="relative">
                  {jobImagePreview ? (
                    <div className="relative w-full h-48 rounded-xl overflow-hidden border border-border">
                      <img
                        src={jobImagePreview || '/placeholder.svg'}
                        alt="Job preview"
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => setJobImagePreview(null)}
                        className="absolute top-2 right-2 bg-destructive hover:bg-destructive/90 text-destructive-foreground p-2 rounded-lg transition-colors"
                      >
                        <X size={18} />
                      </button>
                    </div>
                  ) : (
                    <label className="flex items-center justify-center w-full h-40 border-2 border-dashed border-border rounded-xl cursor-pointer hover:border-primary hover:bg-primary/5 transition-all">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <Upload size={24} className="text-muted-foreground" />
                        <span className="text-sm font-medium text-muted-foreground">Click to upload job image</span>
                        <span className="text-xs text-muted-foreground/70">(PNG, JPG, GIF up to 5MB)</span>
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleJobImageUpload}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
              </div>

              {/* Job Title */}
              <div>
                <label className="block text-sm font-semibold text-foreground mb-3">Job Title *</label>
                <input
                  type="text"
                  name="title"
                  value={jobFormData.title}
                  onChange={handleJobInputChange}
                  placeholder="e.g., Senior React Developer"
                  className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary bg-input text-foreground transition-colors"
                  required
                />
              </div>

              {/* Job Description */}
              <div>
                <label className="block text-sm font-semibold text-foreground mb-3">Job Description *</label>
                <textarea
                  name="description"
                  value={jobFormData.description}
                  onChange={handleJobInputChange}
                  placeholder="Describe the role, responsibilities, and what you're looking for..."
                  className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary bg-input text-foreground transition-colors resize-none"
                  rows={6}
                  required
                />
              </div>

              {/* Required Skills */}
              <div>
                <label className="block text-sm font-semibold text-foreground mb-3">Required Skills *</label>
                <input
                  type="text"
                  name="skills"
                  value={jobFormData.skills}
                  onChange={handleJobInputChange}
                  placeholder="e.g., React, TypeScript, Node.js (comma-separated)"
                  className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary bg-input text-foreground transition-colors"
                  required
                />
              </div>

              {/* Budget and Duration */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-foreground mb-3">Budget (USD)</label>
                  <input
                    type="number"
                    name="budget"
                    value={jobFormData.budget}
                    onChange={handleJobInputChange}
                    placeholder="e.g., 5000"
                    className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary bg-input text-foreground transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-foreground mb-3">Project Duration *</label>
                  <select
                    name="duration"
                    value={jobFormData.duration}
                    onChange={handleJobInputChange}
                    className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary bg-input text-foreground transition-colors"
                    required
                  >
                    <option value="">Select duration</option>
                    <option value="1-2 weeks">1-2 weeks</option>
                    <option value="1 month">1 month</option>
                    <option value="2-3 months">2-3 months</option>
                    <option value="3-6 months">3-6 months</option>
                    <option value="6+ months">6+ months</option>
                  </select>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 bg-primary text-primary-foreground font-semibold rounded-xl hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? 'Posting Job...' : 'Post Job'}
              </button>
            </form>
          </div>
        )}

        {/* News Form */}
        {activeTab === 'news' && (
          <div className="bg-card rounded-2xl border border-border p-8 shadow-sm">
            <h2 className="text-2xl font-bold text-foreground mb-6">Create News Article</h2>

            <form onSubmit={handleNewsSubmit} className="space-y-6">
              {/* News Image Upload */}
              <div>
                <label className="block text-sm font-semibold text-foreground mb-3">News Image</label>
                <div className="relative">
                  {newsImagePreview ? (
                    <div className="relative w-full h-48 rounded-xl overflow-hidden border border-border">
                      <img
                        src={newsImagePreview || '/placeholder.svg'}
                        alt="News preview"
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => setNewsImagePreview(null)}
                        className="absolute top-2 right-2 bg-destructive hover:bg-destructive/90 text-destructive-foreground p-2 rounded-lg transition-colors"
                      >
                        <X size={18} />
                      </button>
                    </div>
                  ) : (
                    <label className="flex items-center justify-center w-full h-40 border-2 border-dashed border-border rounded-xl cursor-pointer hover:border-accent hover:bg-accent/5 transition-all">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <Upload size={24} className="text-muted-foreground" />
                        <span className="text-sm font-medium text-muted-foreground">Click to upload news image</span>
                        <span className="text-xs text-muted-foreground/70">(PNG, JPG, GIF up to 5MB)</span>
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleNewsImageUpload}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
              </div>

              {/* News Title */}
              <div>
                <label className="block text-sm font-semibold text-foreground mb-3">Article Title *</label>
                <input
                  type="text"
                  name="title"
                  value={newsFormData.title}
                  onChange={handleNewsInputChange}
                  placeholder="e.g., DeskNet Launches New Feature"
                  className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent bg-input text-foreground transition-colors"
                  required
                />
              </div>

              {/* News Excerpt */}
              <div>
                <label className="block text-sm font-semibold text-foreground mb-3">Excerpt *</label>
                <textarea
                  name="excerpt"
                  value={newsFormData.excerpt}
                  onChange={handleNewsInputChange}
                  placeholder="Brief summary of the article..."
                  className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent bg-input text-foreground transition-colors resize-none"
                  rows={2}
                  required
                />
              </div>

              {/* News Content */}
              <div>
                <label className="block text-sm font-semibold text-foreground mb-3">Full Content *</label>
                <textarea
                  name="content"
                  value={newsFormData.content}
                  onChange={handleNewsInputChange}
                  placeholder="Write the full news article here..."
                  className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent bg-input text-foreground transition-colors resize-none"
                  rows={8}
                  required
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-semibold text-foreground mb-3">Category *</label>
                <select
                  name="category"
                  value={newsFormData.category}
                  onChange={handleNewsInputChange}
                  className="w-full px-4 py-3 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent bg-input text-foreground transition-colors"
                  required
                >
                  <option value="Company">Company</option>
                  <option value="Industry">Industry</option>
                  <option value="Technology">Technology</option>
                  <option value="Update">Update</option>
                  <option value="Announcement">Announcement</option>
                </select>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 bg-accent text-accent-foreground font-semibold rounded-xl hover:bg-accent/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? 'Posting News...' : 'Post News'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  )
}
