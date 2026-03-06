'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { User, Settings, LogOut, ChevronDown } from 'lucide-react'
import { clearCurrentUser } from '@/lib/auth-utils'

interface UserType {
  id: string
  email: string
  firstName: string
  lastName: string
  role: string
  country: string
  profilePicture?: string
}

export default function ProfileMenu({ user }: { user: UserType | null }) {
  const [open, setOpen] = useState(false)
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const router = useRouter()

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleLogout = async () => {
    // Clear current user from localStorage and all auth data
    clearCurrentUser()
    localStorage.removeItem('currentUser')
    
    // Close all modals
    setOpen(false)
    setShowLogoutConfirm(false)
    
    // Small delay to ensure state updates before navigation
    await new Promise(resolve => setTimeout(resolve, 100))
    
    // Redirect to login page
    router.push('/login')
  }

  if (!user) return null

  const initials = `${user.firstName[0]}${user.lastName[0]}`.toUpperCase()

  return (
    <div ref={menuRef} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-secondary/50 transition-all"
      >
        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary to-accent text-primary-foreground font-bold text-sm flex items-center justify-center overflow-hidden shadow-md">
          {user.profilePicture ? (
            <img src={user.profilePicture || "/placeholder.svg"} alt={user.firstName} className="w-full h-full object-cover" />
          ) : (
            initials
          )}
        </div>
        <ChevronDown size={14} className={`text-muted-foreground transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-64 bg-card rounded-xl shadow-2xl border border-border overflow-hidden animate-fade-in z-50">
          <div className="px-4 py-4 border-b border-border bg-secondary/30">
            <p className="font-semibold text-foreground">{user.firstName} {user.lastName}</p>
            <p className="text-sm text-muted-foreground truncate">{user.email}</p>
            <span className="inline-block mt-2 px-2 py-0.5 bg-primary/20 text-primary text-xs font-medium rounded-full capitalize">
              {user.role}
            </span>
          </div>

          <div className="py-2">
            <Link
              href="/profile"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 px-4 py-2.5 text-foreground hover:bg-secondary/50 transition-colors text-sm"
            >
              <User size={16} className="text-muted-foreground" />
              Your Profile
            </Link>

            <Link
              href="/dashboard"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 px-4 py-2.5 text-foreground hover:bg-secondary/50 transition-colors text-sm"
            >
              <Settings size={16} className="text-muted-foreground" />
              Dashboard
            </Link>

            <Link
              href="/account-settings"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 px-4 py-2.5 text-foreground hover:bg-secondary/50 transition-colors text-sm"
            >
              <Settings size={16} className="text-muted-foreground" />
              Account Settings
            </Link>
          </div>

          <div className="border-t border-border py-2">
            <button
              onClick={() => {
                setOpen(false)
                setShowLogoutConfirm(true)
              }}
              className="flex items-center gap-3 w-full text-left px-4 py-2.5 text-destructive hover:bg-destructive/10 transition-colors text-sm"
            >
              <LogOut size={16} />
              Log Out
            </button>
          </div>
        </div>
      )}

      {showLogoutConfirm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-card rounded-2xl shadow-2xl border border-border p-8 max-w-sm mx-4 w-full">
            <div className="w-14 h-14 mx-auto mb-6 rounded-full bg-destructive/10 flex items-center justify-center">
              <LogOut className="w-7 h-7 text-destructive" />
            </div>
            <h3 className="text-2xl font-bold text-foreground text-center mb-3">Log Out?</h3>
            <p className="text-muted-foreground text-center mb-8 text-base">Are you sure you want to log out of your account?</p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="flex-1 px-4 py-3 bg-secondary text-foreground rounded-xl hover:bg-secondary/80 transition-colors font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleLogout}
                className="flex-1 px-4 py-3 bg-destructive text-destructive-foreground rounded-xl hover:bg-destructive/90 transition-colors font-semibold"
              >
                Log Out
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
