'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Activity, AlertTriangle } from 'lucide-react'
import { useAuth } from '@/lib/auth-context'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()
  const { login } = useAuth()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const success = await login(email, password)

    if (success) {
      router.push('/app')
    } else {
      setError('Invalid credentials. Use demo@hospital.org / demo123')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex">
      {/* Left Side */}
      <div className="hidden lg:flex lg:w-1/2 bg-gray-950">
        <div className="flex flex-col justify-between p-12 w-full">
          <Link href="/" className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-white" />
            <span className="text-lg font-semibold text-white">MedSync</span>
          </Link>

          <div className="max-w-sm">
            <h1 className="text-3xl font-bold text-white mb-4 leading-tight">
              Safer medication reconciliation, powered by AI
            </h1>
            <p className="text-gray-400 mb-8">
              Catch dangerous drug interactions before they harm patients.
            </p>
            <ul className="space-y-3 text-sm text-gray-400">
              <li className="flex items-center gap-2">
                <span className="w-1 h-1 rounded-full bg-red-400 shrink-0" />
                Real-time interaction alerts
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1 h-1 rounded-full bg-green-400 shrink-0" />
                AI clinical reasoning
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1 h-1 rounded-full bg-blue-400 shrink-0" />
                Knowledge graph visualization
              </li>
            </ul>
          </div>

          <p className="text-xs text-gray-600">
            Claude AI · NIH RxNav · OpenFDA
          </p>
        </div>
      </div>

      {/* Right Side */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-gray-50">
        <div className="w-full max-w-sm">
          <div className="lg:hidden mb-8">
            <Link href="/" className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-blue-600" />
              <span className="text-lg font-semibold text-gray-900">MedSync</span>
            </Link>
          </div>

          <div className="bg-white rounded-md p-6 border border-gray-200">
            <h1 className="text-xl font-bold text-gray-900 mb-1">Sign in</h1>
            <p className="text-sm text-gray-500 mb-6">Enter your credentials to continue</p>

            {error && (
              <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-md mb-4 text-sm text-red-700">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@hospital.org"
                  required
                  className="w-full px-3 py-2 rounded-md border border-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none text-gray-900 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  className="w-full px-3 py-2 rounded-md border border-gray-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none text-gray-900 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2 px-4 rounded-md bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Signing in...
                  </>
                ) : (
                  'Sign in'
                )}
              </button>
            </form>

            <div className="mt-4 pt-4 border-t border-gray-100">
              <button
                onClick={() => { setEmail('demo@hospital.org'); setPassword('demo123') }}
                className="w-full py-2 px-4 rounded-md border border-dashed border-gray-300 text-gray-600 text-sm hover:border-gray-400 hover:bg-gray-50"
              >
                Use demo account
              </button>
            </div>

            <p className="text-center mt-6 text-sm text-gray-500">
              No account?{' '}
              <Link href="/auth/signup" className="text-blue-600 font-medium hover:text-blue-700">
                Create one
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
