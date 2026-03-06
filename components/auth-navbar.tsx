'use client'

import React from "react"
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BellIcon, Home, Briefcase, Users, Newspaper, MessageCircle, Search } from 'lucide-react'
import ProfileMenu from './profile-menu'
import LanguageMenu from './language-menu'

interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  role: string
  country: string
}

interface Notification {
  id: string
  message: string
  time: string
  read: boolean
  type: 'message' | 'job' | 'profile' | 'other'
}

interface AuthNavbarProps {
  user: User | null
}

export default function AuthNavbar({ user }: AuthNavbarProps) {
  const pathname = usePathname()
  const [searchQuery, setSearchQuery] = useState('')
  const [showNotifications, setShowNotifications] = useState(false)
  const [notifications, setNotifications] = useState<Notification[]>([])

  useEffect(() => {
    if (!user) return
    
    const loadNotifications = () => {
      try {
        const messageNotifications: Notification[] = []
        const messages = JSON.parse(localStorage.getItem('messages') || '[]')
        const userMessages = messages.filter((msg: any) => msg.receiverId === user.id && !msg.read)
        
        userMessages.forEach((msg: any, index: number) => {
          messageNotifications.push({
            id: `msg-${msg.id || index}`,
            message: `New message from ${msg.senderName}: "${msg.content.substring(0, 40)}..."`,
            time: msg.timestamp ? getTimeAgo(msg.timestamp) : 'just now',
            read: false,
            type: 'message',
          })
        })

        if (user.role === 'engineer') {
          const jobs = JSON.parse(localStorage.getItem('jobs') || '[]')
          const newJobs = jobs.filter((job: any) => !job.viewed).slice(0, 2)
          
          newJobs.forEach((job: any) => {
            messageNotifications.push({
              id: `job-${job.id}`,
              message: `New job opportunity: ${job.title || 'New Position'}`,
              time: job.createdAt ? getTimeAgo(job.createdAt) : 'recently',
              read: true,
              type: 'job',
            })
          })
        }

        setNotifications(messageNotifications)
      } catch (error) {
        setNotifications([])
      }
    }

    loadNotifications()
  }, [user]) // Updated to useExhaustiveDependencies lint rule

  const getTimeAgo = (timestamp: string) => {
    try {
      const date = new Date(timestamp)
      const now = new Date()
      const seconds = Math.floor((now.getTime() - date.getTime()) / 1000)
      
      if (seconds < 60) return 'just now'
      if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
      if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
      if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`
      return date.toLocaleDateString()
    } catch {
      return 'recently'
    }
  }

  const unreadCount = notifications.filter((n) => !n.read).length

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      window.location.href = `/search?q=${encodeURIComponent(searchQuery)}`
    }
  }

  const isActive = (path: string) => {
    if (path === '/') return pathname === '/'
    return pathname?.startsWith(path)
  }

  const navLinks = [
    { href: '/', label: 'Home', icon: Home },
    { href: '/jobs', label: 'Find Jobs', icon: Briefcase },
    { href: '/news', label: 'News', icon: Newspaper },
  ]

  return (
    <>
      <nav className="w-full border-b border-border bg-background/80 backdrop-blur-xl fixed top-0 left-0 right-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between gap-8">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="relative">
              <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full group-hover:bg-primary/30 transition-all" />
              <img 
                src="/desk-net-logo.png" 
                alt="DeskNet Logo" 
                className="relative h-10 w-auto group-hover:scale-105 transition-transform duration-300 rounded-sm"
              />
            </div>
          </Link>

          {/* Navigation Links */}
          <div className="flex items-center gap-1 glass p-1.5 rounded-xl">
            {navLinks.map((link) => {
              const Icon = link.icon
              const active = isActive(link.href)
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all duration-300 ${
                    active
                      ? 'text-primary-foreground bg-primary shadow-lg glow-teal'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                  }`}
                >
                  <Icon size={18} />
                  <span className="hidden md:inline">{link.label}</span>
                </Link>
              )
            })}
          </div>

          {/* Right Side */}
          <div className="flex items-center gap-3">
            {/* Search */}
            <form onSubmit={handleSearch} className="hidden lg:flex">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search jobs..."
                  className="pl-10 pr-4 py-2.5 bg-muted border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:bg-input focus:border-primary text-sm w-48 text-foreground placeholder:text-muted-foreground transition-all duration-200"
                />
              </div>
            </form>

            {/* Language */}
            <LanguageMenu />

            {/* Messages */}
            <Link
              href="/messages"
              className={`p-2 rounded-lg transition-all duration-200 ${
                isActive('/messages')
                  ? 'text-primary bg-primary/10'
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'
              }`}
            >
              <MessageCircle size={20} />
            </Link>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className={`relative p-2 rounded-lg transition-all duration-200 ${
                  showNotifications
                    ? 'text-primary bg-primary/10'
                    : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'
                }`}
              >
                <BellIcon size={20} />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 inline-flex items-center justify-center w-5 h-5 text-xs font-bold text-primary-foreground bg-accent rounded-full animate-pulse">
                    {unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-card rounded-xl shadow-2xl border border-border overflow-hidden animate-fade-in">
                  <div className="p-4 border-b border-border bg-secondary/30">
                    <h3 className="font-bold text-foreground">Notifications</h3>
                  </div>

                  {notifications.length > 0 ? (
                    <div className="max-h-80 overflow-y-auto">
                      {notifications.map((notif) => (
                        <div
                          key={notif.id}
                          className={`p-4 border-b border-border/50 hover:bg-secondary/30 transition-colors cursor-pointer ${
                            !notif.read ? 'bg-primary/5' : ''
                          }`}
                        >
                          <p className="text-sm font-medium text-foreground">{notif.message}</p>
                          <p className="text-xs text-muted-foreground mt-1">{notif.time}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-6 text-center text-muted-foreground text-sm">
                      No notifications yet
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Profile Menu */}
            {user && <ProfileMenu user={user} />}
          </div>
        </div>
      </nav>
      {/* Spacer for fixed navbar */}
      <div className="h-[65px]" />
    </>
  )
}
