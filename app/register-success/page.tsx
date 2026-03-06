'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { CheckCircle } from 'lucide-react'

export default function RegisterSuccess() {
  const searchParams = useSearchParams()
  const email = searchParams.get('email') || 'your email'

  return (
    <main className="flex flex-col items-center min-h-screen bg-white">
      <nav className="w-full border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto">
          <Link href="/">
            <img src="/desk-net-logo.png" alt="DESK & NET" className="h-8 w-auto cursor-pointer rounded-sm" />
          </Link>
        </div>
      </nav>

      <div className="w-full flex items-center justify-center flex-1 px-4 py-12">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
            <div className="flex justify-center mb-6">
              <CheckCircle size={64} className="text-green-600" />
            </div>

            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Registration Successful!
            </h1>
            <p className="text-gray-700 mb-6">
              We've sent a confirmation email to <span className="font-semibold">{email}</span>
            </p>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 text-left">
              <p className="text-sm text-gray-900 mb-2">
                <span className="font-semibold">Next step:</span> Check your email and click the confirmation link to verify your account.
              </p>
              <p className="text-xs text-gray-600">
                This helps us keep your account secure and ensures you have access to all features.
              </p>
            </div>

            <p className="text-gray-700 text-sm mb-6">
              After confirming your email, you can sign in and complete your profile.
            </p>

            <Link href="/login">
              <button className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors">
                Back to Sign In
              </button>
            </Link>

            <p className="text-gray-600 text-sm mt-6">
              {"Didn't receive an email? Check your spam folder or"}{' '}
              <button 
                onClick={() => alert('Confirmation email resent! Please check your inbox.')}
                className="text-blue-600 font-semibold hover:underline"
              >
                request a new confirmation link
              </button>
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}
