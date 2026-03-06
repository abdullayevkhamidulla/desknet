'use client'

import { useEffect, useState } from 'react'

export default function SetupPage() {
  const [status, setStatus] = useState('Initializing database...')
  const [error, setError] = useState<string | null>(null)
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    const initializeDatabase = async () => {
      try {
        console.log('[v0] Starting database initialization...')
        const response = await fetch('/api/db/init', { method: 'POST' })
        const data = await response.json()

        console.log('[v0] Initialization response:', { status: response.status, data })

        // Success case
        if (response.ok && data.success) {
          setStatus('Database initialized successfully!')
          console.log('[v0] Database initialized, redirecting to register...')
          setTimeout(() => {
            window.location.href = '/register'
          }, 1500)
          return
        }

        // Database not configured - localStorage mode
        if (response.status === 503 || data.error === 'DATABASE_NOT_CONFIGURED') {
          setStatus('Using localStorage mode (no database configured)')
          console.log('[v0] No database configured, proceeding with localStorage-only mode')
          setTimeout(() => {
            window.location.href = '/register'
          }, 1500)
          return
        }

        // Other errors
        const errorMsg = data.details || data.error || 'Failed to initialize database'
        setError(`${errorMsg}. The app will work in localStorage-only mode.`)
        
        // Still allow proceeding after showing error briefly
        setTimeout(() => {
          console.log('[v0] Proceeding to register despite error')
          window.location.href = '/register'
        }, 3000)
        
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Unknown error'
        console.log('[v0] Database setup error:', errorMsg)
        
        // Always proceed with localStorage mode on any error
        setStatus('Using localStorage mode')
        setTimeout(() => {
          window.location.href = '/register'
        }, 1500)
      }
    }

    initializeDatabase()
  }, [retryCount])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Database Setup</h1>
          <p className="text-gray-600 text-sm mb-8">Initializing your application database...</p>
          
          {error ? (
            <div className="bg-red-50 border border-red-200 rounded-lg p-6 mb-6">
              <h2 className="text-red-900 font-semibold mb-3">Setup Error</h2>
              <p className="text-red-800 text-sm mb-4">{error}</p>
              <div className="space-y-3">
                <button
                  onClick={() => setRetryCount(retryCount + 1)}
                  className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors"
                >
                  Retry
                </button>
                <a
                  href="/DATABASE_SETUP_REQUIRED.md"
                  className="block text-center px-4 py-2 bg-gray-200 text-gray-900 rounded-lg hover:bg-gray-300 font-medium transition-colors"
                >
                  View Setup Guide
                </a>
              </div>
            </div>
          ) : (
            <div className="text-center">
              <div className="inline-block mb-6">
                <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
              </div>
              <p className="text-gray-700 font-medium">{status}</p>
              <p className="text-gray-500 text-sm mt-4">This usually takes a few seconds...</p>
            </div>
          )}
        </div>
        
        <div className="mt-6 text-center text-sm text-gray-400">
          <p>Need help? Check the DATABASE_SETUP_REQUIRED.md file in your project.</p>
        </div>
      </div>
    </div>
  )
}
