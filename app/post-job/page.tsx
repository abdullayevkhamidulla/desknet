'use client'

import React from 'react'
import { useEffect, useState } from 'react'
import AuthNavbar from '@/components/auth-navbar'
import { Briefcase, MapPin, DollarSign, Clock, CheckCircle, Upload, X, Newspaper } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'

interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  role: string
  country: string
  profilePicture?: string
}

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
  postedAt?: string
}

export default function PostJobPage() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  const [postedJobs, setPostedJobs] = useState<JobData[]>([])
  const [showForm, setShowForm] = useState(false)
  const [showNewsForm, setShowNewsForm] = useState(false)
  const [jobImagePreview, setJobImagePreview] = useState<string | null>(null)
  const [newsFormData, setNewsFormData] = useState({
    title: '',
    excerpt: '',
    content: '',
    category: 'Company',
  })
  const [postedNews, setPostedNews] = useState<NewsData[]>([])
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    budget: '',
    skills: '',
    duration: '',
  })

  useEffect(() => {
    loadUser()
  }, [])

  useEffect(() => {
    if (user) {
      loadPostedJobs()
      loadPostedNews()
    }
  }, [user])

  const loadUser = () => {
    try {
      const currentUserData = localStorage.getItem('currentUser')
      if (currentUserData) {
        const userData = JSON.parse(currentUserData)
        setUser(userData)
      } else {
        window.location.href = '/login'
      }
    } catch (error) {
      console.error('[v0] Error loading user:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadPostedJobs = () => {
    try {
      const jobs = JSON.parse(localStorage.getItem('jobs') || '[]')
      const userJobs = jobs.filter((job: JobData) => job.recruiterId === user?.id)
      setPostedJobs(userJobs)
    } catch (error) {
      console.error('[v0] Error loading jobs:', error)
    }
  }

  const loadPostedNews = () => {
    try {
      const news = JSON.parse(localStorage.getItem('news') || '[]')
      const userNews = news.filter((newsItem: NewsData) => newsItem.authorId === user?.id)
      setPostedNews(userNews)
    } catch (error) {
      console.error('[v0] Error loading news:', error)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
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

  const removeImage = () => {
    setJobImagePreview(null)
  }

  const handleNewsInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setNewsFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleNewsSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return

    setSubmitting(true)

    try {
      const news = JSON.parse(localStorage.getItem('news') || '[]')
      const newNews: NewsData = {
        id: Date.now().toString(),
        authorId: user.id,
        authorName: `${user.firstName} ${user.lastName}`,
        title: newsFormData.title,
        excerpt: newsFormData.excerpt,
        content: newsFormData.content,
        category: newsFormData.category,
        createdAt: new Date().toISOString(),
      }

      news.push(newNews)
      localStorage.setItem('news', JSON.stringify(news))

      setNewsFormData({
        title: '',
        excerpt: '',
        content: '',
        category: 'Company',
      })

      setSuccessMessage('News posted successfully!')
      setShowNewsForm(false)
      loadPostedNews()
      setTimeout(() => setSuccessMessage(''), 4000)
    } catch (error) {
      console.error('[v0] Error posting news:', error)
      alert('Failed to post news. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return

    setSubmitting(true)

    try {
      const jobs = JSON.parse(localStorage.getItem('jobs') || '[]')
      const newJob: JobData = {
        id: Date.now().toString(),
        recruiterId: user.id,
        recruiterName: `${user.firstName} ${user.lastName}`,
        title: formData.title,
        description: formData.description,
        budget: formData.budget ? Number(formData.budget) : null,
        skills: formData.skills.split(',').map((s) => s.trim()),
        duration: formData.duration,
        status: 'active',
        createdAt: new Date().toISOString(),
        jobImage: jobImagePreview || undefined,
      }

      jobs.push(newJob)
      localStorage.setItem('jobs', JSON.stringify(jobs))

      setFormData({
        title: '',
        description: '',
        budget: '',
        skills: '',
        duration: '',
      })
      setJobImagePreview(null)

      setSuccessMessage('Job posted successfully!')
      setShowForm(false)
      loadPostedJobs()
      setTimeout(() => setSuccessMessage(''), 4000)
    } catch (error) {
      console.error('[v0] Error posting job:', error)
      alert('Failed to post job. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center h-screen">Loading...</div>
  }

  if (!user) {
    return <div className="flex items-center justify-center h-screen">Redirecting...</div>
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <AuthNavbar user={user} />

      <div className="max-w-6xl mx-auto px-6 py-12">
        {/* Header Section with Logo */}
        <div className="mb-12">
          <div className="flex items-center gap-4 mb-6">
            <img 
              src="/desknet-logo.png" 
              alt="DeskNet Logo" 
              className="h-12 w-auto rounded-sm"
            />
          </div>
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Post a Job</h1>
          <p className="text-slate-600 text-lg">Find the perfect engineer for your project</p>
        </div>

        {/* Success Message */}
        {successMessage && (
          <div className="mb-8 p-4 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl flex items-center gap-3 animate-fade-in">
            <CheckCircle size={20} />
            {successMessage}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form Section */}
          <div className="lg:col-span-2">
            {!showForm && (
              <button
                onClick={() => setShowForm(true)}
                className="w-full py-16 border-2 border-dashed border-slate-300 rounded-2xl flex flex-col items-center justify-center gap-4 hover:border-primary hover:bg-primary/5 transition-all duration-300 group"
              >
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                  <Briefcase className="text-primary" size={32} />
                </div>
                <div className="text-center">
                  <h3 className="text-xl font-semibold text-slate-900 mb-1">Post a New Job</h3>
                  <p className="text-slate-600">Click to create and post a job listing</p>
                </div>
              </button>
            )}

            {showForm && (
              <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-2xl font-bold text-slate-900">Create Job Listing</h2>
                  <button
                    onClick={() => setShowForm(false)}
                    className="text-slate-500 hover:text-slate-700 text-2xl"
                  >
                    ×
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Job Image Upload */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-900 mb-3">Job Image</label>
                    <div className="relative">
                      {jobImagePreview ? (
                        <div className="relative w-full h-48 rounded-xl overflow-hidden border border-slate-200">
                          <img
                            src={jobImagePreview || "/placeholder.svg"}
                            alt="Job preview"
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={removeImage}
                            className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white p-2 rounded-lg transition-colors"
                          >
                            <X size={18} />
                          </button>
                        </div>
                      ) : (
                        <label className="flex items-center justify-center w-full h-40 border-2 border-dashed border-slate-300 rounded-xl cursor-pointer hover:border-primary hover:bg-primary/5 transition-all">
                          <div className="flex flex-col items-center justify-center gap-2">
                            <Upload size={24} className="text-slate-400" />
                            <span className="text-sm font-medium text-slate-600">Click to upload job image</span>
                            <span className="text-xs text-slate-500">(PNG, JPG, GIF up to 5MB)</span>
                          </div>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            className="hidden"
                          />
                        </label>
                      )}
                    </div>
                  </div>

                  {/* Job Title */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-900 mb-3">Job Title *</label>
                    <input
                      type="text"
                      name="title"
                      value={formData.title}
                      onChange={handleInputChange}
                      placeholder="e.g., Senior React Developer"
                      className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary bg-slate-50 transition-colors"
                      required
                    />
                  </div>

                  {/* Job Description */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-900 mb-3">Job Description *</label>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      placeholder="Describe the role, responsibilities, and what you're looking for..."
                      className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary bg-slate-50 transition-colors resize-none"
                      rows={6}
                      required
                    />
                  </div>

                  {/* Required Skills */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-900 mb-3">Required Skills *</label>
                    <input
                      type="text"
                      name="skills"
                      value={formData.skills}
                      onChange={handleInputChange}
                      placeholder="e.g., React, TypeScript, Node.js (comma-separated)"
                      className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary bg-slate-50 transition-colors"
                      required
                    />
                  </div>

                  {/* Budget and Duration */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
                        <DollarSign size={16} className="text-primary" />
                        Budget (USD)
                      </label>
                      <input
                        type="number"
                        name="budget"
                        value={formData.budget}
                        onChange={handleInputChange}
                        placeholder="e.g., 5000"
                        className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary bg-slate-50 transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
                        <Clock size={16} className="text-primary" />
                        Project Duration *
                      </label>
                      <select
                        name="duration"
                        value={formData.duration}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary bg-slate-50 transition-colors"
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
                    className="w-full py-3 bg-gradient-to-r from-primary to-emerald-500 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-primary/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {submitting ? 'Posting Job...' : 'Post Job'}
                  </button>
                </form>
              </div>
            )}
          </div>

          {/* Posted Jobs Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Briefcase size={20} className="text-primary" />
                Your Jobs ({postedJobs.length})
              </h3>

              {postedJobs.length === 0 ? (
                <p className="text-slate-500 text-sm text-center py-8">No jobs posted yet</p>
              ) : (
                <div className="space-y-4">
                  {postedJobs.map((job) => (
                    <Link href={`/find-engineers?job=${job.id}`} key={job.id}>
                      <div className="p-4 bg-slate-50 rounded-xl hover:bg-primary/5 transition-colors cursor-pointer border border-slate-200 hover:border-primary overflow-hidden">
                        {job.jobImage && (
                          <div className="w-full h-24 mb-3 rounded-lg overflow-hidden">
                            <img
                              src={job.jobImage || "/placeholder.svg"}
                              alt={job.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                        <h4 className="font-semibold text-slate-900 text-sm mb-1 line-clamp-2">
                          {job.title}
                        </h4>
                        <p className="text-xs text-slate-600 mb-2 flex items-center gap-1">
                          <Clock size={12} />
                          {job.duration}
                        </p>
                        {job.budget && (
                          <p className="text-xs text-primary font-medium flex items-center gap-1">
                            <DollarSign size={12} />
                            ${job.budget}
                          </p>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Tips Box */}
            <div className="bg-blue-50 rounded-2xl border border-blue-200 p-6 mt-6">
              <h4 className="font-semibold text-blue-900 mb-3">Pro Tips</h4>
              <ul className="text-sm text-blue-800 space-y-2">
                <li className="flex gap-2">
                  <span>•</span>
                  <span>Be specific about required skills</span>
                </li>
                <li className="flex gap-2">
                  <span>•</span>
                  <span>Include clear project details</span>
                </li>
                <li className="flex gap-2">
                  <span>•</span>
                  <span>Set a realistic budget</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* News Posting Section */}
      <div className="mt-20 pt-12 border-t border-slate-200">
        <div className="mb-12">
          <h2 className="text-4xl font-bold text-slate-900 mb-2">Post Company News</h2>
          <p className="text-slate-600 text-lg">Share updates with the entire DeskNet community</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* News Form Section */}
          <div className="lg:col-span-2">
            {!showNewsForm && (
              <button
                onClick={() => setShowNewsForm(true)}
                className="w-full py-16 border-2 border-dashed border-slate-300 rounded-2xl flex flex-col items-center justify-center gap-4 hover:border-blue-600 hover:bg-blue-50 transition-all duration-300 group"
              >
                <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                  <Newspaper className="text-blue-600" size={32} />
                </div>
                <div className="text-center">
                  <h3 className="text-xl font-semibold text-slate-900 mb-1">Post News Article</h3>
                  <p className="text-slate-600">Share company updates and insights with the community</p>
                </div>
              </button>
            )}

            {showNewsForm && (
              <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-2xl font-bold text-slate-900">Create News Article</h2>
                  <button
                    onClick={() => setShowNewsForm(false)}
                    className="text-slate-500 hover:text-slate-700 text-2xl"
                  >
                    ×
                  </button>
                </div>

                <form onSubmit={handleNewsSubmit} className="space-y-6">
                  {/* News Title */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-900 mb-3">Article Title *</label>
                    <input
                      type="text"
                      name="title"
                      value={newsFormData.title}
                      onChange={handleNewsInputChange}
                      placeholder="e.g., We Raised $5M Series A Funding"
                      className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600 bg-slate-50 transition-colors"
                      required
                    />
                  </div>

                  {/* News Excerpt */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-900 mb-3">Excerpt *</label>
                    <textarea
                      name="excerpt"
                      value={newsFormData.excerpt}
                      onChange={handleNewsInputChange}
                      placeholder="Brief summary of the article (2-3 sentences)"
                      className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600 bg-slate-50 transition-colors resize-none"
                      rows={2}
                      required
                    />
                  </div>

                  {/* News Content */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-900 mb-3">Full Article Content *</label>
                    <textarea
                      name="content"
                      value={newsFormData.content}
                      onChange={handleNewsInputChange}
                      placeholder="Write the complete article content..."
                      className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600 bg-slate-50 transition-colors resize-none"
                      rows={10}
                      required
                    />
                  </div>

                  {/* Category */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-900 mb-3">Category *</label>
                    <select
                      name="category"
                      value={newsFormData.category}
                      onChange={handleNewsInputChange}
                      className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600 bg-slate-50 transition-colors"
                      required
                    >
                      <option value="Company">Company</option>
                      <option value="Product">Product</option>
                      <option value="Industry">Industry</option>
                      <option value="Community">Community</option>
                      <option value="Security">Security</option>
                      <option value="Milestone">Milestone</option>
                    </select>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3 bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-blue-600/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {submitting ? 'Posting Article...' : 'Post Article'}
                  </button>
                </form>
              </div>
            )}
          </div>

          {/* Posted News Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Newspaper size={20} className="text-blue-600" />
                Your News ({postedNews.length})
              </h3>

              {postedNews.length === 0 ? (
                <p className="text-slate-500 text-sm text-center py-8">No news posted yet</p>
              ) : (
                <div className="space-y-4">
                  {postedNews.map((news) => (
                    <Link href={'/news'} key={news.id}>
                      <div className="p-4 bg-slate-50 rounded-xl hover:bg-blue-50 transition-colors cursor-pointer border border-slate-200 hover:border-blue-300">
                        <div className="mb-2">
                          <span className="inline-block px-2 py-1 bg-blue-100 text-blue-800 text-xs font-semibold rounded">
                            {news.category}
                          </span>
                        </div>
                        <h4 className="font-semibold text-slate-900 text-sm mb-2 line-clamp-2">
                          {news.title}
                        </h4>
                        <p className="text-xs text-slate-600 line-clamp-1">
                          {news.excerpt}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Tips Box */}
            <div className="bg-blue-50 rounded-2xl border border-blue-200 p-6 mt-6">
              <h4 className="font-semibold text-blue-900 mb-3">News Tips</h4>
              <ul className="text-sm text-blue-800 space-y-2">
                <li className="flex gap-2">
                  <span>•</span>
                  <span>Share company updates</span>
                </li>
                <li className="flex gap-2">
                  <span>•</span>
                  <span>Announce new features</span>
                </li>
                <li className="flex gap-2">
                  <span>•</span>
                  <span>Post industry insights</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
