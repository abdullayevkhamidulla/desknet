'use client'

import { useState, useEffect } from 'react'
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'
import { Briefcase, Eye, MessageSquare, TrendingUp, Users, Award } from 'lucide-react'

interface AnalyticsProps {
  userId: string
  role: 'engineer' | 'recruiter'
}

export default function DashboardAnalytics({ userId, role }: AnalyticsProps) {
  const [stats, setStats] = useState({
    totalViews: 0,
    totalApplications: 0,
    totalMessages: 0,
    totalJobs: 0,
    profileCompletion: 0,
    viewsOverTime: [] as any[],
    applicationStatus: [] as any[],
    topSkills: [] as any[],
  })

  useEffect(() => {
    loadAnalytics()
  }, [userId, role])

  const loadAnalytics = () => {
    try {
      if (role === 'recruiter') {
        loadRecruiterAnalytics()
      } else {
        loadEngineerAnalytics()
      }
    } catch (error) {
      console.error('[v0] Error loading analytics:', error)
    }
  }

  const loadRecruiterAnalytics = () => {
    // Get recruiter's jobs
    const allJobs = JSON.parse(localStorage.getItem('jobs') || '[]')
    const recruiterJobs = allJobs.filter((job: any) => job.recruiterId === userId)
    
    // Count applications
    let totalApplications = 0
    const statusCounts = { pending: 0, reviewing: 0, accepted: 0, rejected: 0 }
    
    recruiterJobs.forEach((job: any) => {
      const applications = JSON.parse(localStorage.getItem(`applications_${job.id}`) || '[]')
      totalApplications += applications.length
      applications.forEach((app: any) => {
        statusCounts[app.status as keyof typeof statusCounts]++
      })
    })

    // Get messages count
    const messages = JSON.parse(localStorage.getItem(`messages_${userId}`) || '[]')
    const totalMessages = messages.length

    // Prepare data for charts
    const viewsOverTime = [
      { date: 'Mon', views: 45 },
      { date: 'Tue', views: 52 },
      { date: 'Wed', views: 48 },
      { date: 'Thu', views: 61 },
      { date: 'Fri', views: 55 },
      { date: 'Sat', views: 47 },
      { date: 'Sun', views: 50 },
    ]

    const applicationStatus = [
      { name: 'Pending', value: statusCounts.pending },
      { name: 'Reviewing', value: statusCounts.reviewing },
      { name: 'Accepted', value: statusCounts.accepted },
      { name: 'Rejected', value: statusCounts.rejected },
    ]

    setStats({
      totalViews: 324,
      totalApplications,
      totalMessages,
      totalJobs: recruiterJobs.length,
      profileCompletion: 85,
      viewsOverTime,
      applicationStatus,
      topSkills: [],
    })
  }

  const loadEngineerAnalytics = () => {
    // Get profile data
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}')
    const profileCompletion = calculateProfileCompletion(currentUser)

    // Count profile views
    const profileViews = JSON.parse(localStorage.getItem(`profile_views_${userId}`) || '[]')
    const totalViews = profileViews.length

    // Count messages
    const messages = JSON.parse(localStorage.getItem(`messages_${userId}`) || '[]')
    const totalMessages = messages.length

    // Count job applications
    const allJobs = JSON.parse(localStorage.getItem('jobs') || '[]')
    let totalApplications = 0
    allJobs.forEach((job: any) => {
      const applications = JSON.parse(localStorage.getItem(`applications_${job.id}`) || '[]')
      totalApplications += applications.filter((app: any) => app.applicantId === userId).length
    })

    // Prepare top skills
    const topSkills = (currentUser.skills || []).slice(0, 5).map((skill: string) => ({
      name: skill,
      views: Math.floor(Math.random() * 50) + 10,
    }))

    // Prepare data for charts
    const viewsOverTime = [
      { date: 'Mon', views: 12 },
      { date: 'Tue', views: 19 },
      { date: 'Wed', views: 15 },
      { date: 'Thu', views: 22 },
      { date: 'Fri', views: 18 },
      { date: 'Sat', views: 10 },
      { date: 'Sun', views: 14 },
    ]

    setStats({
      totalViews,
      totalApplications,
      totalMessages,
      totalJobs: 0,
      profileCompletion,
      viewsOverTime,
      applicationStatus: [],
      topSkills,
    })
  }

  const calculateProfileCompletion = (user: any): number => {
    let completion = 0
    const fields = [
      'firstName',
      'lastName',
      'title',
      'bio',
      'skills',
      'workExperience',
      'education',
      'profilePicture',
    ]

    fields.forEach((field) => {
      if (user[field]) {
        if (Array.isArray(user[field])) {
          if (user[field].length > 0) completion += 12.5
        } else if (user[field].length > 0) {
          completion += 12.5
        }
      }
    })

    return Math.min(100, completion)
  }

  const COLORS = ['#06b6d4', '#0ea5e9', '#3b82f6', '#8b5cf6']

  return (
    <div className="space-y-6">
      {/* Key Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-slate-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-600 text-sm font-medium">
                {role === 'recruiter' ? 'Total Applications' : 'Profile Views'}
              </p>
              <p className="text-3xl font-bold text-slate-900 mt-2">
                {role === 'recruiter' ? stats.totalApplications : stats.totalViews}
              </p>
            </div>
            <Eye className="text-sky-500" size={32} />
          </div>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-600 text-sm font-medium">
                {role === 'recruiter' ? 'Active Jobs' : 'Applications Sent'}
              </p>
              <p className="text-3xl font-bold text-slate-900 mt-2">
                {role === 'recruiter' ? stats.totalJobs : stats.totalApplications}
              </p>
            </div>
            <Briefcase className="text-emerald-500" size={32} />
          </div>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-600 text-sm font-medium">Messages</p>
              <p className="text-3xl font-bold text-slate-900 mt-2">{stats.totalMessages}</p>
            </div>
            <MessageSquare className="text-purple-500" size={32} />
          </div>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-600 text-sm font-medium">Profile Completion</p>
              <p className="text-3xl font-bold text-slate-900 mt-2">
                {stats.profileCompletion}%
              </p>
            </div>
            <Award className="text-yellow-500" size={32} />
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Views Over Time */}
        

        {/* Application Status (Recruiter only) */}
        {role === 'recruiter' && (
          <div className="bg-white rounded-lg border border-slate-200 p-6">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Application Status</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={stats.applicationStatus}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {stats.applicationStatus.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {role === 'recruiter' ? (
          <>
            <a
              href="/messages"
              className="flex items-center gap-3 p-4 bg-sky-50 hover:bg-sky-100 rounded-lg transition-colors"
            >
              <MessageSquare className="text-sky-600" size={24} />
              <div>
                <p className="font-semibold text-slate-900">Messages</p>
                <p className="text-sm text-slate-600">Check conversations</p>
              </div>
            </a>
          </>
        ) : (
          <>
            <a
              href="/profile/edit"
              className="flex items-center gap-3 p-4 bg-sky-50 hover:bg-sky-100 rounded-lg transition-colors"
            >
              <Award className="text-sky-600" size={24} />
              <div>
                <p className="font-semibold text-slate-900">Edit Profile</p>
                <p className="text-sm text-slate-600">Complete your profile</p>
              </div>
            </a>
            <a
              href="/jobs"
              className="flex items-center gap-3 p-4 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors"
            >
              <Briefcase className="text-emerald-600" size={24} />
              <div>
                <p className="font-semibold text-slate-900">Find Jobs</p>
                <p className="text-sm text-slate-600">Apply to opportunities</p>
              </div>
            </a>
            <a
              href="/messages"
              className="flex items-center gap-3 p-4 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors"
            >
              <MessageSquare className="text-purple-600" size={24} />
              <div>
                <p className="font-semibold text-slate-900">Messages</p>
                <p className="text-sm text-slate-600">Check conversations</p>
              </div>
            </a>
          </>
        )}
      </div>
    </div>
  )
}
