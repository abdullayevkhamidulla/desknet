'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { getAllUsers, getCurrentUser, clearCurrentUser } from '@/lib/auth-utils'

export default function DemoPage() {
  const [users, setUsers] = useState<any[]>([])
  const [currentUser, setCurrentUserState] = useState<any>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    loadData()
  }, [])

  const loadData = () => {
    const allUsers = getAllUsers()
    const user = getCurrentUser()
    setUsers(allUsers)
    setCurrentUserState(user)
  }

  const handleLogout = () => {
    clearCurrentUser()
    setCurrentUserState(null)
    alert('Logged out successfully!')
  }

  if (!mounted) {
    return null
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/">
            <img src="/desk-net-logo.png" alt="DESK & NET" className="h-8 w-auto cursor-pointer rounded-sm" />
          </Link>
          <div className="flex gap-4">
            <Link href="/register">
              <button className="px-4 py-2 text-blue-600 font-medium hover:text-blue-800">
                Register
              </button>
            </Link>
            <Link href="/login">
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700">
                Login
              </button>
            </Link>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">Demo & Testing</h1>
        <p className="text-gray-600 mb-8">
          This page shows the current state of localStorage authentication data
        </p>

        {/* Current User Section */}
        <div className="bg-white border border-gray-200 rounded-lg p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Current User</h2>
          {currentUser ? (
            <div className="space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-green-800 font-medium mb-3">Logged in as:</p>
                <div className="space-y-2 text-gray-700">
                  <p><strong>ID:</strong> {currentUser.id}</p>
                  <p><strong>Name:</strong> {currentUser.firstName} {currentUser.lastName}</p>
                  <p><strong>Email:</strong> {currentUser.email}</p>
                  <p><strong>Role:</strong> {currentUser.role}</p>
                  <p><strong>Country:</strong> {currentUser.country}</p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="px-6 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700"
              >
                Logout
              </button>
              <Link href="/dashboard">
                <button className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 ml-2">
                  Go to Dashboard
                </button>
              </Link>
            </div>
          ) : (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-gray-600">
              No user currently logged in. <Link href="/login" className="text-blue-600 font-medium">Login here</Link>
            </div>
          )}
        </div>

        {/* All Users Section */}
        <div className="bg-white border border-gray-200 rounded-lg p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Registered Users ({users.length})</h2>
          {users.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-100 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium text-gray-700">ID</th>
                    <th className="px-4 py-3 text-left font-medium text-gray-700">Email</th>
                    <th className="px-4 py-3 text-left font-medium text-gray-700">Name</th>
                    <th className="px-4 py-3 text-left font-medium text-gray-700">Role</th>
                    <th className="px-4 py-3 text-left font-medium text-gray-700">Country</th>
                    <th className="px-4 py-3 text-left font-medium text-gray-700">Registered</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user, index) => (
                    <tr key={index} className="border-b border-gray-200 hover:bg-gray-50">
                      <td className="px-4 py-3 font-mono text-xs text-gray-600">{user.id}</td>
                      <td className="px-4 py-3 text-gray-900">{user.email}</td>
                      <td className="px-4 py-3 text-gray-900">{user.firstName} {user.lastName}</td>
                      <td className="px-4 py-3">
                        <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                          {user.role}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-600">{user.country}</td>
                      <td className="px-4 py-3 text-gray-600 text-xs">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-gray-600 text-center">
              No users registered yet. <Link href="/register" className="text-blue-600 font-medium">Register now</Link>
            </div>
          )}
        </div>

        {/* Instructions */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-8 mt-8">
          <h3 className="text-xl font-bold text-blue-900 mb-4">How It Works</h3>
          <ul className="space-y-3 text-blue-900">
            <li className="flex items-start gap-3">
              <span className="font-bold flex-shrink-0 mt-1">1.</span>
              <span><strong>Register:</strong> Create a new account using the register page. User data is stored in localStorage.</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="font-bold flex-shrink-0 mt-1">2.</span>
              <span><strong>Login:</strong> Sign in with your credentials. The system verifies data against localStorage.</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="font-bold flex-shrink-0 mt-1">3.</span>
              <span><strong>Session:</strong> Current user is stored in localStorage and persists across page reloads.</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="font-bold flex-shrink-0 mt-1">4.</span>
              <span><strong>Admin:</strong> Admin login uses password "desknet2026".</span>
            </li>
          </ul>
        </div>
      </div>
    </main>
  )
}
