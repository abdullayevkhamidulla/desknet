'use client'

import Link from 'next/link'
import { ArrowLeft, Mail, MapPin, Briefcase, Eye, Search, Filter, Download, Users, Globe, TrendingUp, ChevronRight, MoreVertical, Star } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'


export default function AdminEngineersPage() {
  const router = useRouter()
  const [engineers, setEngineers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [sortBy, setSortBy] = useState('newest')
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table')

  useEffect(() => {
    const loadEngineers = async () => {
      const currentUserData = localStorage.getItem('currentUser')
      if (!currentUserData) {
        router.push('/login')
        return
      }

      const userData = JSON.parse(currentUserData)
      
      if (userData.role !== 'admin') {
        router.push('/dashboard')
        return
      }

      setIsAdmin(true)

      try {
        const response = await fetch('/api/engineers')
        if (response.ok) {
          const data = await response.json()
          const apiEngineers = data.engineers || []
          
          const usersData = localStorage.getItem('users')
          let localEngineers: any[] = []
          if (usersData) {
            const allUsers = JSON.parse(usersData)
            localEngineers = allUsers.filter((u: any) => u.role === 'engineer')
          }
          
          const allEngineers = [...apiEngineers]
          const apiEmails = new Set(apiEngineers.map((e: any) => e.email?.toLowerCase()))
          
          for (const localEng of localEngineers) {
            if (!apiEmails.has(localEng.email?.toLowerCase())) {
              allEngineers.push(localEng)
            }
          }
          
          setEngineers(allEngineers)
        } else {
          const usersData = localStorage.getItem('users')
          if (usersData) {
            const allUsers = JSON.parse(usersData)
            const engineersList = allUsers.filter((u: any) => u.role === 'engineer')
            setEngineers(engineersList)
          }
        }
      } catch (error) {
        console.error('[v0] Error fetching engineers:', error)
        const usersData = localStorage.getItem('users')
        if (usersData) {
          const allUsers = JSON.parse(usersData)
          const engineersList = allUsers.filter((u: any) => u.role === 'engineer')
          setEngineers(engineersList)
        }
      }
      
      setLoading(false)
    }
    
    loadEngineers()
  }, [router])

  const filteredEngineers = engineers.filter(engineer => {
    const searchLower = searchTerm.toLowerCase()
    return (
      `${engineer.firstName} ${engineer.lastName}`.toLowerCase().includes(searchLower) ||
      engineer.email?.toLowerCase().includes(searchLower) ||
      engineer.country?.toLowerCase().includes(searchLower) ||
      engineer.specialization?.toLowerCase().includes(searchLower)
    )
  })

  const sortedEngineers = [...filteredEngineers].sort((a, b) => {
    if (sortBy === 'newest') {
      return new Date(b.createdAt || b.created_at || 0).getTime() - new Date(a.createdAt || a.created_at || 0).getTime()
    }
    if (sortBy === 'name') {
      return `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`)
    }
    if (sortBy === 'rate') {
      return (b.hourlyRate || 0) - (a.hourlyRate || 0)
    }
    return 0
  })

  const uniqueCountries = new Set(engineers.map(e => e.country).filter(Boolean))

  return (
    <div className="min-h-screen bg-white">

      {/* Header Section */}
      <div className="border-b border-border bg-card/50">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
            <div>
              <h1 className="text-3xl lg:text-4xl font-bold text-foreground">Engineers Directory</h1>
              <p className="text-muted-foreground mt-2">View and manage all registered engineers</p>
            </div>
            
            {/* Stats Pills */}
            <div className="flex items-center gap-3 flex-wrap">
              <div className="px-4 py-2 bg-primary/10 rounded-xl flex items-center gap-2">
                <Users size={16} className="text-primary" />
                <span className="text-sm font-medium text-foreground">{engineers.length} Engineers</span>
              </div>
              <div className="px-4 py-2 bg-accent/10 rounded-xl flex items-center gap-2">
                <Globe size={16} className="text-accent" />
                <span className="text-sm font-medium text-foreground">{uniqueCountries.size} Countries</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {loading ? (
          <div className="bg-card border border-border rounded-2xl p-16 text-center">
            <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-muted-foreground">Loading engineers...</p>
          </div>
        ) : !isAdmin ? (
          <div className="bg-destructive/10 border border-destructive/30 rounded-2xl p-8">
            <h3 className="text-destructive font-semibold mb-2">Access Denied</h3>
            <p className="text-destructive/80">You don't have permission to view this page.</p>
          </div>
        ) : (
          <>
            {/* Search and Filters */}
            <div className="bg-card border border-border rounded-2xl p-4 mb-6">
              <div className="flex flex-col lg:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="Search by name, email, country, or specialization..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 bg-secondary border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-foreground placeholder:text-muted-foreground"
                  />
                </div>
                <div className="flex items-center gap-3">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="px-4 py-3 bg-secondary border border-border rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  >
                    <option value="newest">Newest First</option>
                    <option value="name">Name A-Z</option>
                    <option value="rate">Highest Rate</option>
                  </select>
                  <div className="flex items-center bg-secondary rounded-xl p-1">
                    <button
                      onClick={() => setViewMode('table')}
                      className={`p-2 rounded-lg transition-colors ${viewMode === 'table' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><line x1="3" x2="21" y1="9" y2="9"/><line x1="3" x2="21" y1="15" y2="15"/><line x1="9" x2="9" y1="3" y2="21"/></svg>
                    </button>
                    <button
                      onClick={() => setViewMode('grid')}
                      className={`p-2 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/></svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {sortedEngineers.length === 0 ? (
              <div className="bg-card border border-border rounded-2xl p-16 text-center">
                <div className="w-20 h-20 rounded-full bg-secondary flex items-center justify-center mx-auto mb-4">
                  <Users size={40} className="text-muted-foreground" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-2">No engineers found</h3>
                <p className="text-muted-foreground">
                  {searchTerm ? 'Try adjusting your search criteria' : 'No engineers registered yet'}
                </p>
              </div>
            ) : viewMode === 'table' ? (
              /* Table View */
              <div className="bg-card border border-border rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-secondary/50 border-b border-border">
                      <tr>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Engineer</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Email</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Location</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Specialization</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Experience</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Rate</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {sortedEngineers.map((engineer: any, index: number) => (
                        <tr 
                          key={engineer.id} 
                          className="hover:bg-secondary/30 transition-colors"
                          style={{ animationDelay: `${index * 0.02}s` }}
                        >
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              {engineer.profilePicture ? (
                                <img
                                  src={engineer.profilePicture || "/placeholder.svg"}
                                  alt={`${engineer.firstName} ${engineer.lastName}`}
                                  className="w-10 h-10 rounded-xl object-cover"
                                />
                              ) : (
                                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-sm font-bold text-primary-foreground">
                                  {engineer.firstName?.[0]}{engineer.lastName?.[0]}
                                </div>
                              )}
                              <span className="font-semibold text-foreground">
                                {engineer.firstName} {engineer.lastName}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-muted-foreground">{engineer.email || '-'}</td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-1.5 text-muted-foreground">
                              <MapPin size={14} />
                              {engineer.country || '-'}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            {engineer.specialization ? (
                              <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-xs font-medium">
                                {engineer.specialization}
                              </span>
                            ) : (
                              <span className="text-muted-foreground">-</span>
                            )}
                          </td>
                          <td className="px-6 py-4 text-muted-foreground">{engineer.experience || '-'}</td>
                          <td className="px-6 py-4">
                            {engineer.hourlyRate ? (
                              <span className="font-semibold text-accent">${engineer.hourlyRate}/hr</span>
                            ) : (
                              <span className="text-muted-foreground">-</span>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            <Link href={`/admin/engineers/${engineer.id}`}>
                              <button className="px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-medium hover:bg-primary/90 transition-all flex items-center gap-1.5">
                                <Eye size={14} />
                                View
                              </button>
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              /* Grid View */
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {sortedEngineers.map((engineer: any, index: number) => (
                  <div 
                    key={engineer.id} 
                    className="bg-card border border-border rounded-2xl overflow-hidden hover:border-primary/50 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 group"
                    style={{ animationDelay: `${index * 0.05}s` }}
                  >
                    <div className="h-16 bg-gradient-to-r from-primary/20 via-accent/20 to-primary/20 relative">
                      <div className="absolute -bottom-8 left-6">
                        {engineer.profilePicture ? (
                          <img
                            src={engineer.profilePicture || "/placeholder.svg"}
                            alt={`${engineer.firstName} ${engineer.lastName}`}
                            className="w-16 h-16 rounded-xl object-cover border-4 border-card shadow-lg"
                          />
                        ) : (
                          <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-xl font-bold text-primary-foreground border-4 border-card shadow-lg">
                            {engineer.firstName?.[0]}{engineer.lastName?.[0]}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="pt-12 px-6 pb-6">
                      <div className="mb-4">
                        <h3 className="text-lg font-bold text-foreground">{engineer.firstName} {engineer.lastName}</h3>
                        <p className="text-sm text-muted-foreground truncate">{engineer.email}</p>
                      </div>

                      <div className="space-y-2 mb-4">
                        {engineer.specialization && (
                          <span className="inline-block px-3 py-1 bg-primary/10 text-primary text-xs font-medium rounded-full">
                            {engineer.specialization}
                          </span>
                        )}
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          {engineer.country && (
                            <span className="flex items-center gap-1">
                              <MapPin size={14} />
                              {engineer.country}
                            </span>
                          )}
                          {engineer.hourlyRate && (
                            <span className="flex items-center gap-1 text-accent font-medium">
                              ${engineer.hourlyRate}/hr
                            </span>
                          )}
                        </div>
                      </div>

                      <Link href={`/admin/engineers/${engineer.id}`}>
                        <button className="w-full px-4 py-2.5 bg-primary text-primary-foreground rounded-xl font-medium hover:bg-primary/90 transition-all flex items-center justify-center gap-2">
                          <Eye size={16} />
                          View Profile
                        </button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Results count */}
            <div className="mt-6 text-sm text-muted-foreground text-center">
              Showing {sortedEngineers.length} of {engineers.length} engineers
            </div>
          </>
        )}
      </div>
    </div>
  )
}
