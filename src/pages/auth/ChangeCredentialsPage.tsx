import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/store/authStore'
import type { Profile } from '@/types'

export default function ChangeCredentialsPage() {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const profile = useAuthStore((s) => s.profile)
  const setProfile = useAuthStore((s) => s.setProfile)

  const [email, setEmail] = useState(profile?.email ?? '')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }
    if (!user) {
      setError('Session expired. Please log in again.')
      return
    }

    setLoading(true)

    const updates: { email?: string; password: string } = { password }
    if (email && email !== profile?.email) {
      updates.email = email
    }

    const { error: updateError } = await supabase.auth.updateUser(updates)
    if (updateError) {
      setError(updateError.message)
      setLoading(false)
      return
    }

    const { data: updatedProfile, error: profileError } = await supabase
      .from('profiles')
      .update({ must_change_credentials: false, email })
      .eq('id', user.id)
      .select()
      .single()

    if (profileError) {
      setError('Credentials saved, but failed to update profile. Please contact support.')
      setLoading(false)
      return
    }

    setProfile(updatedProfile as Profile)
    navigate('/student/home', { replace: true })
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4 py-12">
      <div className="bg-white rounded-3xl shadow-lg border border-gray-100 px-8 py-10 w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="w-16 h-16 bg-brand-blue rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-md">
            <span className="text-white text-2xl font-bold tracking-tight">KA</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-800">Welcome to Kamay Aral!</h1>
          <p className="text-gray-400 text-sm mt-1 max-w-xs mx-auto">
            Before you start, please set your own email and password.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">New Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Min. 8 characters"
              autoComplete="new-password"
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Confirm Password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              placeholder="Re-enter your password"
              autoComplete="new-password"
              className="input-field"
            />
          </div>

          <button type="submit" disabled={loading} className="btn-primary mt-2">
            {loading ? 'Saving…' : 'Save & Start Learning'}
          </button>
        </form>
      </div>
    </div>
  )
}
