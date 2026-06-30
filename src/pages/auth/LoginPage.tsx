import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/store/authStore'
import type { Profile, UserRole } from '@/types'

const HOME_BY_ROLE: Record<UserRole, string> = {
  student: '/student/home',
  teacher: '/teacher/dashboard',
  admin: '/admin/dashboard',
}

export default function LoginPage() {
  const navigate = useNavigate()
  const setProfile = useAuthStore((s) => s.setProfile)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (authError || !authData.user) {
      setError('Invalid email or password.')
      setLoading(false)
      return
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authData.user.id)
      .single()

    if (profileError || !profile) {
      setError('Account setup incomplete. Please contact your administrator.')
      setLoading(false)
      return
    }

    setProfile(profile as Profile)

    if (profile.must_change_credentials) {
      navigate('/change-credentials', { replace: true })
      return
    }

    navigate(HOME_BY_ROLE[profile.role as UserRole], { replace: true })
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4 py-12">
      <div className="bg-white rounded-3xl shadow-lg border border-gray-100 px-8 py-10 w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="w-16 h-16 bg-brand-blue rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-md">
            <span className="text-white text-2xl font-bold tracking-tight">KA</span>
          </div>
          <h1 className="text-2xl font-bold text-brand-blue">Kamay Aral</h1>
          <p className="text-gray-400 text-sm mt-1">Filipino Sign Language Learning</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
              autoComplete="email"
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              autoComplete="current-password"
              className="input-field"
            />
          </div>

          <button type="submit" disabled={loading} className="btn-primary mt-2">
            {loading ? 'Logging in…' : 'Log In'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 pt-5">
          Are you a teacher?{' '}
          <Link to="/register" className="text-brand-blue font-semibold hover:underline">
            Register here
          </Link>
        </p>
      </div>
    </div>
  )
}
